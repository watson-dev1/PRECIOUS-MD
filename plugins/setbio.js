import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { sock, conn, text, usedPrefix, command }) => {
  const client = conn || sock
  const input = (text || '').trim()

  if (!input) {
    return m.reply(`Please enter text bio new!\nExample:\n${usedPrefix}${command} Bot WhatsApp Multi-Device`)
  }

  try {
    await client.updateProfileStatus(input)
    return m.reply(`✓ success change Bio / Status Bot into:\n"${input}"`)
  } catch (e) {
    return m.reply(`Failed change Bio Bot:\n${e.message || e}`)
  }
}

handler.command =["setbio", "setstatus", "setstatusbot", "setbiobot"]
handler.owner = true
handler.premium = false
handler.group = false
handler.private = false
handler.admin = false
handler.botadmin = false
handler.noJadiBot = false

export default rubby(handler, { command:[], category: "Owner" })
