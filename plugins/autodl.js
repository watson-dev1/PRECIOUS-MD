// .autodl on|off  -> enable / disable auto-download in this chat.
// When enabled, send a TikTok, Instagram, YouTube, Facebook, or Twitter (X) link and the bot will download it automatically.
// without a command. In groups, only admins/owners can configure this; in private chats, anyone can configure this (for their own chat).
import { saveDB } from '../lib/core/system.js'

const ON = /^(on|1|true|aktif|nyala)$/i
const OFF = /^(off|0|false|mati|nonaktif)$/i

let handler = async (m, { text, jid, prefix, isAdmin, isOwner, reply }) => {
    const cfg = (global.db.groups ||= {})
    const chat = (cfg[jid] ||= {})
    const arg = String(text || '').trim().split(/\s+/)[0]

    if (!ON.test(arg) && !OFF.test(arg)) {
        return reply(
            `*▢ AUTO DOWNLOAD*\nThis chat: ${chat.autodl ? '✅ ON' : '❌ OFF'}\n\n` +
            `${prefix}autodl on  → links are downloaded automatically\n${prefix}autodl off\n\n` +
            `supports: TikTok, Instagram, YouTube, Facebook, Twitter/X.`
        )
    }
    if (m.isGroup && !isAdmin && !isOwner) return reply(global.mess.admin)

    const on = ON.test(arg)
    chat.autodl = on
    saveDB(global.db)
    return reply(on
        ? '✅ Auto-download is *ON*. Send a TikTok / Instagram / YouTube / Facebook / X link and the bot will download it.'
        : '❌ Auto-download is *OFF* in this chat.')
}

handler.command =['autodl']
handler.help = ['autodl on/off']
handler.tags = ['download']

export default handler
