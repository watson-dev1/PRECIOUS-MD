import QRCode from 'qrcode'
import { rubby } from '../lib/rubby/compat.js'

const handler = async (m, { sock, conn, text, usedPrefix, command, reply }) => {
  const client = sock || conn || global.mainSock
  const input = (text || m.quoted?.text || m.quoted?.caption || '').trim()
  if (!input) return reply(`📱 *QR code generator*\nUse: ${usedPrefix + command} <text or link>`)
  if (input.length > 2500) return reply('The QR code input is too long. Keep it under 2,500 characters.')
  try {
    const image = await QRCode.toBuffer(input, { type: 'png', width: 640, margin: 2, errorCorrectionLevel: 'M' })
    return client.sendMessage(m.chat, { image, caption: `QR code\n${input.slice(0, 700)}` }, { quoted: m })
  } catch (error) {
    console.error('[QRCODE]', error?.message || error)
    return reply(`Could not create the QR code: ${error?.message || 'unknown error'}`)
  }
}
handler.help = ['qrcode <text>', 'qr <text>']
handler.tags = ['tools']
handler.command = ['qrcode', 'qr']
handler.limit = true
handler.register = true
export default rubby(handler, { command: [], category: 'Tools' })
