// status / sw: reply to a WhatsApp status to download it into this chat.
let handler = async (m, { waClient }) => {
    const q = m.quoted
    if (!q || (q.chat || q.key?.remoteJid) !== 'status@broadcast') return m.reply('*Please reply to a WhatsApp status to download its content*')
    try {
        const media = await q.download()
        const type = q.mtype || ''
        const caption = q.text || q.caption || ''
        if (/video/.test(type)) return await waClient.sendMessage(m.chat, { video: media, caption }, { quoted: m })
        if (/audio/.test(type)) return await waClient.sendMessage(m.chat, { audio: media, mimetype: 'audio/mp4' }, { quoted: m })
        return await waClient.sendMessage(m.chat, { image: media, caption }, { quoted: m })
    } catch (error) {
        console.error(error)
        return m.reply(q.text || 'Could not download that status.')
    }
}
handler.command = ['status', 'sw']
handler.help = ['status (reply to a status)']
export default handler
