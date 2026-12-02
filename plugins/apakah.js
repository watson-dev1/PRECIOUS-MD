import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Would you like to ask apakah apa sweetie? Example: *.apakah I handsome?*')
  const answers = ['yes banget! ♡', 'Kayaknya yes deh (˶ᵔ ᵕ ᵔ˶)', 'can jadi yes can jadi ngga~', 'maybe ngga sih..', 'Pasti ngga please! ><', 'Try asking again later yaa ♡']
  const res = answers[Math.floor(Math.random() * answers.length)]
  await m.reply(`╭─── ୨୧ APAKAH ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა ask Rubby!\n╰─────────────────────╯\n\n୨ৎ Question: ${text}\n୨ৎ Answer: *${res}*`)
}
handler.help = ['apakah <question>']
handler.tags = ['fun']
handler.command =["apakah"]

export default rubby(handler, { command:[], category: "Fun" })
