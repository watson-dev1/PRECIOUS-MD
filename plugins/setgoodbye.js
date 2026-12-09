import { rubby } from '../lib/rubby/compat.js'
import { databaseApi } from '../lib/rubby/database.js'
import { getGroupSettings, updateGroupSettings } from '../lib/groupsettings.js'

let handler = async (m, { text, usedPrefix, command }) => {
  if (!text?.trim()) {
    return m.reply(
      `Usage: ${usedPrefix + command} <text>\n\n` +
      `Example: ${usedPrefix + command} Goodbye @user from @group!\n\n` +
      `Variables: @user, @name, @group, @bio, @description, @count`
    )
  }
  const goodbyeText = text.trim()
  updateGroupSettings(m.chat, { goodbyeText })
  databaseApi.setGroup(m.chat, { goodbyeText })
  const group = getGroupSettings(m.chat)
  return m.reply(`Group goodbye message updated.\nStatus: ${group.goodbye ? 'Active' : 'Inactive — use .on goodbye to enable'}\n\n${goodbyeText}`)
}
handler.command = ['setbye', 'setleave']
handler.group = true
handler.admin = true
handler.owner = false
handler.premium = false
handler.private = false
handler.botadmin = false
handler.noJadiBot = false
export default rubby(handler, { command: [], category: 'Group' })
