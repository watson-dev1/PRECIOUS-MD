import { rubby } from '../lib/rubby/compat.js'
import { normalizeNumber, resolveLidToPn } from '../lib/rubby/utils.js'

let handler = async (m, { conn, sock }) => {
  const client = conn || sock
  try {
    const blocklist = await client.fetchBlocklist()
    if (!blocklist || !blocklist.length) {
      return m.reply('✅ None number that diblokir by bot.')
    }

    const mentions = []
    const lines = [
      '╭─── ୨୧ list number DIBLOKIR ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა blocked users list!',
      '╰──────────────────────────────────╯',
      '',
      `total: *${blocklist.length}* user diblokir`,
      ''
    ]

    let i = 1
    for (const jid of blocklist) {
      const realJid = resolveLidToPn(jid)
      const num = normalizeNumber(realJid)
      mentions.push(realJid)
      lines.push(`${i++}. @${num}`)
    }

    lines.push('')
    lines.push('──────── ୨୧ ────────')
    lines.push(`© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`)

    return await m.reply(lines.join('\n'), { mentions })
  } catch (e) {
    return m.reply(`❌ Failed to fetch list blokir: ${e.message || e}`)
  }
}

handler.help = ['listblock']
handler.tags = ['owner']
handler.category = 'owner'
handler.command =["listblock", "blocklist", "daftarblock"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
