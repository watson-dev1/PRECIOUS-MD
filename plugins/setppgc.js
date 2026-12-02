import { rubby } from '../lib/rubby/compat.js'
import sharp from 'sharp'

let handler = async (m, { conn, sock, usedPrefix, command }) => {
  const client = conn || sock
  const q = m.quoted ? m.quoted : m
  const mime = q.mimetype || q.msg?.mimetype || ''

  if (!mime || !mime.startsWith('image/')) {
    return m.reply([
      '╭─── ୨୧ UBAH photo PROFIL group ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა update icon avatar group!',
      '╰───────────────────────────────────╯',
      '',
      `• Usage: Send or reply image with caption:`,
      `  *${usedPrefix + command}*`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  await m.reply(global.mess?.wait || '⏳ change photo profil group...')

  try {
    const media = await q.download()
    if (!media) return m.reply('❌ Failed download image.')

    const processed = await sharp(media)
      .resize(640, 640, { fit: 'cover' })
      .jpeg({ quality: 90 })
      .toBuffer()

    await client.updateProfilePicture(m.chat, processed)
    return m.reply([
      '╭─── ୨୧ UBAH photo PROFIL group ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა icon group updated!',
      '╰───────────────────────────────────╯',
      '',
      '✅ photo profil group successful updated!',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  } catch (e) {
    return m.reply(`❌ Failed change photo profil group: ${e.message || e}`)
  }
}

handler.help = ['setppgc']
handler.tags = ['group']
handler.category = 'group'
handler.command =["setppgc", "setppgrup", "setppgroup"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
