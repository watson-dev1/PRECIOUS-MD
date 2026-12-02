import { rubby } from '../lib/rubby/compat.js'
const pantuns = [
  'Masak aer biar mateng,\nKamu sweetie I handsome! (˶ᵔ ᵕ ᵔ˶)',
  'Beli paku in market new,\nCintaku padamu selalu number one! ♡',
  'Jalan-jalan to Cikini,\nSinggah sebentar beli celana.\nSenyum manismu seindah pelangi,\nBikin hatiku terpesona.',
  'Buah manggis buah pepaya,\nJangan menangis I kan setia! ✨'
]
const handler = async (m) => {
  const p = pantuns[Math.floor(Math.random() * pantuns.length)]
  await m.reply(`╭─── ୨୧ PANTUN CUTE ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა pantun sweetie!\n╰─────────────────────────╯\n\n${p}`)
}
handler.help = ['pantun']
handler.tags = ['fun']
handler.command =["pantun"]

export default rubby(handler, { command:[], category: "Fun" })
