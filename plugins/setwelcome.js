import { rubby } from '../lib/rubby/compat.js'
import { databaseApi } from '../lib/rubby/database.js'
import { getGroupSettings, updateGroupSettings } from '../lib/groupsettings.js'

let handler = async (m, { text, usedPrefix, command }) => {
  if (!text?.trim()) {
    return m.reply(
      `Usage: ${usedPrefix + command} <text>\n\n` +
      `Example: ${usedPrefix + command} Welcome @user to @group!\n\n` +
      `Available variables:\n` +
      `• @user — mention the new member\n` +
      `• @name — member profile name\n` +
      `• @group — group name\n` +
      `• @bio or @description — group description\n` +
      `• @count — member count`
    )
  }
  const welcomeText = text.trim()
  updateGroupSettings(m.chat, { welcomeText })
  databaseApi.setGroup(m.chat, { welcomeText })
  const group = getGroupSettings(m.chat)
  return m.reply(`Group welcome message updated.\nStatus: ${group.welcome ? 'Active' : 'Inactive — use .on welcome to enable'}\n\n${welcomeText}`)
}
handler.command = ['setwel']
handler.group = true
handler.admin = true
handler.owner = false
handler.premium = false
handler.private = false
handler.botadmin = false
handler.noJadiBot = false
export default rubby(handler, { command: [], category: 'Group' })
