import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა What would you like to ask??')
  const answers = ['Just go with the flow~', 'You should get some sleep ( ˘͈ ᵕ ˘͈ )', 'Keep going and do not give up!', 'Try talking it through calmly ♡', 'be patient, all there is waktunya ✨']
  const res = answers[Math.floor(Math.random() * answers.length)]
  await m.reply(`╭─── ୨୧ WHAT SHOULD I DO ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა ask Rubby!\n╰─────────────────────────╯\n\n୨ৎ Question: ${text}\n୨ৎ Suggestion: *${res}*`)
}
handler.help = ['bagaimanakah <question>']
handler.tags = ['fun']
handler.command =["bagaimanakah"]

export default rubby(handler, { command:[], category: "Fun" })
