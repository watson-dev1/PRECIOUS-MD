import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Mau tanya apakah apa manis? Contoh: *.apakah aku ganteng?*')
  const answers = ['Iya banget! ♡', 'Kayaknya iya deh (˶ᵔ ᵕ ᵔ˶)', 'Bisa jadi iya bisa jadi ngga~', 'Mungkin ngga sih..', 'Pasti ngga dong! ><', 'Coba tanya lagi nanti yaa ♡']
  const res = answers[Math.floor(Math.random() * answers.length)]
  await m.reply(`╭─── ୨୧ APAKAH ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა tanya rubby!\n╰─────────────────────╯\n\n୨ৎ Pertanyaan: ${text}\n୨ৎ Jawaban: *${res}*`)
}
handler.help = ['apakah <pertanyaan>']
handler.tags = ['fun']
handler.command = ["apakah"]

export default rubby(handler, { command: ["apakah"], category: "Fun" })
