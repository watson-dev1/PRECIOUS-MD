import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text }) => {
  if (!text) {
    return m.reply(
      `🧮 *KALKULATOR PINTAR RUBBY* 🎀\n\n` +
      `Usage example:\n` +
      `• *.calc 50 * 20*\n` +
      `• *.calc 1000 / 4 + 150*\n` +
      `• *.kalkulator (25 + 75) * 5*`
    )
  }

  const clean = text.replace(/[^0-9+\-*/().\s]/g, '')
  if (!clean.trim()) return m.reply('❌ format perhitungan matematika invalid!')

  try {
    const result = Function(`'use strict'; return (${clean})`)()
    await m.reply(
      `╭─── ୨୧ KALKULATOR ୨୧ ───╮\n` +
      `│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა result hitung!\n` +
      `╰─────────────────────────╯\n\n` +
      `୨ৎ Soal  : *${clean.trim()}*\n` +
      `୨ৎ result : *${result.toLocaleString('id-ID')}* ✨`
    )
  } catch {
    await m.reply('❌ Failed menghitung ekspresi matematika tersebut!')
  }
}

handler.help = ['calc <ekspresi>', 'kalkulator <ekspresi>']
handler.tags = ['tools']
handler.command =["kalkulator"]

export default rubby(handler, { command:[], category: "Tools" })
