import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა What would you like to rate?? Example: *.rate my beauty*')
  const score = Math.floor(Math.random() * 101)
  await m.reply(`╭─── ୨୧ RATE ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა rating bot!\n╰───────────────────╯\n\n୨ৎ Target: ${text}\n୨ৎ Rating: *${score} / 100%* ✨`)
}
handler.help = ['rate <hal>']
handler.tags = ['fun']
handler.command =["rate"]

export default rubby(handler, { command:[], category: "Fun" })
