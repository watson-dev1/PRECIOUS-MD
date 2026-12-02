import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა ask apa that can? Example: *.bisakah I jadian sama dia?*')
  const answers = ['can banget please! (˶ᵔ ᵕ ᵔ˶)', 'Kayaknya can dicoba ♡', 'Peluangnya 50:50 here~', 'Agak mustahil sih ><', 'Jelas cannot haha', 'can asal usaha keras! ✨']
  const res = answers[Math.floor(Math.random() * answers.length)]
  await m.reply(`╭─── ୨୧ BISAKAH ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა ask Rubby!\n╰─────────────────────╯\n\n୨ৎ Question: ${text}\n୨ৎ Answer: *${res}*`)
}
handler.help = ['bisakah <question>']
handler.tags = ['fun']
handler.command =["bisakah"]

export default rubby(handler, { command:[], category: "Fun" })
