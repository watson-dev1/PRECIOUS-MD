import { rubby } from '../lib/rubby/compat.js'
import databaseApi from '../lib/rubby/database.js'

let handler = async (m, { usedPrefix }) => {
  const g = databaseApi.getGroup(m.chat)

  const formatStatus = (val) => Boolean(val) ? '🟢 ACTIVE' : '🔴 INACTIVE'

  const lines = [
    '╭─── ୨୧ STATUS KEAMANAN group ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა kontrol system keamanan group!',
    '╰──────────────────────────────────╯',
    '',
    `• Anti Link WA    : ${formatStatus(g.antilinkwa || g.antilink)}`,
    `• Anti Link all   : ${formatStatus(g.antilinkall)}`,
    `• Anti Virtex     : ${formatStatus(g.antivirtex)}`,
    `• Anti Delete     : ${formatStatus(g.antidelete)}`,
    `• Anti ViewOnce   : ${formatStatus(g.antiviewonce)}`,
    `• Anti Bot foreign  : ${formatStatus(g.antibot)}`,
    `• Anti Toxic Chat : ${formatStatus(g.antitoxic)}`,
    `• Anti Spam flood : ${formatStatus(g.antispam)}`,
    `• Anti stickers     : ${formatStatus(g.antisticker)}`,
    `• Anti NSFW 18+   : ${formatStatus(g.antinsfw)}`,
    '',
    '💡 *Cara change Status:*',
    `type *${usedPrefix}<feature> on* or *${usedPrefix}<feature> off*`,
    `Example: *${usedPrefix}antilink on* or *${usedPrefix}antiviewonce on*`,
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ]

  return await m.reply(lines.join('\n'))
}

handler.help = ['antisettings']
handler.tags = ['group']
handler.category = 'group'
handler.command =["antisettings", "listanti", "cekanti"]
handler.group = true

export default rubby(handler, { command:[], category: "Group" })
