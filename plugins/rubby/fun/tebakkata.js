import { rubby } from '../../../lib/rubby/compat.js'
const kataList = [
  { clue: 'Hewan berkantung dari Australia', ans: 'KANGGURU' },
  { clue: 'Alat untuk mengetik di komputer', ans: 'KEYBOARD' },
  { clue: 'Planet terdekat dari matahari', ans: 'MERKURIUS' },
  { clue: 'Makanan khas Palembang berbahan ikan', ans: 'PEMPEK' },
  { clue: 'Bunga lambang cinta berwarna merah', ans: 'MAWAR' }
]
const handler = async (m) => {
  const item = kataList[Math.floor(Math.random() * kataList.length)]
  await m.reply(`╭─── ୨୧ TEBAK KATA ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა asah otak!\n╰────────────────────────╯\n\n୨ৎ Petunjuk: *${item.clue}*\n\n୨ৎ Jawaban: ||${item.ans}||`)
}
handler.help = ['tebakkata']
handler.tags = ['fun']
handler.command = ["tebakkata"]

export default rubby(handler, { command: ["tebakkata"], category: "Fun" })
