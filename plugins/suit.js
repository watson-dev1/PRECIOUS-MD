import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  const choices = ['batu', 'gunting', 'kertas']
  if (!text || !choices.includes(text.toLowerCase().trim())) {
    return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Select pilihanmu sweetie: *batu*, *gunting*, or *kertas*!\nExample: *.suit batu*')
  }
  const userChoice = text.toLowerCase().trim()
  const botChoice = choices[Math.floor(Math.random() * choices.length)]
  let result = ''
  if (userChoice === botChoice) result = 'Seri! Kita sehati ♡'
  else if (
    (userChoice === 'batu' && botChoice === 'gunting') ||
    (userChoice === 'gunting' && botChoice === 'kertas') ||
    (userChoice === 'kertas' && botChoice === 'batu')
  ) result = 'Kamu Menang! Hebat banget (˶ᵔ ᵕ ᵔ˶)'
  else result = 'Rubby Menang! Do not nangis yaa ><'

  await m.reply(`╭─── ୨୧ SUIT PVP ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა suit game!\n╰──────────────────────╯\n\n୨ৎ options Kamu : *${userChoice}*\n୨ৎ options Rubby: *${botChoice}*\n\n୨ৎ results: *${result}*`)
}
handler.help = ['suit <batu/gunting/kertas>']
handler.tags = ['fun']
handler.command =["suit"]

export default rubby(handler, { command:[], category: "Fun" })
