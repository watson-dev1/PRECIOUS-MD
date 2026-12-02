import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text, usedPrefix, command, reply }) => {
  if (!text) return reply(`*ᴄᴏɴᴛᴏʜ:* ${usedPrefix}${command} text awal|text selengkapnya`)

  let [left, ...right] = text.split('|')
  if (!right.length) return reply(`❌ use separator symbol *|*\n*ᴄᴏɴᴛᴏʜ:* ${usedPrefix}${command} Halo|this text hidden`)

  const readmore = '\u200e'.repeat(4001)
  reply(`${left.trim()}${readmore}\n${right.join('|').trim()}`)
}

handler.help = ['readmore <text|text>']
handler.tags = ['tools']
handler.command =["readmore", "spoiler", "selengkapnya"]

handler.limit = true;

export default rubby(handler, { command:[], category: "Tools" })
