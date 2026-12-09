import { smsg } from '../myfunc.js'
import { openStore } from '../featurestore.js'

const store = () => openStore('afk', { users: {} })
const notices = new Map()
const NOTICE_TTL = 5 * 60 * 1000
const formatElapsed = ms => {
    const minutes = Math.max(1, Math.floor(ms / 60000))
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'}`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'}`
    const days = Math.floor(hours / 24)
    return `${days} day${days === 1 ? '' : 's'}`
}

const handler = async (waClient, { messages, type }) => {
    if (type !== 'notify') return
    const data = store().data.users
    const now = Date.now()
    for (const raw of messages || []) {
        try {
            if (!raw?.message || raw.key?.fromMe || raw.key?.remoteJid === 'status@broadcast') continue
            const m = await smsg(waClient, raw)
            if (!m?.sender || !m.chat || (!m.isDM && !m.isGroup)) continue
            const sender = String(m.sender)
            const prefix = String(global.prefix || '.')
            const isCommand = prefix && String(m.text || '').trim().startsWith(prefix)
            if (data[sender] && !isCommand) {
                delete data[sender]
                store().save()
                await m.reply('Welcome back. Your AFK status is cleared.').catch(() => {})
            }
            if (!m.isGroup || !Array.isArray(m.mentionedJid)) continue
            const away = [...new Set(m.mentionedJid.map(String))]
                .filter(jid => jid !== sender && data[jid])
                .slice(0, 5)
            if (!away.length) continue
            const lines = away.map(jid => {
                const status = data[jid]
                const reason = status.reason ? ` — ${String(status.reason).slice(0, 160)}` : ''
                return `• @${jid.split('@')[0]} has been away for ${formatElapsed(now - Number(status.since || now))}${reason}`
            })
            const key = `${m.chat}:${away.join(',')}`
            if ((notices.get(key) || 0) > now) continue
            notices.set(key, now + NOTICE_TTL)
            if (notices.size > 5000) {
                for (const [oldKey, expires] of notices) if (expires <= now) notices.delete(oldKey)
                while (notices.size > 5000) notices.delete(notices.keys().next().value)
            }
            await waClient.sendMessage(m.chat, { text: `*AFK status*\n${lines.join('\n')}`, mentions: away }, { quoted: m })
        } catch (error) {
            console.error('[AFK] event error:', error?.message || error)
        }
    }
}
handler.on = 'messages.upsert'
export default handler
