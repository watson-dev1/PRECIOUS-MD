import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა ask kapankah apa sweetie? Example: *.kapankah I kaya?*')
  const num = Math.floor(Math.random() * 50) + 1
  const units = ['second lagi', 'minute lagi', 'hour lagi', 'day lagi', 'minggu lagi', 'bulan lagi', 'tahun lagi', 'abad lagi']
  const unit = units[Math.floor(Math.random() * units.length)]
  await m.reply(`╭─── ୨୧ KAPANKAH ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა ask Rubby!\n╰─────────────────────╯\n\n୨ৎ Question: ${text}\n୨ৎ Answer: *${num} ${unit}*`)
}
handler.help = ['kapankah <question>']
handler.tags = ['fun']
handler.command =["kapankah"]

export default rubby(handler, { command:[], category: "Fun" })
