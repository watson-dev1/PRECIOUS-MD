import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Tanya apa yang bisa? Contoh: *.bisakah aku jadian sama dia?*')
  const answers = ['Bisa banget dong! (˶ᵔ ᵕ ᵔ˶)', 'Kayaknya bisa dicoba ♡', 'Peluangnya 50:50 nih~', 'Agak mustahil sih ><', 'Jelas tidak bisa haha', 'Bisa asal usaha keras! ✨']
  const res = answers[Math.floor(Math.random() * answers.length)]
  await m.reply(`╭─── ୨୧ BISAKAH ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა tanya rubby!\n╰─────────────────────╯\n\n୨ৎ Pertanyaan: ${text}\n୨ৎ Jawaban: *${res}*`)
}
handler.help = ['bisakah <pertanyaan>']
handler.tags = ['fun']
handler.command = ["bisakah"]

export default rubby(handler, { command: ["bisakah"], category: "Fun" })
