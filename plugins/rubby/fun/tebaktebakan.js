import { rubby } from '../../../lib/rubby/compat.js'
const list = [
  { q: 'Gajah apa yang belalainya pendek?', a: 'Gajah pesek 🐘' },
  { q: 'Ayam apa yang berkokok tiap menit?', a: 'Ayam lagi live TikTok 🐔' },
  { q: 'Kenapa pohon di depan rumah harus ditebang?', a: 'Kalo dicabut berat lah! 🌳' },
  { q: 'Kera apa yang bikin heboh?', a: 'Keracunan makanan 🐒' },
  { q: 'Benda apa yang kalau dibalik jadi rusak?', a: 'Kasur (rusak kalo dibalik ngga enak) 🛌' }
]
const handler = async (m) => {
  const item = list[Math.floor(Math.random() * list.length)]
  await m.reply(`╭─── ୨୧ TEBAK-TEBAKAN ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა tebak yuk!\n╰───────────────────────────╯\n\n୨ৎ Pertanyaan: *${item.q}*\n\n୨ৎ Jawaban: ||${item.a}||`)
}
handler.help = ['tebaktebakan']
handler.tags = ['fun']
handler.command = ["tebaktebakan"]

export default rubby(handler, { command: ["tebaktebakan"], category: "Fun" })
