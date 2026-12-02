import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn }) => {
  try {
    await conn.groupSettingUpdate(m.chat, 'announcement')
    await m.reply('Successful menutup group. only admin that can send message.')
  } catch (err) {
    await m.reply(`Failed menutup group: ${err.message || err}`)
  }
}

handler.help = ['close']
handler.tags = ['group']
handler.command =["close", "tutup"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
