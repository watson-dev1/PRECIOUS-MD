import { rubby } from '../lib/rubby/compat.js'
import { databaseApi } from '../lib/rubby/database.js'
import { getGroupSettings, updateGroupSettings } from '../lib/groupsettings.js'

let handler = async (m, { text, args, usedPrefix, command }) => {
  const isEnable = command === 'on' || command === 'enable'
  const feature = (args[0] || text || '').toLowerCase().trim()
  const availableFeatures = ['welcome', 'goodbye', 'bye']
  if (!availableFeatures.includes(feature)) {
    return m.reply(`Options feature invalid.\n\nUsage:\n• ${usedPrefix + command} welcome\n• ${usedPrefix + command} goodbye\n\nExample:\n• ${usedPrefix}on welcome\n• ${usedPrefix}off welcome`)
  }
  const targetKey = (feature === 'goodbye' || feature === 'bye') ? 'goodbye' : 'welcome'
  const current = getGroupSettings(m.chat)[targetKey] || databaseApi.getGroup(m.chat)[targetKey]
  if (current === isEnable) return m.reply(`Feature *${targetKey}* is already ${isEnable ? 'ACTIVE' : 'INACTIVE'} in this group.`)
  updateGroupSettings(m.chat, { [targetKey]: isEnable })
  databaseApi.setGroup(m.chat, { [targetKey]: isEnable })
  return m.reply(`Feature *${targetKey}* successfully ${isEnable ? 'ENABLED' : 'DISABLED'} for this group.`)
}
handler.command = ['on', 'off', 'enable', 'disable']
handler.group = true
handler.admin = true
handler.owner = false
handler.premium = false
handler.private = false
handler.botadmin = false
handler.noJadiBot = false
export default rubby(handler, { command: [], category: 'Group' })
