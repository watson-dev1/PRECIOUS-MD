import { rubby } from '../lib/rubby/compat.js'
const gombals = [
  'Kamu punya peta nggak? Soalnya I tersesat in in matamu that indah itu. ♡',
  'Kamu itu mirip kopi deh, bikin melek and candu keep going setiap day! (˶ᵔ ᵕ ᵔ˶)',
  'Rumah apa that paling bikin bahagia? Rumah tangga kita berdua later! ✨',
  'Do not sering senyum please, poor gula in dapur minder view manisnya you~'
]
const handler = async (m) => {
  const g = gombals[Math.floor(Math.random() * gombals.length)]
  await m.reply(`╭─── ୨୧ GOMBALAN sweet ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა buat you!\n╰────────────────────────────╯\n\n${g}`)
}
handler.help = ['gombalan']
handler.tags = ['fun']
handler.command =["gombalan", "gombal"]

export default rubby(handler, { command:[], category: "Fun" })
