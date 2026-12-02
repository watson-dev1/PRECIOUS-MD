import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn }) => {
  if (!m.quoted) {
    return m.reply('Reply message that want deleted!')
  }

  try {
    let key = {
      remoteJid: m.chat,
      fromMe: m.quoted.fromMe,
      id: m.quoted.key?.id || m.quoted.id,
      participant: m.quoted.key?.participant || m.quoted.sender
    }
    await conn.sendMessage(m.chat, { delete: key })
  } catch (err) {
    await m.reply(`Failed delete message: ${err.message || err}`)
  }
}

handler.help = ['del']
handler.tags = ['group']
handler.command =["d", "hapus"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
