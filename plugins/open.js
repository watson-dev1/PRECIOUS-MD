import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn }) => {
  try {
    await conn.groupSettingUpdate(m.chat, 'not_announcement')
    await m.reply('Successful membuka group. all members now can send message.')
  } catch (err) {
    await m.reply(`Failed membuka group: ${err.message || err}`)
  }
}

handler.help = ['open']
handler.tags = ['group']
handler.command =["open", "buka"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
