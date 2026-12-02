import { rubby } from '../lib/rubby/compat.js'
async function uploadUguu(buffer) {
  try {
    const fd = new FormData()
    fd.append('files[]', new Blob([buffer], { type: 'image/jpeg' }), 'image.jpg')
    const res = await fetch('https://uguu.se/upload', {
      method: 'POST',
      body: fd
    })
    const json = await res.json()
    return json?.files?.[0]?.url || null
  } catch {
    return null
  }
}

let handler = async (m, { conn, sock, usedPrefix, command }) => {
  const client = conn || sock
  const quoted = m.quoted ? m.quoted : m
  const mime = quoted.mimetype || ''

  if (!mime.startsWith('image/')) {
    return m.reply(`Send or reply to (reply) image with caption *${usedPrefix + command}*`)
  }

  await m.reply('currently process image with AI...')

  try {
    const buffer = typeof quoted.download === 'function' ? await quoted.download() : await m.download()
    if (!buffer) return m.reply('Failed download image.')

    const imageUrl = await uploadUguu(buffer)
    if (!imageUrl) return m.reply('Failed upload image.')

    const apiUrl = `https://api-faa.my.id/faa/${command}?url=${encodeURIComponent(imageUrl)}`
    const res = await fetch(apiUrl)

    if (!res.ok) return m.reply(`API error: ${res.status} ${res.statusText}`)

    const resultBuffer = Buffer.from(await res.arrayBuffer())

    await client.sendMessage(
      m.chat,
      {
        image: resultBuffer,
        caption: `Successful change to *${command}* ✨`
      },
      { quoted: m.raw || (typeof sock.getFakeQuoted === 'function' ? sock.getFakeQuoted() : undefined) }
    )
  } catch (err) {
    return m.reply(`An error occurred: ${err.message || err}`)
  }
}

handler.command =["tounderground"]
handler.owner = false
handler.premium = false
handler.group = false
handler.private = false
handler.admin = false
handler.botadmin = false
handler.noJadiBot = false

export default rubby(handler, { command:[], category: "AI Image" })
