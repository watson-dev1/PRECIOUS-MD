import fs from 'fs'
import path from 'path'
import { getGroupMetadata } from '../../lib/myfunc.js'

const OWNER_DB_PATH = path.join(process.cwd(), 'database', 'owner.json')

function readOwners() {
    try {
        return JSON.parse(fs.readFileSync(OWNER_DB_PATH, 'utf-8'))
    } catch {
        return []
    }
}
function writeOwners(owners) {
    fs.writeFileSync(OWNER_DB_PATH, JSON.stringify(owners, null, 2))
}
async function extractOwner(m, waClient, args) {
    const originalJid = m.mentionedJid?.[0] || m.quoted?.sender
    if (!originalJid) {
        const value = String(args.find(arg => !arg.startsWith('@')) || '').trim()
        if (value.endsWith('@lid')) return { id: value }
        const digits = value?.replace(/[^0-9]/g, '')
        return digits ? { id: digits } : null
    }

    let jid = originalJid
    if (jid.endsWith('@lid') && m.isGroup) {
        const metadata = await getGroupMetadata(waClient, m.chat, true)
        const participant = metadata?.participants?.find(p => p.id === jid || p.lid === jid)
        jid = participant?.phoneNumber || jid
    }
    if (jid.endsWith('@lid')) jid = await waClient.resolveLidToJid(jid)
    if (!jid) return null
    if (jid.endsWith('@lid')) return { id: originalJid }

    return {
        id: jid.split('@')[0].replace(/\D/g, '')
    }
}

let handler = async (m, { waClient, args }) => {
    const target = await extractOwner(m, waClient, args)
    if (!target?.id) {
        return await m.reply(`Provide a number or LID, mention a user, or reply to their message.\nUsage: ${global.prefix || ''}addowner 263xxxxxxxxxx`)
    }
    const { id } = target
    const number = String(id).replace(/\D/g, '')
    if ((global.developerNumbers || []).some(value => String(value).replace(/\D/g, '') === number)) {
        return await m.reply(`${number} is already a permanent PRECIOUS-MD developer owner.`)
    }
    const botNumber = waClient.decodeJid(waClient.user.id).split('@')[0]
    if (id === botNumber) {
        return await m.reply('That number is already the primary owner.')
    }
    const owners = readOwners()
    if (owners.includes(id)) {
        return await m.reply(`${id} is already an owner.`)
    }
    writeOwners([...new Set([...owners, id])])

    await m.reply(`Added ${id} as an owner.`)
}

handler.command = ['addowner']
handler.owner = true
handler.developer = true
export default handler
