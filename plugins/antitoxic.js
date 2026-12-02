import { rubby } from '../lib/rubby/compat.js'
import databaseApi from '../lib/rubby/database.js'

const TOXIC_WORDS = [
  'kontol', 'memek', 'jembut', 'pepek', 'peler', 'itil',
  'ngentot', 'bajingan', 'pantek', 'bangsat', 'babi', 'asu'
]

let handler = async (m, { args, usedPrefix, command }) => {
  const isEnable = (args[0] || '').toLowerCase()
  const group = databaseApi.getGroup(m.chat)
  const current = Boolean(group.antitoxic)

  if (isEnable === 'on' || isEnable === 'enable' || isEnable === '1') {
    if (current) return m.reply('Feature *Anti Toxic* is already enabled in this group.')
    databaseApi.setGroup(m.chat, { antitoxic: true })
    return m.reply([
      '╭─── ୨୧ ANTI TOXIC CHAT ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა lingkungan group that ramah!',
      '╰─────────────────────────────╯',
      '',
      '✅ Feature *Anti Toxic* successful *ENABLED*.',
      'message mengandung kata-kata abusive will automatically diberi peringatan and deleted if bot admin.',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  if (isEnable === 'off' || isEnable === 'disable' || isEnable === '0') {
    if (!current) return m.reply('Feature *Anti Toxic* is already disabled in this group.')
    databaseApi.setGroup(m.chat, { antitoxic: false })
    return m.reply([
      '╭─── ୨୧ ANTI TOXIC CHAT ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა protection disabled!',
      '╰─────────────────────────────╯',
      '',
      '❌ Feature *Anti Toxic* successful *DISABLED*.',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  return m.reply([
    '╭─── ୨୧ ANTI TOXIC CHAT ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა feature status & instructions!',
    '╰─────────────────────────────╯',
    '',
    `• Current Status : *${current ? '🟢 ACTIVE' : '🔴 NONACTIVE'}*`,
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
  if (!group.antitoxic) return
  if (isAdmin || m.isOwner) return

  const lowerText = m.text.toLowerCase()
  const hasToxic = TOXIC_WORDS.some(w => new RegExp(`\\b${w}\\b`, 'i').test(lowerText))
  if (!hasToxic) return

  const senderNum = (m.sender || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '')

  if (isBotAdmin) {
    try {
      await sock.sendMessage(m.chat, { delete: m.key })
    } catch {}
  }

  const warningMsg = [
    '╭─── ୨୧ PERINGATAN KATA KASAR ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა jaga kesopanan bersama!',
    '╰──────────────────────────────────╯',
    '',
    `⚠️ @${senderNum}, tolong jaga ketikanmu!`,
    'group this enable Anti Toxic. Do not using kata-kata abusive.',
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ].join('\n')

  return await m.reply(warningMsg, { mentions: [m.sender] })
}

handler.help = ['antitoxic [on/off]']
handler.tags = ['group']
handler.category = 'group'
handler.command =["antitoxic", "antikasar"]
handler.group = true
handler.admin = true

export default rubby(handler, { command:[], category: "Group" })
