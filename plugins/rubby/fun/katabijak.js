import { rubby } from '../../../lib/rubby/compat.js'
const quotes = [
  'Kegagalan hari ini adalah pondasi kemenangan besar esok hari. Semangat terus! ✨',
  'Jangan bandingkan prosesmu dengan orang lain, bunga mekar di musimnya masing-masing. 🌸',
  'Bahagia itu sederhana: bersyukur atas hal kecil yang kita punya hari ini. ♡',
  'Lelah itu wajar, istirahatlah sejenak tapi jangan pernah menyerah. (˶ᵔ ᵕ ᵔ˶)'
]
const handler = async (m) => {
  const q = quotes[Math.floor(Math.random() * quotes.length)]
  await m.reply(`╭─── ୨୧ KATA BIJAK ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა motivasi hari ini!\n╰─────────────────────────╯\n\n${q}`)
}
handler.help = ['katabijak']
handler.tags = ['fun']
handler.command = ["katabijak", "motivasi"]

export default rubby(handler, { command: ["katabijak", "motivasi"], category: "Fun" })
