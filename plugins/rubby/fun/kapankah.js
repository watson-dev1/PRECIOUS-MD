import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Tanya kapankah apa manis? Contoh: *.kapankah aku kaya?*')
  const num = Math.floor(Math.random() * 50) + 1
  const units = ['detik lagi', 'menit lagi', 'jam lagi', 'hari lagi', 'minggu lagi', 'bulan lagi', 'tahun lagi', 'abad lagi']
  const unit = units[Math.floor(Math.random() * units.length)]
  await m.reply(`╭─── ୨୧ KAPANKAH ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა tanya rubby!\n╰─────────────────────╯\n\n୨ৎ Pertanyaan: ${text}\n୨ৎ Jawaban: *${num} ${unit}*`)
}
handler.help = ['kapankah <pertanyaan>']
handler.tags = ['fun']
handler.command = ["kapankah"]

export default rubby(handler, { command: ["kapankah"], category: "Fun" })
