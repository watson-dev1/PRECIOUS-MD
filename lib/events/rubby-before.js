import { smsg } from '../myfunc.js'
import { getBeforeHandlers } from '../rubby/compat.js'
import databaseApi from '../rubby/database.js'

// Runs the passive `before` hooks (anti-sticker, anti-viewonce, anti-nsfw, ...) of the converted Rubby plugins.
let handler = async (waClient, { messages, type }) => {
    if (type !== 'notify') return
    const hooks = getBeforeHandlers()
    if (!hooks.length) return

    for (const raw of messages || []) {
        try {
            if (!raw?.message || raw.key?.fromMe) continue
            if (!raw.key?.remoteJid?.endsWith('@g.us')) continue
            const m = await smsg(waClient, raw)
            if (!m?.isGroup) continue
            m.raw ||= m
            const ctx = {
                sock: waClient, conn: waClient, text: m.text || '',
                isAdmin: m.isAdmin, isBotAdmin: m.isBotAdmin, isOwner: m.isOwner,
                getGroup: databaseApi.getGroup
            }
            for (const hook of hooks) {
                try { await hook(m, ctx) } catch (error) { console.error('[RUBBY BEFORE]', error?.message || error) }
            }
        } catch (error) { console.error('[RUBBY BEFORE] message error:', error?.message || error) }
    }
}

handler.on = 'messages.upsert'
export default handler
