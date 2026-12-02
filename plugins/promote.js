import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn, text }) => {
  let target = m.mentionedJid && m.mentionedJid.length > 0
    ? m.mentionedJid[0]
    : m.quoted
      ? m.quoted.sender
      : text
        ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
        : null

  if (!target || !target.includes('@s.whatsapp.net')) {
    return m.reply('Tag, reply to a message, or enter number member that want dinaikkan into admin!')
  }

  try {
    await conn.groupParticipantsUpdate(m.chat, [target], 'promote')
    await m.reply(`Successful menaikkan jabatan @${target.split('@')[0]} into admin group.`, {
      mentions: [target]
    })
  } catch (err) {
    await m.reply(`Failed menaikkan jabatan: ${err.message || err}`)
  }
}

handler.help = ['promote @user']
handler.tags = ['group']
handler.command =["admin"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
