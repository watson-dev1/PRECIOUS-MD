import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn, sock, args, usedPrefix, command }) => {
  const client = conn || sock
  const action = (args[0] || '').toLowerCase()

  const validActions = {
    announce: 'announcement',
    tutup: 'announcement',
    close: 'announcement',
    not_announce: 'not_announcement',
    buka: 'not_announcement',
    open: 'not_announcement',
    locked: 'locked',
    kunci: 'locked',
    unlocked: 'unlocked',
    bukakunci: 'unlocked'
  }

  const selected = validActions[action]
  if (!selected) {
    return m.reply([
      '╭─── ୨୧ SETTING group ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა settings group!',
      '╰──────────────────────────╯',
      '',
      'Select settings that want changed:',
      `• *${usedPrefix + command} announce* (only admin send message)`,
      `• *${usedPrefix + command} not_announce* (all participants send message)`,
      `• *${usedPrefix + command} locked* (only admin edit info group)`,
      `• *${usedPrefix + command} unlocked* (all participants edit info group)`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  try {
    if (selected === 'announcement' || selected === 'not_announcement') {
      await client.groupSettingUpdate(m.chat, selected)
      const desc = selected === 'announcement' ? 'only admin that can send message.' : 'all participants can send message.'
      return m.reply(`✅ Successful change setelan chat: *${desc}*`)
    } else {
      await client.groupSettingUpdate(m.chat, selected)
      const desc = selected === 'locked' ? 'only admin that can mengedit info group.' : 'all participants can mengedit info group.'
      return m.reply(`✅ Successful change setelan info group: *${desc}*`)
    }
  } catch (e) {
    return m.reply(`❌ Failed change setelan group: ${e.message || e}`)
  }
}

handler.help = ['groupsetting <announce|not_announce|locked|unlocked>']
handler.tags = ['group']
handler.category = 'group'
handler.command =["groupsetting", "setgc", "grupedit"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
