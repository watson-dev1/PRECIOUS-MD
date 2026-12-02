import { rubby } from '../lib/rubby/compat.js'
import databaseApi from '../lib/rubby/database.js'

const spamMap = new Map()

let handler = async (m, { args, usedPrefix, command }) => {
  const isEnable = (args[0] || '').toLowerCase()
  const group = databaseApi.getGroup(m.chat)
  const current = Boolean(group.antispam)

  if (isEnable === 'on' || isEnable === 'enable' || isEnable === '1') {
    if (current) return m.reply('Feature *Anti Spam* is already enabled in this group.')
    databaseApi.setGroup(m.chat, { antispam: true })
    return m.reply([
      '╭─── ୨୧ ANTI SPAM flood ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა prevent mass chat flooding!',
      '╰─────────────────────────────╯',
      '',
      '✅ Feature *Anti Spam* successful *ENABLED*.',
      'sending message bertubi-tubi in time singkat will automatically dibatasi.',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  if (isEnable === 'off' || isEnable === 'disable' || isEnable === '0') {
    if (!current) return m.reply('Feature *Anti Spam* is already disabled in this group.')
    databaseApi.setGroup(m.chat, { antispam: false })
    return m.reply([
      '╭─── ୨୧ ANTI SPAM flood ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა feature disabled!',
      '╰─────────────────────────────╯',
      '',
      '❌ Feature *Anti Spam* successful *DISABLED*.',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  return m.reply([
    '╭─── ୨୧ ANTI SPAM flood ୨୧ ───╮',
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
  if (!m.isGroup || m.fromMe) return
  const group = getGroup ? getGroup(m.chat) : databaseApi.getGroup(m.chat)
  if (!group.antispam) return
  if (isAdmin || m.isOwner) return

  const now = Date.now()
  const key = `${m.chat}_${m.sender}`
  const timestamps = spamMap.get(key) || []
  const recent = timestamps.filter(t => now - t < 3000)
  recent.push(now)
  spamMap.set(key, recent)

  if (recent.length >= 5) {
    if (isBotAdmin) {
      try {
        await sock.sendMessage(m.chat, { delete: m.key })
      } catch {}
    }

    if (recent.length === 5) {
      const senderNum = (m.sender || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '')
      const warningMsg = [
        '╭─── ୨୧ PERINGATAN ANTI SPAM ୨୧ ───╮',
        '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა flood chat detected!',
        '╰──────────────────────────────────╯',
        '',
        `⚠️ @${senderNum}, please slow down!`,
        'Do not send message repeatedly-again secara quickly in the group this.',
        '',
        '──────── ୨୧ ────────',
        `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
      ].join('\n')

      return await m.reply(warningMsg, { mentions: [m.sender] })
    }
  }
}

handler.help = ['antispam [on/off]']
handler.tags = ['group']
handler.category = 'group'
handler.command =["antiflood"]
handler.group = true
handler.admin = true

export default rubby(handler, { command:[], category: "Group" })
