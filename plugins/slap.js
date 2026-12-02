import { rubby } from '../lib/rubby/compat.js'
import { resolveLidToPn, normalizeNumber } from '../lib/rubby/utils.js'

let handler = async (m, { text, usedPrefix, command }) => {
  let target = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : text)
  if (!target) {
    return m.reply(`Tag or reply person that want you slap!\n\nExample:\n*${usedPrefix + command} @user*`)
  }

  target = resolveLidToPn(target)
  const targetNum = normalizeNumber(target)
  const senderNum = normalizeNumber(m.sender)

  if (targetNum === senderNum) {
    return m.reply('Do not slap yourself; be kind to your face!')
  }

  const textMsg = [
    '╭─── ୨୧ TAMPARAN MAUT ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა plakkkkk!',
    '╰───────────────────────────╯',
    '',
    `👋 *PLAKKKKK!* *@${senderNum}* mendaratkan tamparan keras to pipi *@${targetNum}* sampai berputar 360 derajat! 😵💫`,
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ].join('\n')

  return await m.reply(textMsg, {
    mentions: [target, m.sender]
  })
}

handler.help = ['slap @user']
handler.tags = ['fun']
handler.category = 'fun'
handler.command =["slap", "tampar"]

export default rubby(handler, { command:[], category: "Fun" })
