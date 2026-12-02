import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { conn, text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა enter message broadcast! Example: *.bc Halo all!*')
  const chats = Object.keys(conn.chats || {})
  let sent = 0
  for (const jid of chats) {
    try {
      await conn.sendMessage(jid, { text: `📢 *[ RUBBY BROADCAST ]*\n\n${text}\n\n୨ৎ salam hangat from developer ♡` })
      sent++
      await new Promise(r => setTimeout(r, 500))
    } catch {}
  }
  await m.reply(`✓ Broadcast terkirim to ${sent} obrolan.`)
}
handler.help = ['broadcast <message>', 'bc <message>']
handler.tags = ['owner']
handler.command =["bc"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
