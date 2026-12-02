import { rubby } from '../lib/rubby/compat.js'
import { databaseApi } from '../lib/rubby/database.js'

let handler = async (m, { text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `Usage Format:\n*${usedPrefix + command} <text>*\n\n` +
      `Example:\n*${usedPrefix + command} Halo @user, happy datang in @group!*\n\n` +
      `Available variables:\n` +
      `• *@user* : Mention member new\n` +
      `• *@group* : Group name\n` +
      `• *@bio* : description group`
    )
  }

  const dbInst = global.db || databaseApi
  dbInst.setGroup(m.chat, { welcomeText: text })
  const group = dbInst.getGroup(m.chat)

  return m.reply(`Successfully updated the group welcome message.\n\n*Welcome Status:* ${group.welcome ? 'Active' : 'Inactive (type .on welcome to enable)'}\n\n*Text:*\n${text}`)
}

handler.command =["setwel"]
handler.group = true
handler.admin = true
handler.owner = false
handler.premium = false
handler.private = false
handler.botadmin = false
handler.noJadiBot = false

export default rubby(handler, { command:[], category: "Group" })
