import { rubby } from '../lib/rubby/compat.js'
import { databaseApi } from '../lib/rubby/database.js'

let handler = async (m, { text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `Usage Format:\n*${usedPrefix + command} <text>*\n\n` +
      `Example:\n*${usedPrefix + command} Goodbye @user from @group!*\n\n` +
      `Available variables:\n` +
      `• *@user* : Mention the member who left\n` +
      `• *@group* : Group name\n` +
      `• *@bio* : description group`
    )
  }

  const dbInst = global.db || databaseApi
  dbInst.setGroup(m.chat, { goodbyeText: text })
  const group = dbInst.getGroup(m.chat)

  return m.reply(`Successfully updated the group goodbye message.\n\n*Goodbye Status:* ${group.goodbye ? 'Active' : 'Inactive (type .on goodbye to enable)'}\n\n*Text:*\n${text}`)
}

handler.command =["setbye", "setleave"]
handler.group = true
handler.admin = true
handler.owner = false
handler.premium = false
handler.private = false
handler.botadmin = false
handler.noJadiBot = false

export default rubby(handler, { command:[], category: "Group" })
