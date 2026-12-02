import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { sock, conn, usedPrefix, command }) => {
  const client = conn || sock
  const quoted = m.quoted || m
  const mime = quoted.mimetype || m.mimetype || ''

  if (!mime || (!/image/i.test(mime) && !/video/i.test(mime) && !/audio/i.test(mime))) {
    return m.reply(`Send or reply to (reply) media with the command:\n${usedPrefix}${command}`)
  }

  let buffer
  try {
    buffer = typeof quoted.download === 'function' ? await quoted.download() : await m.download()
  } catch (e) {
    return m.reply(`Failed to download media: ${e.message || e}`)
  }

  if (!buffer || !Buffer.isBuffer(buffer)) {
    return m.reply('Buffer media invalid.')
  }

  const caption = quoted.caption || quoted.text || m.text || ''

  try {
    if (/video/i.test(mime)) {
      return await client.sendMessage(
        m.chat,
        {
          video: buffer,
          caption: caption || undefined,
          mimetype: mime,
          viewOnce: true
        },
        { quoted: m.raw }
      )
    }

    if (/audio/i.test(mime)) {
      return await client.sendMessage(
        m.chat,
        {
          audio: buffer,
          mimetype: mime,
          viewOnce: true
        },
        { quoted: m.raw }
      )
    }

    return await client.sendMessage(
      m.chat,
      {
        image: buffer,
        caption: caption || undefined,
        mimetype: mime || 'image/jpeg',
        viewOnce: true
      },
      { quoted: m.raw }
    )
  } catch (e) {
    return m.reply(`Failed send media View Once: ${e.message || e}`)
  }
}

handler.command =["svo", "sendviewonce", "sendvo"]
handler.owner = false
handler.premium = false
handler.group = false
handler.private = false
handler.admin = false
handler.botadmin = false
handler.noJadiBot = false

export default rubby(handler, { command:[], category: "Tools" })
