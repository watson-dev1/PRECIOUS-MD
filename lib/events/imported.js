import { smsg } from '../myfunc.js'
import { isEnabled } from '../imported-settings.js'
import { toWebp, addStickerExif } from '../converter.js'
import { getAccount, saveEconomy } from '../economy.js'

const ANTI_CMDS = ['ping', 'runtime', 'menu', 'play', 'song', 'tag', 'tagall', 'repo', 'sobxmd', 'sobx', 'gifted', 'list', 'left', 'leave', 'apk', 'modapk', 'video']
const SIMILARITY = 0.72
const bioState = { at: 0 }

function similarity(a, b) {
    a = a.toLowerCase().trim(); b = b.toLowerCase().trim()
    if (a === b) return 1
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
    for (let j = 1; j <= b.length; j++) dp[0][j] = j
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    return 1 - dp[a.length][b.length] / Math.max(a.length, b.length, 1)
}

const uptimeText = () => {
    const s = Math.floor(process.uptime())
    return `${Math.floor(s / 86400)}d ${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}m`
}

async function guessFlagAnswer(waClient, m) {
    const games = global.guessFlagGames
    const game = games?.get(m.chat)
    if (!game || !m.text) return
    const quotedId = m.msg?.contextInfo?.stanzaId || m.quoted?.id || m.quoted?.key?.id
    if (quotedId !== game.sentId) return

    if (/^((me)?nyerah|surr?ender|give ?up)$/i.test(m.text)) {
        clearTimeout(game.timer); games.delete(m.chat)
        return waClient.sendMessage(m.chat, { text: '*Yeah, give up :( !*' }, { quoted: m })
    }
    const score = similarity(m.text, game.answer.name)
    if (score === 1) {
        clearTimeout(game.timer); games.delete(m.chat)
        getAccount(m.sender).xp += game.reward; saveEconomy()
        return waClient.sendMessage(m.chat, { text: `✅ *Correct!*\n+${game.reward} XP` }, { quoted: m })
    }
    return waClient.sendMessage(m.chat, { text: score >= SIMILARITY ? '❗ *A little more!*' : '❌ *Wrong!*' }, { quoted: m })
}

async function messages(waClient, { messages: list, type }) {
    if (type !== 'notify') return

    if (isEnabled('autobio') && Date.now() - bioState.at > 60000) {
        bioState.at = Date.now()
        waClient.updateProfileStatus(`⌚ Time active ${uptimeText()} | ${global.botName || 'PRECIOUS-MD'}`).catch(() => {})
    }

    for (const raw of list || []) {
        try {
            if (!raw?.message || raw.key?.fromMe || raw.key?.remoteJid === 'status@broadcast') continue
            const chat = raw.key.remoteJid
            const wantsAny = isEnabled('antifake', chat) || isEnabled('anticmds', chat) || isEnabled('autosticker', chat) || global.guessFlagGames?.has(chat)
            if (!wantsAny) continue
            const m = await smsg(waClient, raw)
            if (!m) continue

            await guessFlagAnswer(waClient, m)

            if (m.isGroup && !m.isAdmin && !m.isOwner && m.isBotAdmin) {
                // antifake: remove senders whose number starts with a blocked prefix
                const prefixes = String(process.env.ANTIFAKE_USERS || '').split(',').map(p => p.trim()).filter(Boolean)
                const number = String(m.sender || '').split('@')[0]
                if (isEnabled('antifake', chat) && prefixes.some(p => number.startsWith(p))) {
                    await waClient.sendMessage(chat, { text: `*@${number}* numbers from this country/prefix are not allowed in this group, you will be removed.`, mentions: [m.sender] }, { quoted: raw })
                    await waClient.groupParticipantsUpdate(chat, [m.sender], 'remove').catch(() => {})
                    continue
                }
                // anticmds: remove members who start a message with a blocked command
                const text = String(m.text || '').toLowerCase()
                if (isEnabled('anticmds', chat) && ANTI_CMDS.some(cmd => text.startsWith(`.${cmd}`) || text.startsWith(`,${cmd}`))) {
                    await waClient.sendMessage(chat, { text: `*❌ Rules violation: command detected, bye bye 👋🏻* @${number}`, mentions: [m.sender] }, { quoted: raw })
                    await waClient.sendMessage(chat, { delete: raw.key }).catch(() => {})
                    await waClient.groupParticipantsUpdate(chat, [m.sender], 'remove').catch(() => {})
                    continue
                }
            }

            if (isEnabled('autosticker', chat) && !m.isBaileys) {
                const mime = (m.msg || m).mimetype || ''
                if (/webp/.test(mime)) continue
                const isVideo = /video/.test(mime)
                if (/image/.test(mime) || (isVideo && Number((m.msg || m).seconds || 0) <= 10)) {
                    const media = await m.download()
                    if (!media) continue
                    const webp = await toWebp(media, isVideo ? 'mp4' : 'jpg', { isVideo })
                    const sticker = await addStickerExif(webp, { packname: global.stickerPack?.packname || global.botName || 'PRECIOUS-MD', author: global.stickerPack?.author || global.ownerName || '' })
                    await waClient.sendMessage(chat, { sticker }, { quoted: raw })
                }
            }
        } catch (error) { console.error('[IMPORTED] message error:', error?.message || error) }
    }
}

async function groupEvents(waClient, event) {
    // group-participants.update (promote / demote)
    if (event?.action && event?.id) {
        if (!isEnabled('autodetect', event.id) || !['promote', 'demote'].includes(event.action)) return
        const label = event.action === 'promote' ? '🎉 *New admin*' : '🚩 *One less admin*'
        const mentions = [...(event.participants || []).map(p => p?.id || p), event.author].filter(Boolean)
        const names = (event.participants || []).map(p => `@${String(p?.id || p).split('@')[0]}`).join(', ')
        return waClient.sendMessage(event.id, { text: `${label}\n\nUser: ${names}${event.author ? `\nBy: @${String(event.author).split('@')[0]}` : ''}`, mentions })
    }
}

async function groupSettings(waClient, updates) {
    for (const update of Array.isArray(updates) ? updates : []) {
        if (!update?.id || !isEnabled('autodetect', update.id)) continue
        const lines = []
        if (update.announce !== undefined) lines.push(`🔒 Messages are now ${update.announce ? 'sent by *admins only*' : 'open to *everyone*'}.`)
        if (update.restrict !== undefined) lines.push(`⚙️ Editing group info is now ${update.restrict ? '*admins only*' : 'open to *everyone*'}.`)
        if (update.subject) lines.push(`✏️ Group name changed to *${update.subject}*.`)
        if (update.desc !== undefined) lines.push('📝 The group description was updated.')
        if (update.ephemeralDuration !== undefined) lines.push(`⏳ Disappearing messages: ${update.ephemeralDuration ? 'ON' : 'OFF'}.`)
        if (lines.length) await waClient.sendMessage(update.id, { text: lines.join('\n') }).catch(() => {})
    }
}

let handler = async (waClient, data) => {
    if (data && 'messages' in data) return messages(waClient, data)
    if (Array.isArray(data)) return groupSettings(waClient, data)
    return groupEvents(waClient, data)
}
handler.on = ['messages.upsert', 'groups.update', 'group-participants.update']
export default handler
