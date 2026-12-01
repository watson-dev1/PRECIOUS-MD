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
    let jid = m.mentionedJid?.[0] || m.quoted?.sender
    if (!jid) {
        const value = String(args.find(arg => !arg.startsWith('@')) || '').trim()
        if (value.endsWith('@lid')) return value
        return value.replace(/[^0-9]/g, '') || null
    }
    if (jid.endsWith('@lid') && m.isGroup) {
        const metadata = await getGroupMetadata(waClient, m.chat, true)
        const participant = metadata?.participants?.find(p => p.id === jid || p.lid === jid)
        jid = participant?.phoneNumber || jid
    }
    if (jid.endsWith('@lid')) jid = await waClient.resolveLidToJid(jid)
    return jid?.endsWith('@lid') ? (m.mentionedJid?.[0] || m.quoted?.sender) : jid?.split('@')[0].replace(/\D/g, '')
}

let handler = async (m, { waClient, args }) => {
    const ownerId = await extractOwner(m, waClient, args)
    if (!ownerId) {
        return await m.reply(`Provide a number or LID, mention a user, or reply to their message.\nUsage: ${global.prefix || ''}delowner 263xxxxxxxxxx`)
    }
    const targetNumber = String(ownerId).replace(/\D/g, '')
    if ((global.developerNumbers || []).some(value => String(value).replace(/\D/g, '') === targetNumber)) {
        return await m.reply(`${targetNumber} is a permanent PRECIOUS-MD developer owner and cannot be removed.`)
    }
    const botNumber = waClient.decodeJid(waClient.user.id).split('@')[0]
    if (ownerId === botNumber) {
        return await m.reply('The primary owner (this bot\'s own number) can\'t be removed this way.')
    }
    const owners = readOwners()
    if (!owners.includes(ownerId)) {
        return await m.reply(`${ownerId} is not in the owner list.`)
    }
    writeOwners(owners.filter(id => id !== ownerId))

    await m.reply(`Removed ${ownerId} from owners.`)
}

handler.command = ['delowner', 'removeowner']
handler.owner = true
handler.developer = true

export default handler
