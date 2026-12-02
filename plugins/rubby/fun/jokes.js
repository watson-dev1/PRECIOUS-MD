import { rubby } from '../../../lib/rubby/compat.js'
const jokes = [
  'Kenapa superman bajunya ketat?\nKarena kalau longgar namanya super jumbo! 🦸‍♂️',
  'Ikan apa yang matanya banyak?\nIkan teri sekilo! 🐟',
  'Bebek apa yang jalannya muter ke kiri terus?\nBebek dikunci stang! 🦆',
  'Minyak apa yang bikin mabuk?\nMinyaksikan senyum manismu! (˶ᵔ ᵕ ᵔ˶)'
]
const handler = async (m) => {
  const j = jokes[Math.floor(Math.random() * jokes.length)]
  await m.reply(`╭─── ୨୧ JOKES BAPAK-BAPAK ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა ketawa dulu yuk!\n╰──────────────────────────────╯\n\n${j}`)
}
handler.help = ['jokes']
handler.tags = ['fun']
handler.command = ["jokes", "lelucon"]

export default rubby(handler, { command: ["jokes", "lelucon"], category: "Fun" })
