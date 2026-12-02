import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn, sock, text, usedPrefix, command }) => {
  const client = conn || sock
  if (!text) {
    return m.reply([
      '╭─── ୨୧ UBAH description group ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა update info description!',
      '╰──────────────────────────────────╯',
      '',
      `• Usage: *${usedPrefix + command} <description new>*`,
      `• Example: *${usedPrefix + command} happy datang in the group kami, patuhi peraturan!*`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  try {
    await client.groupUpdateDescription(m.chat, text.trim())
    return m.reply([
      '╭─── ୨୧ UBAH description group ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა description updated!',
      '╰──────────────────────────────────╯',
      '',
      '✅ Successful update description group!',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  } catch (e) {
    return m.reply(`❌ Failed update description group: ${e.message || e}`)
  }
}

handler.help = ['setdesc <description>']
handler.tags = ['group']
handler.category = 'group'
handler.command =["setdesc", "setdesk", "setdescription"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
