import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn, sock, text, usedPrefix, command }) => {
  const client = conn || sock
  if (!text) {
    return m.reply([
      '╭─── ୨୧ CHANGE GROUP NAME ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა update subject group!',
      '╰────────────────────────────╯',
      '',
      `• Usage: *${usedPrefix + command} <name new>*`,
      `• Example: *${usedPrefix + command} Rubby Official Community*`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  if (text.length > 100) {
    return m.reply('❌ Group name maximum 100 character!')
  }

  try {
    await client.groupUpdateSubject(m.chat, text.trim())
    return m.reply([
      '╭─── ୨୧ CHANGE GROUP NAME ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა group name updated!',
      '╰────────────────────────────╯',
      '',
      `✅ Successful change group name into:`,
      `*${text.trim()}*`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  } catch (e) {
    return m.reply(`❌ Failed change group name: ${e.message || e}`)
  }
}

handler.help = ['setnamegc <nama_baru>']
handler.tags = ['group']
handler.category = 'group'
handler.command =["setnamegc", "setnamagc", "setsubject"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
