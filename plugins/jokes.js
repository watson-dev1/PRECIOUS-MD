import { rubby } from '../lib/rubby/compat.js'
const jokes = [
  'Kenapa superman bajunya ketat?\nKarena kalau longgar namanya super jumbo! 🦸‍♂️',
  'Ikan apa that matanya many?\nIkan teri sekilo! 🐟',
  'Bebek apa that jalannya muter to kiri keep going?\nBebek dikunci stang! 🦆',
  'Minyak apa that bikin mabuk?\nMinyaksikan senyum manismu! (˶ᵔ ᵕ ᵔ˶)'
]
const handler = async (m) => {
  const j = jokes[Math.floor(Math.random() * jokes.length)]
  await m.reply(`╭─── ୨୧ JOKES BAPAK-BAPAK ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა ketawa first yuk!\n╰──────────────────────────────╯\n\n${j}`)
}
handler.help = ['jokes']
handler.tags = ['fun']
handler.command =["jokes", "lelucon"]

export default rubby(handler, { command:[], category: "Fun" })
