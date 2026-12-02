import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { conn, text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Masukkan pesan broadcast! Contoh: *.bc Halo semua!*')
  const chats = Object.keys(conn.chats || {})
  let sent = 0
  for (const jid of chats) {
    try {
      await conn.sendMessage(jid, { text: `📢 *[ RUBBY BROADCAST ]*\n\n${text}\n\n୨ৎ salam hangat dari developer ♡` })
      sent++
      await new Promise(r => setTimeout(r, 500))
    } catch {}
  }
  await m.reply(`✓ Broadcast terkirim ke ${sent} obrolan.`)
}
handler.help = ['broadcast <pesan>', 'bc <pesan>']
handler.tags = ['owner']
handler.command = ["bc"]
handler.owner = true

export default rubby(handler, { command: ["bc"], category: "Owner" })
