import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m) => {
  const list = global.owner.map((num, i) => `${i + 1}. @${num}`).join('\n')
  const mentions = global.owner.map(num => `${num}@s.whatsapp.net`)
  await m.reply(`👑 *DAFTAR OWNER RESMI RUBBY*\n\n${list}\n\nTotal: ${global.owner.length} Owner`, null, { mentions })
}
handler.help = ['listowner']
handler.tags = ['owner']
handler.command = ["ownerlist"]
handler.owner = true

export default rubby(handler, { command: ["ownerlist"], category: "Owner" })
