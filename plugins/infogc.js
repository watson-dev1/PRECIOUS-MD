import { rubby } from '../lib/rubby/compat.js'
import { normalizeNumber, resolveLidToPn } from '../lib/rubby/utils.js'

let handler = async (m, { conn, sock }) => {
  const client = conn || sock
  const meta = await client.groupMetadata(m.chat)
  if (!meta) return m.reply('❌ Failed load information group.')

  const participants = meta.participants || []
  const admins = participants.filter(p => p.admin === 'admin' || p.admin === 'superadmin')
  const ownerJid = meta.owner || (participants.find(p => p.admin === 'superadmin')?.id) || ''
  const cleanOwner = resolveLidToPn(ownerJid)
  const ownerNum = normalizeNumber(cleanOwner) || '-'

  const creationDate = meta.creation ? new Date(meta.creation * 1000).toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  }) : '-'

  const editSetting = meta.restrict ? 'only admin' : 'all participants'
  const sendSetting = meta.announce ? 'only admin' : 'all participants'

  const mentions = [cleanOwner, ...admins.map(a => resolveLidToPn(a.id))].filter(Boolean)

  const text = [
    '╭─── ୨୧ information group ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა details group!',
    '╰────────────────────────────╯',
    '',
    `• Name group    : *${meta.subject || '-'}*`,
    `• ID group      : \`${meta.id}\``,
    `• Pembuat      : ${ownerNum !== '-' ? '@' + ownerNum : '-'}`,
    `• Creation Date : ${creationDate}`,
    `• total Member : *${participants.length}* member`,
    `• total admin  : *${admins.length}* admin`,
    `• Edit Info    : *${editSetting}*`,
    `• Send message  : *${sendSetting}*`,
    '',
    '╭─── ୨୧ description group ୨୧ ───╮',
    meta.desc ? meta.desc.toString() : '_(None description)_',
    '╰────────────────────────────╯',
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ].join('\n')

  return await m.reply(text, { mentions })
}

handler.help = ['infogc']
handler.tags = ['group']
handler.category = 'group'
handler.command =["infogc", "infogrup"]
handler.group = true

export default rubby(handler, { command:[], category: "Group" })
