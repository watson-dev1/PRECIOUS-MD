import { rubby } from '../lib/rubby/compat.js'
import { databaseApi } from '../lib/rubby/database.js'

let handler = async (m, { text, args, usedPrefix, command }) => {
  const isEnable = command === 'on' || command === 'enable'
  const feature = (args[0] || text || '').toLowerCase().trim()

  const availableFeatures = ['welcome', 'goodbye', 'bye']

  if (!availableFeatures.includes(feature)) {
    return m.reply(
      `options feature invalid!\n\n` +
      `*Usage:*\n` +
      `• *${usedPrefix + command} welcome*\n` +
      `• *${usedPrefix + command} goodbye*\n\n` +
      `*Example:*\n` +
      `• *${usedPrefix}on welcome*\n` +
      `• *${usedPrefix}off welcome*`
    )
  }

  const targetKey = (feature === 'goodbye' || feature === 'bye') ? 'goodbye' : 'welcome'
  const dbInst = global.db || databaseApi
  const group = dbInst.getGroup(m.chat)

  if (group[targetKey] === isEnable) {
    return m.reply(`Feature *${targetKey}* already *${isEnable ? 'ACTIVE' : 'INACTIVE'}* in this group already.`)
  }

  dbInst.setGroup(m.chat, { [targetKey]: isEnable })

  return m.reply(`Feature *${targetKey}* successful *${isEnable ? 'ENABLED' : 'DISABLED'}* for group this.`)
}

handler.command =["on", "off", "enable", "disable"]
handler.group = true
handler.admin = true
handler.owner = false
handler.premium = false
handler.private = false
handler.botadmin = false
handler.noJadiBot = false

export default rubby(handler, { command:[], category: "Group" })
