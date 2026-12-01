import { getGroupMetadata } from '../myfunc.js'
import { formatGroupTemplate, getGroupSettings } from '../groupsettings.js'

let handler = async (waClient, { id, participants, action }) => {
    if (!id || !['add', 'remove'].includes(action) || !participants?.length) return

    const settings = getGroupSettings(id)
    let panelSettings = {}
    try { panelSettings = JSON.parse((await import('fs')).readFileSync(new URL('../../database/settings.json', import.meta.url), 'utf8')) } catch {}
    const enabled = action === 'add'
        ? (settings.welcome || panelSettings.welcomeEnabled === true)
        : (settings.goodbye || panelSettings.goodbyeEnabled === true)
    if (!enabled) return

    const metadata = await getGroupMetadata(waClient, id, true)
    const template = action === 'add'
        ? (panelSettings.welcomeEnabled ? panelSettings.welcomeMessage : settings.welcomeMessage)
        : (panelSettings.goodbyeEnabled ? panelSettings.goodbyeMessage : settings.goodbyeMessage)
    let groupPicture = null
    try {
        groupPicture = await waClient.profilePictureUrl(id, 'image')
    } catch {}

    for (const participant of participants) {
        const rawJid = typeof participant === 'string'
            ? participant
            : participant?.phoneNumber || participant?.id || participant?.lid
        if (!rawJid) continue

        const jid = waClient.decodeJid(rawJid)
        const digits = String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '')
        const member = metadata?.participants?.find(item => {
            const memberJid = item?.id || item?.phoneNumber || item?.lid
            try { return memberJid && waClient.decodeJid(memberJid) === jid } catch { return false }
        })
        const name = String(member?.name || member?.notify || member?.verifiedName || digits || 'New member').slice(0, 80)
        let about = ''
        if (action === 'add') {
            try {
                const statuses = await waClient.fetchStatus(jid)
                about = String(statuses?.[0]?.status?.status || '').replace(/[\r\n]+/g, ' ').slice(0, 160)
            } catch {}
        }
        const text = formatGroupTemplate(template, {
            jid,
            group: metadata?.subject,
            count: metadata?.participants?.length,
            name,
            number: digits,
            about
        })
        let picture = null
        try {
            picture = await waClient.profilePictureUrl(jid, 'image')
        } catch {}

        const image = picture || groupPicture
        const content = image
            ? { image: { url: image }, caption: text, mentions: [jid] }
            : { text, mentions: [jid] }
        await waClient.sendMessage(id, content).catch(() => {})
    }
}

handler.on = 'group-participants.update'

export default handler
