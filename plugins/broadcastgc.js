import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { conn, sock, text, usedPrefix, command }) => {
  const client = conn || sock
  if (!text) {
    return m.reply(`enter message broadcast for all group!\n\nExample:\n*${usedPrefix + command} Halo all, there is update bot latest!*`)
  }

  await m.reply('⏳ starting broadcast to all group...')

  try {
    const groups = await client.groupFetchAllParticipating()
    const groupJids = Object.keys(groups || {})

    if (!groupJids.length) {
      return m.reply('❌ Bot not joined to in the group any.')
    }

    let success = 0
    let failed = 0

    const broadcastText = [
      '╭─── ୨୧ BROADCAST BOT ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა message owner!',
      '╰───────────────────────────╯',
      '',
      text.trim(),
      '',
      '──────── ୨୧ ────────',
      `📢 Disiarkan by Owner Bot`,
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n')

    for (const gid of groupJids) {
      try {
        await client.sendMessage(gid, { text: broadcastText })
        success++
        await new Promise(r => setTimeout(r, 1200))
      } catch {
        failed++
      }
    }

    return m.reply([
      '╭─── ୨୧ BROADCAST RESULTS ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა laporan selesai!',
      '╰────────────────────────────╯',
      '',
      `• total group   : *${groupJids.length}*`,
      `• Successful     : *${success}*`,
      `• Failed        : *${failed}*`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  } catch (e) {
    return m.reply(`❌ An error occurred saat broadcast: ${e.message || e}`)
  }
}

handler.help = ['broadcastgc <message>']
handler.tags = ['owner']
handler.category = 'owner'
handler.command =["broadcastgc", "bcgc"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
