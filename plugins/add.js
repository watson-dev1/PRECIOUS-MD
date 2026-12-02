import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn, text }) => {
  let target = m.quoted
    ? m.quoted.sender
    : text
      ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
      : null

  if (!target || !target.includes('@s.whatsapp.net') || target.length < 15) {
    return m.reply('enter number that valid or reply to a message person that want added!')
  }

  try {
    let res = await conn.groupParticipantsUpdate(m.chat, [target], 'add')
    let status = res?.[0]?.status

    if (status === '200') {
      await m.reply(`Successful add @${target.split('@')[0]} to in the group.`, {
        mentions: [target]
      })
    } else if (status === '403' || status === '408' || status === '409') {
      let code = await conn.groupInviteCode(m.chat)
      let inviteLink = `https://chat.whatsapp.com/${code}`
      await m.reply(`No can add directly because privacy target. Mengirimkan link undangan group to number tersebut...`)
      await conn.sendMessage(target, {
        text: `Halo! Kamu diundang for joined to the group via link undangan following:\n${inviteLink}`
      })
    } else {
      await m.reply(`Addition status: ${status || 'Diproses'}`)
    }
  } catch (err) {
    await m.reply(`Failed add number: ${err.message || err}`)
  }
}

handler.help = ['add <number>']
handler.tags = ['group']
handler.command =["tambah", "+"]
handler.group = true
handler.admin = true
handler.botadmin = true

export default rubby(handler, { command:[], category: "Group" })
