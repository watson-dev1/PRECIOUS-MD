import { rubby } from '../../../lib/rubby/compat.js'
import { normalizeNumber, normalizeJid, resolveLidToPn } from '../../../lib/rubby/utils.js'

let handler = async (m, { conn, sock, text, usedPrefix, command }) => {
  const client = conn || sock
  let target = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : text)
  if (!target) {
    return m.reply([
      '╭─── ୨୧ BLOKIR KONTAK ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა manajemen owner bot!',
      '╰────────────────────────────╯',
      '',
      `• Penggunaan: Tag, reply pesan, atau masukkan nomor target.`,
      `• Contoh: *${usedPrefix + command} @user* atau *${usedPrefix + command} 628xxx*`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  target = resolveLidToPn(target)
  const cleanJid = normalizeJid(target)
  const targetNum = normalizeNumber(target)

  if (!cleanJid) return m.reply('❌ Nomor tidak valid.')

  try {
    await client.updateBlockStatus(cleanJid, 'block')
    return m.reply([
      '╭─── ୨୧ BLOKIR KONTAK ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა status pemblokiran!',
      '╰────────────────────────────╯',
      '',
      `✅ Berhasil memblokir *@${targetNum}* dari kontak bot.`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'), { mentions: [cleanJid] })
  } catch (e) {
    return m.reply(`❌ Gagal memblokir: ${e.message || e}`)
  }
}

handler.help = ['block @user/nomor']
handler.tags = ['owner']
handler.category = 'owner'
handler.command = ["blokir"]
handler.owner = true

export default rubby(handler, { command: ["blokir"], category: "Owner" })
