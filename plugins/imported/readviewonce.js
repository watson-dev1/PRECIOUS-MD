// Reveal a replied view-once message. readviewonce/read/readvo -> in this chat; readviewonce2/read2/v/readvo2 -> bot's own DM.
async function reveal(waClient, m, destination) {
    const q = m.quoted
    if (!q) return m.reply('✳️ Reply to a view-once message to get it outside.')
    const media = await q.download?.()
    if (!media) return m.reply('✳️ Failed to download media!')
    const type = q.mtype || q.mediaType || ''
    const caption = q.text || q.caption || ''
    if (/image/.test(type)) return waClient.sendMessage(destination, { image: media, caption }, { quoted: m })
    if (/video/.test(type)) return waClient.sendMessage(destination, { video: media, caption }, { quoted: m })
    if (/audio/.test(type)) return waClient.sendMessage(destination, { audio: media, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: m })
    return m.reply('✳️ Unsupported format! Only images, videos, or audio are allowed.')
}

let handler = async (m, { waClient, command }) => {
    try {
        const toBot = ['readviewonce2', 'read2', 'v', 'readvo2'].includes(command)
        return await reveal(waClient, m, toBot ? waClient.decodeJid(waClient.user.id) : m.chat)
    } catch (error) { return m.reply(`✳️ ${error?.message || error}`) }
}
handler.command = ['readviewonce', 'read', 'readvo', 'readviewonce2', 'read2', 'v', 'readvo2']
handler.help = ['readviewonce', 'readviewonce2']
export default handler
