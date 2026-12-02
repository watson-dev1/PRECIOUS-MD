import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m) => {
  const dice = ['⚀ (1)', '⚁ (2)', '⚂ (3)', '⚃ (4)', '⚄ (5)', '⚅ (6)']
  const roll = dice[Math.floor(Math.random() * dice.length)]
  await m.reply(`╭─── ୨୧ KOCOK DADU ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა roll dice!\n╰────────────────────────╯\n\n୨ৎ Hasil Lemparan: *${roll}*`)
}
handler.help = ['dadu']
handler.tags = ['fun']
handler.command = ["dadu"]

export default rubby(handler, { command: ["dadu"], category: "Fun" })
