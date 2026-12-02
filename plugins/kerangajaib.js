import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) return m.reply('🐚 Ask the magic conch! What would you like to ask?? Example: *.kerangajaib bolehkah I eat now?*')
  const answers = ['maybe some day later.', 'Maybe not.', 'No.', 'Yes.', 'Try asking again.', 'Go ahead and eat.']
  const res = answers[Math.floor(Math.random() * answers.length)]
  await m.reply(`╭─── ୨୧ conch magic ୨୧ ───╮\n│ 🐚 Ask the Magic Conch!\n╰──────────────────────────╯\n\n୨ৎ Question: ${text}\n୨ৎ Answer: *${res}*`)
}
handler.help = ['kerangajaib <question>']
handler.tags = ['fun']
handler.command =["kerangajaib"]

export default rubby(handler, { command:[], category: "Fun" })
