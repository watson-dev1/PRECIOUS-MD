import { openStore } from '../lib/featurestore.js'

const store = () => openStore('afk', { users: {} })
const cleanReason = value => String(value || '').replace(/[\r\n\t]+/g, ' ').replace(/[*_`~]/g, '').trim().slice(0, 160)

const handler = async (m, { command, text }) => {
    const users = store().data.users
    const key = String(m.sender || '')
    if (!key) return m.reply('I could not identify your WhatsApp account.')

    if (command === 'back' || command === 'unafk') {
        if (!users[key]) return m.reply('You are not marked AFK.')
        delete users[key]
        store().save()
        return m.reply('Welcome back. Your AFK status is cleared.')
    }

    const reason = cleanReason(text)
    users[key] = { since: Date.now(), reason }
    store().save()
    return m.reply(`AFK status set${reason ? `: ${reason}` : ''}. I will notify group members who mention you.`)
}

handler.command = ['afk', 'back', 'unafk']
handler.category = 'Group'
handler.description = 'Set or clear your cross-chat AFK status.'
handler.usage = 'afk [reason] | back'
export default handler
