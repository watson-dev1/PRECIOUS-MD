import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn }) => {
  try {
    let newCode = await conn.groupRevokeInvite(m.chat)
    let link = `https://chat.whatsapp.com/${newCode}`
    await m.reply(`*LINK group successfully DIRESET*\n\nLink new:\n${link}`)
  } catch (err) {
    await m.reply(`Failed mereset link group: ${err.message || err}`)
  }
}

handler.help = ['revokelink']
handler.tags = ['group']
handler.command =["revokelink", "revoke", "resetlink"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
