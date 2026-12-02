import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { sock, usedPrefix, command }) => {
  await m.reply(`PRECIOUS-MD active! [${usedPrefix}${command}]`)
}

handler.command =["tes"]
handler.owner = false
handler.premium = false
handler.group = false
handler.private = false
handler.admin = false
handler.botadmin = false
handler.noJadiBot = false

export default rubby(handler, { command:[], category: "Tools" })
