import { rubby } from '../lib/rubby/compat.js'
import { resolveLidToPn, normalizeNumber } from '../lib/rubby/utils.js'

let handler = async (m, { text, usedPrefix, command }) => {
  let target = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : text)
  if (!target) {
    return m.reply(`Tag or reply person that want you cium!\n\nExample:\n*${usedPrefix + command} @user*`)
  }

  target = resolveLidToPn(target)
  const targetNum = normalizeNumber(target)
  const senderNum = normalizeNumber(m.sender)

  if (targetNum === senderNum) {
    return m.reply('Kamu mencium cermin yourself... Lucu once ૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა')
  }

  const textMsg = [
    '╭─── ୨୧ KECUPAN dear ୨୧ ───╮',
    '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა mwahhh sweet!',
    '╰────────────────────────────╯',
    '',
    `💋 *@${senderNum}* memberikan kecupan hangat and sweetie to pipi *@${targetNum}*! ( ˘ ³˘)♥`,
    '',
    '──────── ୨୧ ────────',
    `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
  ].join('\n')

  return await m.reply(textMsg, {
    mentions: [target, m.sender]
  })
}

handler.help = ['kiss @user']
handler.tags = ['fun']
handler.category = 'fun'
handler.command =["kiss", "cium"]

export default rubby(handler, { command:[], category: "Fun" })
