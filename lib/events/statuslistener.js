import { getFeature, ownerJid, numberOf } from '../featurestore.js'
import { statusToPayload, statusKind } from '../statusutil.js'

const STATUS_DEDUP_LIMIT = 1500
const STATUS_DEDUP_TTL = 30 * 60 * 1000
const STATUS_MAX_AGE = 24 * 60 * 60 // WhatsApp statuses live 24h (seconds)
const processedStatuses = new Map()
const deletedStatuses = new Map()

// Status reactions are configurable in config.js / AUTO_STATUS_REACT_EMOJIS.
const DEFAULT_STATUS_REACT_EMOJIS = Object.freeze(['🥰', '🙃', '😙', '🫠', '🥰', '🤪', '🤗'])

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// FORCED ON - no toggles, no delay
const statusToggles = () => ({ view: true, react: true })

const bare = jid => {
    if (typeof jid !== 'string' || !jid.includes('@')) return null
    const [user, server] = jid.split('@')
    return `${user.split(':')[0]}@${server}`
}

function getOwnJids(client) {
    const ids = [client?.user?.id, client?.user?.lid].map(bare).filter(Boolean)
    return [...new Set(ids)]
}

function getPoster(key) {
    const candidates = [key?.participant, key?.participantAlt].map(bare).filter(Boolean)
    return candidates.find(j => j.endsWith('@s.whatsapp.net')) || candidates[0] || null
}

// Ordered participant candidates: primary (participant) first, then alt, then poster.
// This matters on LID-migrated accounts where `participant` is the JID the
// server expects and `participantAlt` is the PN (or missing).
function getParticipantCandidates(key) {
    return [...new Set(
        [key?.participant, key?.participantAlt, getPoster(key)]
            .map(bare)
            .filter(Boolean)
    )]
}

function isRealStatus(message) {
    const content = message?.message
    if (!content) return false
    const types = Object.keys(content).filter(t => t !== 'messageContextInfo' && t !== 'senderKeyDistributionMessage')
    if (!types.length) return false
    return !types.every(t => t === 'protocolMessage' || t === 'reactionMessage')
}

function isTooOld(message) {
    const stamp = message?.messageTimestamp
    const ts = Number(stamp?.toNumber?.() ?? stamp) || 0
    return ts > 0 && (Date.now() / 1000 - ts) > STATUS_MAX_AGE
}

// ---- anti-delete cache ----
const cache = new Map()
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
    const choices = Array.isArray(global.AUTO_STATUS_REACT_EMOJIS) && global.AUTO_STATUS_REACT_EMOJIS.length ? global.AUTO_STATUS_REACT_EMOJIS : global.autoLikeStatusEmojis
    const configured = Array.isArray(choices) ? choices.map(String).map(value => value.trim()).filter(Boolean) : []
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

async function viewStatus(client, key, participants) {
    if (!participants.length) throw new Error('Status participant is missing.')
    let lastError
    for (const participant of participants) {
        const statusKey = { remoteJid: 'status@broadcast', id: key.id, fromMe: false, participant }
        try {
            await withRetry(() => client.readMessages([statusKey]))
            return participant
        } catch (error) {
            lastError = error
        }
    }
    throw lastError || new Error('Could not mark status as viewed.')
}

async function reactToStatus(client, key, participants, emoji) {
    if (!participants.length) throw new Error('Status participant is missing.')
    const statusJidList = [...new Set([...participants, ...getOwnJids(client)])]
    let lastError
    for (const participant of participants) {
        const reactKey = { remoteJid: 'status@broadcast', id: key.id, fromMe: false, participant }
        try {
            await withRetry(() => client.sendMessage(
                'status@broadcast',
                { react: { text: emoji, key: reactKey } },
                { statusJidList }
            ))
            return participant
        } catch (error) {
            lastError = error
        }
    }
    throw lastError || new Error('Could not react to status.')
}

async function handleStatus(client, message, toggles) {
    const key = message.key
    const poster = getPoster(key)
    if (!poster) { console.log('[STATUS] Missing participant'); return }

    if (!passesFilters(poster)) return

    // Dedup on the status id alone — stable across PN/LID deliveries of the same status.
    const dedupId = key.id
    if (!claim(dedupId)) return

    if (deletedStatuses.has(key.id)) return

    const participants = getParticipantCandidates(key)
    let viewed = false
    let reacted = false

    if (toggles.view) {
        try {
            const via = await viewStatus(client, key, participants)
            viewed = true
            console.log('[STATUS] VIEWED:', poster, 'via', via)
        } catch (error) {
            console.error('[STATUS] VIEW ERROR:', error?.message || error)
        }
    }

    if (toggles.react) {
        try {
            const emoji = pickEmoji()
            const via = await reactToStatus(client, key, participants, emoji)
            reacted = true
            console.log('[STATUS] REACTED:', emoji, poster, 'via', via)
        } catch (error) {
            console.error('[STATUS] REACT ERROR:', error?.message || error)
        }
    }

    if ((toggles.view || toggles.react) && !viewed && !reacted) release(dedupId)

    // Cache id keeps the `:${key.id}` suffix so handleRevoke's endsWith() still matches.
    const cacheId = `${key.participant || poster}:${key.id}`
    await archiveStatus(client, message, poster, cacheId)
}

function trimStatusTracking(now = Date.now()) {
    for (const [id, storedAt] of deletedStatuses) if (now - storedAt >= STATUS_DEDUP_TTL) deletedStatuses.delete(id)
    while (deletedStatuses.size > STATUS_DEDUP_LIMIT) deletedStatuses.delete(deletedStatuses.keys().next().value)
}

async function statusHandler(client, data) {
    try {
        if (!client || !data) return
        if (Array.isArray(data)) {
            for (const update of data) {
                if (update?.key?.remoteJid !== 'status@broadcast' || !update.update?.messageStubType) continue
                const id = update.key.id
                if (!id) continue
                deletedStatuses.set(id, Date.now())
            }
            trimStatusTracking()
            return
        }
        if (data.type !== 'notify' && data.type !== 'append') return

        const messages = Array.isArray(data.messages) ? data.messages : []
        if (!messages.length) return

        for (const message of messages) {
            if (message?.key?.remoteJid === 'status@broadcast' && !message.key.fromMe && [0, 'REVOKE'].includes(message.message?.protocolMessage?.type)) {
                await handleRevoke(client, message).catch(() => {})
            }
        }

        const toggles = statusToggles()
        const statuses = messages.filter(message =>
            message?.key?.id &&
            message.key.remoteJid === 'status@broadcast' &&
            !message.key.fromMe &&
            isRealStatus(message) &&
            !isTooOld(message)
        )
        // NO DELAY - handle instantly
        for (const message of statuses) {
            handleStatus(client, message, toggles).catch(error => console.error('[STATUS] Message error:', error))
        }
    } catch (error) {
        console.error('[STATUS] Handler crashed:', error)
    }
}

export default {
    on: ['messages.upsert', 'messages.update'],
    handler: statusHandler
}