import { rubby } from '../lib/rubby/compat.js'
import databaseApi from '../lib/rubby/database.js'
import { getCleanNumber, formatCurrency } from '../lib/rubby/economy.js'

let handler = async (m, { args, usedPrefix, command }) => {
  const senderNumber = getCleanNumber(m.sender)
  const user = databaseApi.getUser(senderNumber)
  if (!user || user.registered !== 1) {
    return m.reply(`🌸 Kamu not yet registered! type *${usedPrefix}list <name>* for bermain roulette.`)
  }

  const bet = parseInt(args[0], 10) || 1000
  if (user.balance < bet) {
    return m.reply(`❌ Uangmu not enough for taruhan *${formatCurrency(bet)}*!`)
  }

  const chamber = Math.floor(Math.random() * 6) + 1
  const bulletPosition = Math.floor(Math.random() * 6) + 1

  if (chamber === bulletPosition) {
    const penalty = bet
    databaseApi.updateUser(senderNumber, {
      balance: Math.max(0, user.balance - penalty),
      health: Math.max(1, (user.health || 100) - 40)
    })

    const text = [
      '╭─── ୨୧ RUSSIAN ROULETTE ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა uji nyali ekstrim!',
      '╰──────────────────────────────╯',
      '',
      '*💥💥 DORRRRRRRRR!! 💥💥*',
      '',
      `Peluru active berada in ruang *${chamber}*!`,
      `Kamu tertembak and kehilangan taruhan *${formatCurrency(penalty)}*!`,
      `Darah RPG berkurang -40 HP. type *${usedPrefix}heal* for memulihkan diri!`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n')

    return await m.reply(text)
  } else {
    const reward = Math.floor(bet * 1.5)
    databaseApi.addBalance(senderNumber, reward - bet)
    databaseApi.addExp(senderNumber, 100)

    const text = [
      '╭─── ୨୧ RUSSIAN ROULETTE ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა uji nyali ekstrim!',
      '╰──────────────────────────────╯',
      '',
      '*... *KLIK* ... (empty!)* 💨',
      '',
      `Pelatuk ditarik on ruang *${chamber}* and empty!`,
      `happy, nyawamu happy and you mendapatkan hadiah *${formatCurrency(reward)}*!`,
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n')

    return await m.reply(text)
  }
}

handler.help = ['roulette <taruhan>']
handler.tags = ['fun']
handler.category = 'fun'
handler.command =["roulette", "tembak", "russianroulette"]

export default rubby(handler, { command:[], category: "Fun" })
