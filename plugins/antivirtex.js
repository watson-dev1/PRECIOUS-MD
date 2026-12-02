import { rubby } from '../lib/rubby/compat.js'
import databaseApi from '../lib/rubby/database.js'

let handler = async (m, { args, usedPrefix, command }) => {
  const isEnable = (args[0] || '').toLowerCase()
  const group = databaseApi.getGroup(m.chat)
  const current = Boolean(group.antivirtex)

  if (isEnable === 'on' || isEnable === 'enable' || isEnable === '1') {
    if (current) return m.reply('Feature *Anti Virtex* is already enabled in this group.')
    databaseApi.setGroup(m.chat, { antivirtex: true })
    return m.reply([
      '╭─── ୨୧ ANTI VIRTEX & BUG ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა protection crash group active!',
      '╰───────────────────────────────╯',
      '',
      '✅ Feature *Anti Virtex* successful *ENABLED*.',
      'message contains virtex, spam character tak visible, or bug crash will automatically dimusnahkan.',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  if (isEnable === 'off' || isEnable === 'disable' || isEnable === '0') {
    if (!current) return m.reply('Feature *Anti Virtex* is already disabled in this group.')
    databaseApi.setGroup(m.chat, { antivirtex: false })
    return m.reply([
      '╭─── ୨୧ ANTI VIRTEX & BUG ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა protection disabled!',
      '╰───────────────────────────────╯',
      '',
      '❌ Feature *Anti Virtex* successful *DISABLED*.',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  return m.reply([
    '╭─── ୨୧ ANTI VIRTEX & BUG ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა feature status & instructions!',
    '╰───────────────────────────────╯',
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
  if (!m.isGroup || m.fromMe) return
  const text = m.text || ''
  if (!text) return

  const isVirtex = text.length > 10000 || (text.match(/[\u200B-\u200D\uFEFF\u061C\u200E\u200F\u202A-\u202E]/g) || []).length > 1500
  if (!isVirtex) return

  const group = getGroup ? getGroup(m.chat) : databaseApi.getGroup(m.chat)
  if (!group.antivirtex) return
  if (isAdmin || m.isOwner) return

  const senderNum = (m.sender || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '')

  if (isBotAdmin) {
    try {
      await sock.sendMessage(m.chat, { delete: m.key })
    } catch {}
  }

  const alertMsg = [
    '╭─── ୨୧ PERINGATAN ANTI VIRTEX ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა virtex / bug detected!',
    '╰────────────────────────────────────╯',
    '',
    `🚫 detected sending virtex from @${senderNum}!`,
    'message berbahaya successful dimusnahkan demi keamanan members group.',
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ].join('\n')

  return await m.reply(alertMsg, { mentions: [m.sender] })
}

handler.help = ['antivirtex [on/off]']
handler.tags = ['group']
handler.category = 'group'
handler.command =["antivirtex", "antibug"]
handler.group = true
handler.admin = true

export default rubby(handler, { command:[], category: "Group" })
