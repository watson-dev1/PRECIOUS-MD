import { rubby } from '../lib/rubby/compat.js'
const facts = [
  'Madu murni adalah one-satunya makanan that not ever basi, bahkan setelah ribuan tahun! 🍯',
  'Jantung paus biru berukuran sebesar mobil small and detaknya terdengar hingga radius 3 kilometer. 🐋',
  'Kucing menghabiskan sekitar 70% from hidupnya for sleep. ( ˘͈ ᵕ ˘͈ ) 🐱',
  'Semut not ever sleep and not has paru-paru. 🐜',
  'Sidik jari koala sangat mirip with sidik jari manusia hingga sulit dibedakan in bawah mikroskop. 🐨',
  'Air panas will membeku more quickly daripada air dingin (efek Mpemba). ❄️',
  'Gurita has 3 jantung and darah mereka berwarna biru. 🐙',
  'one sendok teh bintang neutron has berat sekitar 6 miliar ton! 🌌',
  'Pisang secara botani tergolong as buah beri, sedangkan stroberi not! 🍌',
  'Kupu-kupu merasakan makanan using kakinya. 🦋'
]

const handler = async (m) => {
  const item = facts[Math.floor(Math.random() * facts.length)]
  await m.reply(
    `╭─── ୨୧ FAKTA UNIK ୨୧ ───╮\n` +
    `│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა tahukah you?\n` +
    `╰─────────────────────────╯\n\n` +
    `୨ৎ *Fakta world:*\n${item}\n\n` +
    `꒰ა ♡ ໒꒱ wawasan new bersama rubby!`
  )
}

handler.help = ['faktaunik', 'fakta']
handler.tags = ['tools']
handler.command =["faktaunik", "fakta"]

export default rubby(handler, { command:[], category: "Tools" })
