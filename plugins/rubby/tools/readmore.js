import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { text, usedPrefix, command, reply }) => {
  if (!text) return reply(`*ᴄᴏɴᴛᴏʜ:* ${usedPrefix}${command} teks awal|teks selengkapnya`)

  let [left, ...right] = text.split('|')
  if (!right.length) return reply(`❌ Gunakan pemisah tanda *|*\n*ᴄᴏɴᴛᴏʜ:* ${usedPrefix}${command} Halo|Ini teks sembunyi`)

  const readmore = '\u200e'.repeat(4001)
  reply(`${left.trim()}${readmore}\n${right.join('|').trim()}`)
}

handler.help = ['readmore <teks|teks>']
handler.tags = ['tools']
handler.command = ["readmore", "spoiler", "selengkapnya"]

handler.limit = true;

export default rubby(handler, { command: ["readmore", "spoiler", "selengkapnya"], category: "Tools" })
