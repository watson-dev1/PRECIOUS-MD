import { rubby } from '../../../lib/rubby/compat.js'
import databaseApi from '../../../lib/rubby/database.js'

let handler = async (m, { args, usedPrefix, command }) => {
  const isEnable = (args[0] || '').toLowerCase()
  const group = databaseApi.getGroup(m.chat)
  const current = Boolean(group.antilinkwa || group.antilink)

  if (isEnable === 'on' || isEnable === 'enable' || isEnable === '1') {
    if (current) return m.reply('Fitur *Anti Link WhatsApp* is already enabled in this group.')
    databaseApi.setGroup(m.chat, { antilinkwa: true, antilink: true })
    return m.reply([
      '╭─── ୨୧ ANTI LINK WHATSAPP ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა group security enabled!',
      '╰────────────────────────────────╯',
      '',
      '✅ Fitur *Anti Link WhatsApp* berhasil *DIAKTIFKAN*.',
      'Any non-admin member who sends a WhatsApp group link will have their message automatically deleted.',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  if (isEnable === 'off' || isEnable === 'disable' || isEnable === '0') {
    if (!current) return m.reply('Fitur *Anti Link WhatsApp* is already disabled in this group.')
    databaseApi.setGroup(m.chat, { antilinkwa: false, antilink: false })
    return m.reply([
      '╭─── ୨୧ ANTI LINK WHATSAPP ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა security disabled!',
      '╰────────────────────────────────╯',
      '',
      '❌ Fitur *Anti Link WhatsApp* berhasil *DINONAKTIFKAN*.',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  return m.reply([
    '╭─── ୨୧ ANTI LINK WHATSAPP ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა feature status & instructions!',
    '╰────────────────────────────────╯',
    '',
    `• Current Status : *${current ? '🟢 AKTIF' : '🔴 NONAKTIF'}*`,
    `• Enable Command : *${usedPrefix + command} on*`,
    `• Disable Command  : *${usedPrefix + command} off*`,
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ].join('\n'))
}

handler.before = async (m, { sock, isAdmin, isBotAdmin, getGroup }) => {
  if (!m.isGroup || m.fromMe || !m.text) return
  const group = getGroup ? getGroup(m.chat) : databaseApi.getGroup(m.chat)
  if (!group.antilinkwa && !group.antilink) return
  if (isAdmin || m.isOwner) return

  const rawText = m.text.trim()
  const waLinkRegex = /(?:chat\.whatsapp\.com\/[0-9A-Za-z]{20,26})/i
  if (!waLinkRegex.test(rawText)) return

  const senderNum = (m.sender || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '')

  if (isBotAdmin) {
    try {
      await sock.sendMessage(m.chat, { delete: m.key })
    } catch {}
  }

  const warningMsg = [
    '╭─── ୨୧ PERINGATAN ANTI LINK ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა link violation detected!',
    '╰──────────────────────────────────╯',
    '',
    `⚠️ Warning for @${senderNum}!`,
    'Sending WhatsApp group links in this group is prohibited!',
    isBotAdmin ? 'Your message has been automatically deleted by the system.' : 'Make the bot an admin so it can automatically delete links.',
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ].join('\n')

  return await m.reply(warningMsg, { mentions: [m.sender] })
}

handler.help = ['antilink [on/off]']
handler.tags = ['group']
handler.category = 'group'
handler.command = ["antilinkwa"]
handler.group = true
handler.admin = true

export default rubby(handler, { command: ["antilinkwa"], category: "Group" })
