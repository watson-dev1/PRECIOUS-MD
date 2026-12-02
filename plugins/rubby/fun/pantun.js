import { rubby } from '../../../lib/rubby/compat.js'
const pantuns = [
  'Masak aer biar mateng,\nKamu manis aku ganteng! (˶ᵔ ᵕ ᵔ˶)',
  'Beli paku di pasar baru,\nCintaku padamu selalu nomor satu! ♡',
  'Jalan-jalan ke Cikini,\nSinggah sebentar beli celana.\nSenyum manismu seindah pelangi,\nBikin hatiku terpesona.',
  'Buah manggis buah pepaya,\nJangan menangis aku kan setia! ✨'
]
const handler = async (m) => {
  const p = pantuns[Math.floor(Math.random() * pantuns.length)]
  await m.reply(`╭─── ୨୧ PANTUN CUTE ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა pantun manis!\n╰─────────────────────────╯\n\n${p}`)
}
handler.help = ['pantun']
handler.tags = ['fun']
handler.command = ["pantun"]

export default rubby(handler, { command: ["pantun"], category: "Fun" })
