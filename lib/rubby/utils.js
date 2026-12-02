import { openStore } from '../featurestore.js'

const store = () => openStore('rubby', { users: {}, groups: {}, chats: {}, disabledPlugins: [] })

export const normalizeNumber = value => String(value || '').split('@')[0].split(':')[0].replace(/\D/g, '')
export const normalizeJid = value => (String(value || '').includes('@') ? String(value).replace(/:\d+@/, '@') : `${normalizeNumber(value)}@s.whatsapp.net`)

// LID -> phone-number JID. Falls back to the input when it cannot be resolved.
export async function resolveLidToPn(value, client = global.mainSock) {
    const jid = String(value || '')
    if (!jid.endsWith('@lid')) return normalizeJid(jid)
    try {
        const pn = await client?.resolveLidToJid?.(jid)
        if (pn) return normalizeJid(pn)
    } catch {}
    return jid
}

export function getPremiumUsers() { return [...(store().data.premiumUsers ||= [])] }
export function savePremiumUsers(list) {
    store().data.premiumUsers = [...new Set((list || []).map(normalizeNumber).filter(Boolean))]
    store().save()
}
export const isPremium = value => getPremiumUsers().includes(normalizeNumber(value))
export const isOwner = value => {
    const num = normalizeNumber(value)
    const owners = [global.ownerNumber, ...(Array.isArray(global.owner) ? global.owner.flat() : [])].map(normalizeNumber)
    return Boolean(num) && owners.includes(num)
}

export function formatRuntime(ms) {
    const s = Math.floor(ms / 1000)
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
    return [d && `${d}d`, h && `${h}h`, m && `${m}m`, `${sec}s`].filter(Boolean).join(' ')
}
