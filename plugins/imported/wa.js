let handler = async (m, { text }) => {
    const number = String(text || m.quoted?.sender || m.mentionedJid?.[0] || '').replace(/\D/g, '')
    if (!number) return m.reply('Please provide a number, quote a user, or mention a user.')
    await m.reply(`*WhatsApp Link:*\nhttps://wa.me/${number}`)
    return m.react('✅')
}
handler.command = ['wa']
handler.help = ['wa <number>']
export default handler
