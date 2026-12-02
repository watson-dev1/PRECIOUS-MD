import { rubby } from '../../../lib/rubby/compat.js'
let handler = async (m, { conn }) => {
  try {
    let code = await conn.groupInviteCode(m.chat)
    let link = `https://chat.whatsapp.com/${code}`
    await m.reply(`*LINK GRUP*\n\n${link}`)
  } catch (err) {
    await m.reply(`Gagal mengambil link grup: ${err.message || err}`)
  }
}

handler.help = ['linkgc']
handler.tags = ['group']
handler.command = ["linkgc", "linkgrup", "link"]
handler.group = true
handler.botadmin = true

export default rubby(handler, { command: ["linkgc", "linkgrup", "link"], category: "Group" })
