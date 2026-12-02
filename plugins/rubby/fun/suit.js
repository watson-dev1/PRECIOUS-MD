import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  const choices = ['batu', 'gunting', 'kertas']
  if (!text || !choices.includes(text.toLowerCase().trim())) {
    return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Pilih pilihanmu manis: *batu*, *gunting*, atau *kertas*!\nContoh: *.suit batu*')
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
  else result = 'Rubby Menang! Jangan nangis yaa ><'

  await m.reply(`╭─── ୨୧ SUIT PVP ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა suit game!\n╰──────────────────────╯\n\n୨ৎ Pilihan Kamu : *${userChoice}*\n୨ৎ Pilihan Rubby: *${botChoice}*\n\n୨ৎ Hasil: *${result}*`)
}
handler.help = ['suit <batu/gunting/kertas>']
handler.tags = ['fun']
handler.command = ["suit"]

export default rubby(handler, { command: ["suit"], category: "Fun" })
