import { rubby } from '../lib/rubby/compat.js'
const list = [
  { q: 'Gajah apa that belalainya short?', a: 'Gajah pesek 🐘' },
  { q: 'Ayam apa that berkokok tiap minute?', a: 'Ayam lagi live TikTok 🐔' },
  { q: 'Kenapa pohon in depan rumah must ditebang?', a: 'Kalo dicabut berat lah! 🌳' },
  { q: 'Kera apa that bikin heboh?', a: 'Keracunan makanan 🐒' },
  { q: 'Benda apa that kalau dibalik jadi rusak?', a: 'Kasur (rusak kalo dibalik ngga enak) 🛌' }
]
const handler = async (m) => {
  const item = list[Math.floor(Math.random() * list.length)]
  await m.reply(`╭─── ୨୧ TEBAK-TEBAKAN ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა tebak yuk!\n╰───────────────────────────╯\n\n୨ৎ Question: *${item.q}*\n\n୨ৎ Answer: ||${item.a}||`)
}
handler.help = ['tebaktebakan']
handler.tags = ['fun']
handler.command =["tebaktebakan"]

export default rubby(handler, { command:[], category: "Fun" })
