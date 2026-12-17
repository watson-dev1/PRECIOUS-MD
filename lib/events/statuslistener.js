import { getFeature, ownerJid, numberOf } from '../featurestore.js'
import { statusToPayload, statusKind } from '../statusutil.js'

const STATUS_DEDUP_LIMIT = 1500
const STATUS_DEDUP_TTL = 30 * 60 * 1000
const STATUS_MAX_AGE = 24 * 60 * 60 // WhatsApp statuses live 24h (seconds)
let lastOffNotice = 0
// Shared via global because event files are re-imported with a cache-busting query.
const stats = global.__statusStats = global.__statusStats || { seen: 0, viewed: 0, viewErrors: 0, reacted: 0, reactErrors: 0, skippedFilter: 0, skippedOff: 0, lastAt: 0, lastPoster: '', lastError: '' }
const processedStatuses = new Map()
const pendingStatuses = new Map()
const deletedStatuses = new Map()

// Status reactions are configurable in config.js / AUTO_STATUS_REACT_EMOJIS.
const DEFAULT_STATUS_REACT_EMOJIS = Object.freeze(['💚', '💛', '💓', '❤️', '💙'])
const STATUS_ACTION_DELAY = 350 // Briefly allow revoke updates, then mark the status promptly.

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// Switches live in config.js (AUTO_STATUS_VIEW / AUTO_STATUS_REACT)
// config.js is the default; an owner command or dashboard change is stored and wins.
const statusToggles = () => ({
    view: getFeature('autoStatusView', global.AUTO_STATUS_VIEW === true) === true,
    react: getFeature('autoStatusReact', global.AUTO_STATUS_REACT === true) === true
})

const bare = jid => {
    if (typeof jid !== 'string' || !jid.includes('@')) return null
    const [user, server] = jid.split('@')
    return `${user.split(':')[0]}@${server}`
}

function getOwnJids(client) {
    const ids = [client?.user?.id, client?.user?.lid].map(bare).filter(Boolean)
    return [...new Set(ids)]
}

// Who posted the status. Prefer the phone-number JID, fall back to the LID.
function getPoster(key) {
    const candidates = [key?.participantAlt, key?.participant].map(bare).filter(Boolean)
    return candidates.find(j => j.endsWith('@s.whatsapp.net')) || candidates[0] || null
}

function isRealStatus(message) {
    const content = message?.message
    if (!content) return false
    const types = Object.keys(content).filter(t => t !== 'messageContextInfo' && t !== 'senderKeyDistributionMessage')
    if (!types.length) return false
    // Ignore protocol messages (deletes/revokes) and reaction messages
    return !types.every(t => t === 'protocolMessage' || t === 'reactionMessage')
}

// Use the same Baileys readMessages status key shape as the original working
// listener. Prefer participantAlt when present; the customized Baileys fork
// normalizes this status key and emits the viewer receipt from readMessages().
async function viewStatus(client, key) {
    // Baileys accepts a receipt for the wrong JID without throwing, so send to every
    // known form of the poster (phone JID and LID) instead of stopping at the first.
    const forms = [...new Set([key.participantAlt, key.participant, getPoster(key)].filter(v => typeof v === 'string' && v.includes('@')))]
    if (!forms.length) throw new Error('Status participant is missing.')
    let delivered = 0
    let lastErr
    for (const participant of forms) {
        try { await client.readMessages([{ remoteJid: 'status@broadcast', id: key.id, fromMe: false, participant }]); delivered++ } catch (error) { lastErr = error }
        if (typeof client.sendReceipt === 'function') {
            try { await client.sendReceipt('status@broadcast', participant, [key.id], 'read'); delivered++ } catch (error) { lastErr = error }
        }
    }
    if (!delivered) throw lastErr || new Error('Could not mark status as viewed.')
    return forms[0]
}

function isFresh(message) {
    const stamp = message?.messageTimestamp
    const ts = Number(stamp?.toNumber?.() ?? stamp) || 0
    return ts > 0 && (Date.now() / 1000 - ts) < 180
}

function isTooOld(message) {
    const stamp = message?.messageTimestamp
    const ts = Number(stamp?.toNumber?.() ?? stamp) || 0
    return ts > 0 && (Date.now() / 1000 - ts) > STATUS_MAX_AGE
}


// ---- anti-delete cache (only filled while antiDeleteStatus is ON) ----
const cache = new Map() // statusId -> { message, poster, payload, bytes }
const CACHE_ITEMS = 60
const CACHE_BYTES = 60 * 1024 * 1024
let cacheBytes = 0

function cacheAdd(id, entry) {
    cache.set(id, entry)
    cacheBytes += entry.bytes
    while (cache.size > CACHE_ITEMS || cacheBytes > CACHE_BYTES) {
        const [oldKey, old] = cache.entries().next().value
        cacheBytes -= old.bytes
        cache.delete(oldKey)
    }
}

const payloadBytes = payload => Buffer.isBuffer(payload?.image || payload?.video || payload?.audio)
    ? (payload.image || payload.video || payload.audio).length : 0

async function sendToOwner(client, payload, extra = {}) {
    const to = ownerJid()
    if (!to || to.startsWith('@')) return
    await client.sendMessage(to, { ...payload, ...extra })
}

function passesFilters(poster) {
    const number = numberOf(poster)
    const ignore = getFeature('statusIgnore', []).map(String)
    const only = getFeature('statusOnly', []).map(String)
    if (ignore.includes(number)) return false
    if (only.length && !only.includes(number)) return false
    return true
}

async function handleRevoke(client, message) {
    if (!getFeature('antiDeleteStatus', false)) return
    const revokedId = message.message?.protocolMessage?.key?.id
    if (!revokedId) return
    for (const [id, entry] of cache) {
        if (!id.endsWith(`:${revokedId}`)) continue
        const number = numberOf(entry.poster)
        try {
            const caption = `🗑️ *Deleted status* from @${number}`
            const payload = entry.payload
            const body = payload.text !== undefined
                ? { text: `${caption}\n\n${payload.text}`, mentions: [entry.poster] }
                : { ...payload, caption: [caption, payload.caption].filter(Boolean).join('\n'), mentions: [entry.poster] }
            await sendToOwner(client, body)
            console.log('[STATUS] ANTI-DELETE forwarded:', number)
        } catch (error) {
            console.error('[STATUS] ANTI-DELETE ERROR:', error?.message || error)
        }
        cacheBytes -= entry.bytes
        cache.delete(id)
        break
    }
}

async function archiveStatus(client, message, poster, id) {
    const wantSave = getFeature('autoSaveStatus', false)
    const wantCache = getFeature('antiDeleteStatus', false)
    if (!wantSave && !wantCache) return
    if (!statusKind(message)) return
    try {
        const payload = await statusToPayload(client, message)
        if (!payload) return
        if (wantCache) cacheAdd(id, { message, poster, payload, bytes: payloadBytes(payload) })
        if (wantSave) {
            const caption = `💾 Status from @${numberOf(poster)}${message.pushName ? ` (${message.pushName})` : ''}`
            const body = payload.text !== undefined
                ? { text: `${caption}\n\n${payload.text}`, mentions: [poster] }
                : { ...payload, caption: [caption, payload.caption].filter(Boolean).join('\n'), mentions: [poster] }
            await sendToOwner(client, body)
            console.log('[STATUS] SAVED:', numberOf(poster))
        }
    } catch (error) {
        console.error('[STATUS] SAVE ERROR:', error?.message || error)
    }
}

function claim(id) {
    const now = Date.now()
    for (const [k, t] of processedStatuses) {
        if (now - t > STATUS_DEDUP_TTL) processedStatuses.delete(k)
        else break
    }
    if (processedStatuses.has(id)) return false
    processedStatuses.set(id, now)
    while (processedStatuses.size > STATUS_DEDUP_LIMIT) {
        processedStatuses.delete(processedStatuses.keys().next().value)
    }
    return true
}

const release = id => processedStatuses.delete(id)

function pickEmoji() {
    // Only the five approved hearts are ever used, whatever the env or settings.json say.
    const configured = Array.isArray(global.AUTO_STATUS_REACT_EMOJIS)
        ? global.AUTO_STATUS_REACT_EMOJIS.map(String).map(value => value.trim()).filter(value => DEFAULT_STATUS_REACT_EMOJIS.includes(value))
        : []
    const emojis = configured.length ? configured : DEFAULT_STATUS_REACT_EMOJIS
    return emojis[Math.floor(Math.random() * emojis.length)]
}

async function withRetry(fn, tries = 2) {
    let lastError
    for (let i = 0; i < tries; i++) {
        try { return await fn() }
        catch (error) { lastError = error; if (i < tries - 1) await sleep(1200) }
    }
    throw lastError
}

async function handleStatus(client, message, toggles) {
    const key = message.key
    const poster = getPoster(key)
    if (!poster) { console.log('[STATUS] Missing participant'); return }
    stats.seen++; stats.lastAt = Date.now(); stats.lastPoster = poster

    if (!passesFilters(poster)) { stats.skippedFilter++; return }

    const id = `${poster}:${key.id}`
    if (!claim(id)) return
    console.log(`[STATUS] Incoming from ${poster} (view=${toggles.view}, react=${toggles.react})`)

    if (deletedStatuses.has(key.id)) return

    let viewed = false
    let reacted = false

    // View receipts use the original listener's Baileys-compatible key shape.
    // Status reactions below still retain WhatsApp's original message key.
    if (toggles.view) {
        try {
            await withRetry(() => viewStatus(client, key))
            viewed = true; stats.viewed++
            console.log('[STATUS] VIEWED:', poster)
        } catch (error) {
            stats.viewErrors++; stats.lastError = `view: ${error?.message || error}`
            console.error('[STATUS] VIEW ERROR:', error?.message || error)
        }
    }

    // React only after the immediate view attempt, so the order is view -> reaction.
    if (toggles.react) {
        try {
            const emoji = pickEmoji()
            // statusJidList must contain the poster AND our own account, otherwise
            // the reaction is not delivered to the poster.
            const statusJidList = [...new Set([poster, bare(key.participant), bare(key.participantAlt), ...getOwnJids(client)].filter(Boolean))]
            await withRetry(() => client.sendMessage(
                'status@broadcast',
                { react: { text: emoji, key } },
                { statusJidList }
            ))
            reacted = true; stats.reacted++
            console.log('[STATUS] REACTED:', emoji, poster)
        } catch (error) {
            stats.reactErrors++; stats.lastError = `react: ${error?.message || error}`
            console.error('[STATUS] REACT ERROR:', error?.message || error)
        }
    }

    // Let a later redelivery retry if nothing worked
    if ((toggles.view || toggles.react) && !viewed && !reacted) release(id)

    await archiveStatus(client, message, poster, id)
}

function trimStatusTracking(now = Date.now()) {
    for (const [id, storedAt] of deletedStatuses) if (now - storedAt >= STATUS_DEDUP_TTL) deletedStatuses.delete(id)
    while (deletedStatuses.size > STATUS_DEDUP_LIMIT) deletedStatuses.delete(deletedStatuses.keys().next().value)
}
function queueStatus(client, message) {
    const id = message?.key?.id
    if (!id || pendingStatuses.has(id) || deletedStatuses.has(id)) return
    const timer = setTimeout(() => {
        pendingStatuses.delete(id)
        if (deletedStatuses.has(id)) return
        const toggles = statusToggles()
        const wantsArchive = getFeature('autoSaveStatus', false) || getFeature('antiDeleteStatus', false)
        if (!toggles.view && !toggles.react && !wantsArchive) return
        handleStatus(client, message, toggles).catch(error => console.error('[STATUS] Message error:', error))
    }, STATUS_ACTION_DELAY)
    timer.unref?.()
    pendingStatuses.set(id, timer)
    while (pendingStatuses.size > STATUS_DEDUP_LIMIT) {
        const oldestId = pendingStatuses.keys().next().value
        clearTimeout(pendingStatuses.get(oldestId))
        pendingStatuses.delete(oldestId)
    }
}
async function statusHandler(client, data) {
    try {
        if (!client || !data) return
        // Status removal updates can arrive separately from the original status message.
        if (Array.isArray(data)) {
            for (const update of data) {
                if (update?.key?.remoteJid !== 'status@broadcast' || !update.update?.messageStubType) continue
                const id = update.key.id
                if (!id) continue
                const timer = pendingStatuses.get(id)
                if (timer) { clearTimeout(timer); pendingStatuses.delete(id) }
                deletedStatuses.set(id, Date.now())
            }
            trimStatusTracking()
            return
        }
        // Live statuses arrive as 'notify'. 'append' is history sync, so only accept
        // very fresh ones from it (statuses delivered right after a reconnect).
        if (data.type !== 'notify' && data.type !== 'append') return

        const messages = (Array.isArray(data.messages) ? data.messages : [])
            .filter(message => data.type === 'notify' || isFresh(message))
        if (!messages.length) return

        // Deleted statuses (anti-delete)
        for (const message of messages) {
            if (message?.key?.remoteJid === 'status@broadcast' && !message.key.fromMe && [0, 'REVOKE'].includes(message.message?.protocolMessage?.type)) {
                await handleRevoke(client, message).catch(() => {})
            }
        }

        const toggles = statusToggles()
        const wantsArchive = getFeature('autoSaveStatus', false) || getFeature('antiDeleteStatus', false)
        if (!toggles.view && !toggles.react && !wantsArchive) {
            if (Date.now() - lastOffNotice > 10 * 60 * 1000 && messages.some(x => x?.key?.remoteJid === 'status@broadcast' && !x.key.fromMe)) {
                lastOffNotice = Date.now(); stats.skippedOff++
                console.log('[STATUS] Status seen but AUTO_STATUS_VIEW and AUTO_STATUS_REACT are both OFF (check config.js/.env, .statusview, dashboard).')
            }
            return
        }

        const statuses = messages.filter(message =>
            message?.key?.id &&
            message.key.remoteJid === 'status@broadcast' &&
            !message.key.fromMe &&
            isRealStatus(message) &&
            !isTooOld(message)
        )
        for (const message of statuses) queueStatus(client, message)
    } catch (error) {
        console.error('[STATUS] Handler crashed:', error)
    }
}

export default {
    on: ['messages.upsert', 'messages.update'],
    handler: statusHandler
}
