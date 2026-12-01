import fs from 'fs'
import path from 'path'

const OWNER_DB_PATH = path.join(process.cwd(), 'database', 'owner.json')

function readOwners() {
    try {
        return JSON.parse(fs.readFileSync(OWNER_DB_PATH, 'utf-8'))
    } catch {
        return []
    }
}

let handler = async (m, { waClient }) => {
    const owners = readOwners()
    const botNumber = waClient.decodeJid(waClient.user.id).split('@')[0]
    const developers = [...new Set((global.developerNumbers || []).map(value => String(value).replace(/\D/g, '')).filter(Boolean))]
    const temporary = owners.filter(value => !developers.includes(String(value).replace(/\D/g, '')))
    let text = `*PRECIOUS-MD Owner Tiers*\n\n`
    text += `👑 Permanent developers\n${developers.map(number => `➤ ${number}`).join('\n') || '➤ Not configured'}\n\n`
    text += `🤝 Temporary owners\n${temporary.map(number => `➤ ${number}`).join('\n') || '➤ None'}\n\n`
    text += `🤖 Bot account: ${botNumber}\n*Temporary owners:* ${temporary.length}`

    await m.reply(text)
}

handler.command = ['listowner', 'owners']
handler.owner = true

export default handler
