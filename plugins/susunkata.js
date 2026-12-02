import { rubby } from '../lib/rubby/compat.js'
import databaseApi from '../lib/rubby/database.js'
import { getCleanNumber } from '../lib/rubby/economy.js'

const WORD_BANK = [
  { word: 'KOMPUTER', clue: 'Alat elektronik pengolah data' },
  { word: 'SEKOLAH', clue: 'Tempat menuntut ilmu' },
  { word: 'MATAHARI', clue: 'Pusat tata surya' },
  { word: 'PANCASILA', clue: 'Dasar country Indonesia' },
  { word: 'INDONESIA', clue: 'country kepulauan terbesar' },
  { word: 'WHATSAPP', clue: 'App perpesanan populer' },
  { word: 'PROGRAMMER', clue: 'Pembuat code software' },
  { word: 'HANDPHONE', clue: 'Gawai telepon genggam' },
  { word: 'PERPUSTAKAAN', clue: 'Gudang buku bacaan' },
  { word: 'BINTANG', clue: 'Benda langit that bercahaya' },
  { word: 'PESAWAT', clue: 'Kendaraan transportasi udara' }
]

global.susunKataSessions = global.susunKataSessions || new Map()

let handler = async (m, { text, usedPrefix, command }) => {
  const chatId = m.chat
  const currentSession = global.susunKataSessions.get(chatId)

  if (text && currentSession) {
    const answer = text.toUpperCase().trim()
    if (answer === currentSession.word) {
      const senderNum = getCleanNumber(m.sender)
      databaseApi.addBalance(senderNum, 2500)
      databaseApi.addExp(senderNum, 100)
      clearTimeout(currentSession.timer)
      global.susunKataSessions.delete(chatId)

      return m.reply(`🎉 *correct!* Answer that tepat adalah *${currentSession.word}*!\nKamu mendapatkan hadiah *Rp 2.500* and *+100 EXP*.`)
    } else {
      return m.reply('❌ Jawabanmu wrong, ayo try susun lagi!')
    }
  }

  if (currentSession) {
    return m.reply(`still there is sesi tebak susun kata that not yet selesai!\nKata acak: *${currentSession.scrambled}*\nPetunjuk: *${currentSession.clue}*`)
  }

  const selected = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)]
  const scrambled = selected.word.split('').sort(() => 0.5 - Math.random()).join('')

  const timer = setTimeout(() => {
    if (global.susunKataSessions.has(chatId)) {
      global.susunKataSessions.delete(chatId)
      m.reply(`⏰ *TIME IS UP!* Kata that correct adalah: *${selected.word}*.`)
    }
  }, 60000)

  global.susunKataSessions.set(chatId, {
    word: selected.word,
    scrambled,
    clue: selected.clue,
    timer
  })

  const textMsg = [
    '╭─── ୨୧ GAME SUSUN KATA ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა asah otak seru!',
    '╰─────────────────────────────╯',
    '',
    `🔤 Susun huruf acak following:`,
    `👉 *${scrambled}*`,
    '',
    `💡 Petunjuk : *${selected.clue}*`,
    `⏳ Time    : 60 second`,
    `🎁 Hadiah   : Rp 2.500 + 100 EXP`,
    '',
    `type directly jawabannya in chat!`,
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ].join('\n')

  return await m.reply(textMsg)
}

handler.help = ['susunkata']
handler.tags = ['fun']
handler.category = 'fun'
handler.command =["susunkata"]

export default rubby(handler, { command:[], category: "Fun" })
