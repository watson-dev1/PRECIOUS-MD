import { rubby } from '../lib/rubby/compat.js'
import { normalizeNumber, normalizeJid, resolveLidToPn } from '../lib/rubby/utils.js'

let handler = async (m, { conn, sock, text, usedPrefix, command }) => {
  const client = conn || sock
  let target = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : text)
  if (!target) {
    return m.reply([
      '╭─── ୨୧ BLOKIR KONTAK ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა manajemen owner bot!',
      '╰────────────────────────────╯',
      '',
      `• Usage: Tag, reply to a message, or enter number target.`,
      `• Example: *${usedPrefix + command} @user* or *${usedPrefix + command} 628xxx*`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  target = resolveLidToPn(target)
  const cleanJid = normalizeJid(target)
  const targetNum = normalizeNumber(target)

  if (!cleanJid) return m.reply('❌ Number invalid.')

  try {
    await client.updateBlockStatus(cleanJid, 'block')
    return m.reply([
      '╭─── ୨୧ BLOKIR KONTAK ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა status pemblokiran!',
      '╰────────────────────────────╯',
      '',
      `✅ Successful memblokir *@${targetNum}* from kontak bot.`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'), { mentions: [cleanJid] })
  } catch (e) {
    return m.reply(`❌ Failed memblokir: ${e.message || e}`)
  }
}

handler.help = ['block @user/number']
handler.tags = ['owner']
handler.category = 'owner'
handler.command =["blokir"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
