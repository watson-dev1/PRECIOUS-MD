import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { text, usedPrefix, command, reply }) => {
  if (!text) {
    return reply(`🏛️ *🌸 ᴘᴇɴᴄᴀʀɪᴀɴ ᴋᴏᴅᴇ ᴘᴏs 🌸*\n\n✨ ᴋᴇᴛɪᴋ ɴᴀᴍᴀ ᴋᴏᴛᴀ ᴀᴛᴀᴜ ᴋᴇᴄᴀᴍᴀᴛᴀɴɴʏᴀ ʏᴀ ᴋᴀᴋ~ 🌸 🌸\n\n*ᴄᴏɴᴛᴏʜ:*\n${usedPrefix}${command} Jakarta`)
  }

  reply(global.mess?.wait || '⏳ ᴍᴏʜᴏɴ ᴛᴜɴɢɢᴜ...')

  try {
    const apiUrl = global.API('kyzz', '/api/tools/kodepost', { kota: text.trim() }, 'apikey')
    const res = await fetch(apiUrl)
    const json = await res.json()

    if (!json.status || !json.result || json.result.length === 0) {
      return reply(`❌ Kode pos untuk "*${text}*" tidak ditemukan.`)
    }

    let caption = `📬 *HASIL 🌸 ᴘᴇɴᴄᴀʀɪᴀɴ ᴋᴏᴅᴇ ᴘᴏs 🌸*\n`
    caption += `📍 *Kota/🌐 *ᴡɪʟᴀʏᴀʜ:** ${json.kota || text}\n`
    caption += `🔢 *Total Result:* ${json.result.length}\n\n`

    json.result.slice(0, 20).forEach((item, index) => {
      caption += `*${index + 1}. ${item.desa || '-'}*\n`
      caption += ` ├ 📮 Kode Pos: *${item.kodepos || '-'}*\n`
      caption += ` ├ 🏙️ Kecamatan: ${item.kecamatan || '-'}\n`
      caption += ` ├ 🏢 Kota: ${item.kota || '-'}\n`
      caption += ` └ 🗺️ Provinsi: ${item.provinsi || '-'}\n\n`
    })

    if (json.result.length > 20) {
      caption += `_...dan ${json.result.length - 20} hasil lainnya._`
    }

    return reply(caption.trim())
  } catch (e) {
    console.error('[KODEPOS ERROR]', e)
    return reply(`❌ ᴀᴅᴀ ʏᴀɴɢ ᴇʀʀᴏʀ ɴɪʜ 🥺 saat mencari kode pos:\n${e.message}`)
  }
}

handler.help = ['kodepos <kota>', 'kodepost <kota>']
handler.tags = ['tools']
handler.command = ["kodepos", "kodepost", "carikodepos"]
handler.limit = true
handler.register = true

export default rubby(handler, { command: ["kodepos", "kodepost", "carikodepos"], category: "Tools" })
