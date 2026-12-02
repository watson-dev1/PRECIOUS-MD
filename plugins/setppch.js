import { rubby } from '../lib/rubby/compat.js'
let handler = async (m, { sock, conn, text, usedPrefix, command }) => {
  const client = conn || sock
  const input = (text || '').trim()

  const quoted = m.quoted || m
  const mime = quoted.mimetype || m.mimetype || ''
  const isImage = /image/i.test(mime)

  if (!isImage) {
    return m.reply(`Send photo with caption or reply (reply) photo with:\n${usedPrefix}${command} <link_saluran_atau_id_saluran>`)
  }

  if (!input) {
    return m.reply(`Please enter link or ID channel!\nExample:\n${usedPrefix}${command} https://whatsapp.com/channel/0029VbDO8tI2phHLTSN2ed0U\natau\n${usedPrefix}${command} 120363xxxxxxxx@newsletter`)
  }

  let channelJid = ''

  if (input.endsWith('@newsletter')) {
    channelJid = input
  } else {
    const match = input.match(/(?:whatsapp\.com\/channel\/)?([0-9A-Za-z]{20,28})/)
    if (!match || !match[1]) {
      return m.reply('Link or ID channel invalid.')
    }
    const inviteCode = match[1]
    try {
      const metadata = await client.newsletterMetadata('invite', inviteCode)
      channelJid = metadata?.id || ''
    } catch (e) {
      return m.reply(`Failed searching channel from link: ${e.message || e}`)
    }
  }

  if (!channelJid) {
    return m.reply('Failed mendapatkan ID channel.')
  }

  let buffer
  try {
    buffer = typeof quoted.download === 'function' ? await quoted.download() : await m.download()
  } catch (e) {
    return m.reply(`Failed download image: ${e.message || e}`)
  }

  if (!buffer || !Buffer.isBuffer(buffer)) {
    return m.reply('Buffer image invalid.')
  }

  try {
    await client.newsletterUpdatePicture(channelJid, buffer)
    return m.reply(`✓ success update Channel Profile Picture:\n\`${channelJid}\``)
  } catch (e) {
    return m.reply(`Failed update Channel Profile Picture:\n${e.message || e}\n\n_Pastikan akun bot adalah admin/owner from channel tersebut._`)
  }
}

handler.command =["setppch", "setppsaluran", "seticonch"]
handler.owner = true
handler.premium = false
handler.group = false
handler.private = false
handler.admin = false
handler.botadmin = false
handler.noJadiBot = false

export default rubby(handler, { command:[], category: "Owner" })
