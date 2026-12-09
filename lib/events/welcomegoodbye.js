import axios from 'axios'
import { getGroupMetadata } from '../myfunc.js'
import { formatGroupTemplate, getGroupSettings } from '../groupsettings.js'
import { databaseApi } from '../rubby/database.js'
import { createWelcomeBanner } from '../welcome-banner.js'

const readPanelSettings = async () => {
    try {
        const fs = await import('fs')
        return JSON.parse(fs.readFileSync(new URL('../../database/settings.json', import.meta.url), 'utf8'))
    } catch { return {} }
}

async function getAvatarBuffer(waClient, jid) {
    try {
        const url = await waClient.profilePictureUrl(jid, 'image')
        const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 12000, maxContentLength: 8 * 1024 * 1024 })
        const buffer = Buffer.from(response.data)
        return buffer.length <= 8 * 1024 * 1024 ? buffer : null
    } catch { return null }
}

let handler = async (waClient, { id, participants, action }) => {
    if (!id || !['add', 'remove'].includes(action) || !participants?.length) return

    const settings = getGroupSettings(id)
    const legacySettings = databaseApi.getGroup(id)
    const panelSettings = await readPanelSettings()
    const enabled = action === 'add'
        ? (settings.welcome || legacySettings.welcome || panelSettings.welcomeEnabled === true)
        : (settings.goodbye || legacySettings.goodbye || panelSettings.goodbyeEnabled === true)
    if (!enabled) return

    const metadata = await getGroupMetadata(waClient, id, true).catch(() => null)
    const groupName = metadata?.subject || 'WhatsApp group'
    const groupDescription = String(metadata?.desc || metadata?.description || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 220)
    const template = action === 'add'
        ? (panelSettings.welcomeEnabled ? panelSettings.welcomeMessage : (settings.welcomeText || legacySettings.welcomeText || settings.welcomeMessage))
        : (panelSettings.goodbyeEnabled ? panelSettings.goodbyeMessage : (settings.goodbyeText || legacySettings.goodbyeText || settings.goodbyeMessage))

    for (const participant of participants) {
        const rawJid = typeof participant === 'string'
            ? participant
            : participant?.phoneNumber || participant?.id || participant?.lid
        if (!rawJid) continue

        let jid
        try { jid = waClient.decodeJid(rawJid) } catch { jid = rawJid }
        if (!jid || !jid.includes('@')) continue
        const digits = String(jid).split('@')[0].split(':')[0].replace(/\D/g, '')
        const member = metadata?.participants?.find(item => {
            const memberJid = item?.id || item?.phoneNumber || item?.lid
            if (!memberJid) return false
            try { return waClient.decodeJid(memberJid) === jid } catch { return memberJid === jid }
        })
        const name = String(member?.name || member?.notify || member?.verifiedName || participant?.name || digits || 'New member').slice(0, 80)
        const count = metadata?.participants?.length || 0
        const text = formatGroupTemplate(template || (action === 'add' ? 'Welcome {user} to *{group}*!\n\nMembers: *{count}*' : 'Goodbye {user} from *{group}*.'), {
            jid,
            group: groupName,
            count,
            name,
            number: digits,
            description: groupDescription,
            bio: groupDescription
        })

        if (action === 'add') {
            try {
                const avatar = await getAvatarBuffer(waClient, jid)
                const image = await createWelcomeBanner({
                    avatar,
                    name,
                    number: digits,
                    groupName,
                    description: groupDescription,
                    memberCount: count,
                    botName: global.botName || 'PRECIOUS-MD'
                })
                await waClient.sendMessage(id, { image, caption: text, mentions: [jid] })
            } catch (error) {
                console.error('[WELCOME] Banner failed; sending text fallback:', error?.message || error)
                await waClient.sendMessage(id, { text, mentions: [jid] }).catch(() => {})
            }
        } else {
            await waClient.sendMessage(id, { text, mentions: [jid] }).catch(() => {})
        }
    }
}

handler.on = 'group-participants.update'

export default handler
