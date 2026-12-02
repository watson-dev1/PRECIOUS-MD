import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn, args, text }) => {
  let target = m.mentionedJid && m.mentionedJid.length > 0
    ? m.mentionedJid[0]
    : m.quoted
      ? m.quoted.sender
      : text
        ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
        : null

  if (!target || !target.includes('@s.whatsapp.net')) {
    return m.reply('Tag, reply to a message, or enter number member that want dikeluarkan!')
  }

  let botJid = conn.user?.id ? (await conn.decodeJid(conn.user.id)) : ''
  if (target === botJid) {
    return m.reply('No can mengeluarkan bot yourself.')
  }

  try {
    let res = await conn.groupParticipantsUpdate(m.chat, [target], 'remove')
    if (res && res[0]?.status === '200') {
      await m.reply(`Successful mengeluarkan @${target.split('@')[0]} from group.`, {
        mentions: [target]
      })
    } else {
      await m.reply(`Successful process pengeluaran @${target.split('@')[0]}.`, {
        mentions: [target]
      })
    }
  } catch (err) {
    await m.reply(`Failed mengeluarkan member: ${err.message || err}`)
  }
}

handler.help = ['kick @user']
handler.tags = ['group']
handler.command =["tendang", "dor"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
