import { resolveLidToPn } from '../lib/rubby/utils.js'

const digits = value => String(value || '').replace(/\D/g, '').slice(0, 15)
const handler = async (m, { waClient, text }) => {
    const owner = digits(global.ownerNumber)
    if (!owner) return m.reply('Feedback is unavailable because the bot owner number is not configured.')
    const message = String(text || m.quoted?.text || '').trim().slice(0, 1500)
    if (!message) return m.reply(`Send a note with ${global.prefix || '.'}feedback <message>. It will be delivered to the bot owner.`)
    const sender = await resolveLidToPn(m.sender, waClient)
    const replyTarget = String(sender || m.sender || '').replace(/[\r\n]/g, '').slice(0, 100)
    const name = String(m.pushName || 'WhatsApp user').replace(/[\r\n]/g, ' ').slice(0, 80)
    await waClient.sendMessage(`${owner}@s.whatsapp.net`, { text: `*PRECIOUS-MD feedback*\nFrom: ${name}\nReply target: ${replyTarget}\n\n${message}` })
    return m.reply('Your feedback was sent to the bot owner.')
}
handler.command = ['feedback', 'suggest']
handler.category = 'DM'
handler.private = true
handler.cooldown = 60
handler.description = 'Send a message to the configured bot owner.'
handler.usage = 'feedback <message>'
export default handler
