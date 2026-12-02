import { rubby } from '../lib/rubby/compat.js'
const quotes = [
  'Kegagalan today adalah pondasi kemenangan large esok day. Semangat keep going! ✨',
  'Do not bandingkan prosesmu with person other, bunga mekar in musimnya masing-masing. 🌸',
  'Bahagia itu sederhana: bersyukur atas hal small that kita punya today. ♡',
  'Lelah itu wajar, istirahatlah sejenak tapi do not ever menyerah. (˶ᵔ ᵕ ᵔ˶)'
]
const handler = async (m) => {
  const q = quotes[Math.floor(Math.random() * quotes.length)]
  await m.reply(`╭─── ୨୧ KATA BIJAK ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა motivasi today!\n╰─────────────────────────╯\n\n${q}`)
}
handler.help = ['katabijak']
handler.tags = ['fun']
handler.command =["katabijak", "motivasi"]

export default rubby(handler, { command:[], category: "Fun" })
