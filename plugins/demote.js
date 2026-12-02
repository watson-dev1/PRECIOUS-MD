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
    return m.reply('Tag, reply to a message, or enter number admin that want diturunkan!')
  }

  try {
    await conn.groupParticipantsUpdate(m.chat, [target], 'demote')
    await m.reply(`Successful menurunkan jabatan @${target.split('@')[0]} into Member normal.`, {
      mentions: [target]
    })
  } catch (err) {
    await m.reply(`Failed menurunkan jabatan: ${err.message || err}`)
  }
}

handler.help = ['demote @user']
handler.tags = ['group']
handler.command =["unadmin"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
