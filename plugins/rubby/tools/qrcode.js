import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { sock, conn, text, usedPrefix, command, reply }) => {
  const client = sock || conn || global.mainSock
  let input = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '')

  if (!input) {
    return reply(`📱 *🌸 ǫʀᴄᴏᴅᴇ ɢᴇɴᴇʀᴀᴛᴏʀ 🌸*\n\n✨ ᴋɪʀɪᴍ ᴛᴇᴋs ᴀᴛᴀᴜ ʟɪɴᴋ ʏᴀɴɢ ᴍᴀᴜ ᴅɪʙɪᴋɪɴ ǫʀᴄᴏᴅᴇ ʏᴀ ᴋᴀᴋ~ ✨ ✨\n\n*ᴄᴏɴᴛᴏʜ:*\n${usedPrefix}${command} https://api.kyzzz.xyz`)
  }

  reply(global.mess?.wait || '⏳ ᴍᴏʜᴏɴ ᴛᴜɴɢɢᴜ...')

  try {
    const apiUrl = global.API('kyzz', '/api/tools/qrcode', { text: input.trim() }, 'apikey')
    const res = await fetch(apiUrl)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const buffer = Buffer.from(await res.arrayBuffer())

    await client.sendMessage(m.chat, {
      image: buffer,
      caption: `📷 *QR CODE MAKER*\n\n📝 *Teks:* ${input.trim()}`
    }, { quoted: m })
  } catch (e) {
    console.error('[QRCODE ERROR]', e)
    return reply(`❌ ɢᴀɢᴀʟ membuat QR Code:\n${e.message}`)
  }
}

handler.help = ['qrcode <teks>', 'qr <teks>']
handler.tags = ['tools']
handler.command = ["qrcode", "qr"]
handler.limit = true
handler.register = true

export default rubby(handler, { command: ["qrcode", "qr"], category: "Tools" })
