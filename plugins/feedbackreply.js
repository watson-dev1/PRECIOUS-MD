const digits = value => String(value || '').replace(/\D/g, '').slice(0, 15)
const handler = async (m, { waClient, args, text }) => {
    const number = digits(args[0])
    const message = String(text || '').replace(/^\S+\s*/, '').trim().slice(0, 1500)
    if (number.length < 7 || !message) return m.reply(`Use ${global.prefix || '.'}feedbackreply <phone-number> <message>.`)
    await waClient.sendMessage(`${number}@s.whatsapp.net`, { text: `*PRECIOUS-MD owner reply*\n\n${message}` })
    return m.reply('Your reply was sent.')
}
handler.command = ['feedbackreply']
handler.category = 'Owner'
handler.owner = true
handler.private = true
handler.cooldown = 3
handler.description = 'Reply privately to a feedback sender.'
handler.usage = 'feedbackreply <phone-number> <message>'
export default handler
