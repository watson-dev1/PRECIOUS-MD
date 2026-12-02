import './globals.js'
import databaseApi from './database.js'
import { isPremium, normalizeNumber } from './utils.js'
import { getGroupMetadata } from '../myfunc.js'

// `before` hooks of converted plugins (PRECIOUS-MD has no per-plugin before hook; see lib/events/rubby-before.js)
const beforeHandlers = new Set()
export const getBeforeHandlers = () => [...beforeHandlers]

function patchReply(m, waClient) {
    if (m.__rubbyReply) return
    const original = m.reply
    // Rubby plugins call m.reply(text, { mentions }); PRECIOUS-MD's m.reply is (text, chatId, options)
    m.reply = (text, chatOrOptions, options) =>
        chatOrOptions && typeof chatOrOptions === 'object'
            ? waClient.reply(m.chat, text, m, chatOrOptions)
            : original(text, chatOrOptions, options)
    m.__rubbyReply = true
}

export function rubby(handler, meta = {}) {
    if (typeof handler.before === 'function') beforeHandlers.add(handler.before)

    const wrapped = async (m, ctx = {}) => {
        const waClient = ctx.waClient || ctx.conn || ctx.sock
        if (waClient) {
            waClient.getFakeQuoted ||= () => undefined
            global.mainSock ||= waClient
        }
        m.raw ||= m
        patchReply(m, waClient)

        const premium = isPremium(m.sender) || isPremium(m.senderLid)
        if (handler.premium && !m.isOwner && !premium) return m.reply(global.mess.vip)

        let participants
        if (m.isGroup) participants = (await getGroupMetadata(waClient, m.chat).catch(() => null))?.participants
        const ctx2 = {
            ...ctx,
            sock: waClient,
            conn: waClient,
            isPremium: premium,
            isBotAdmin: m.isBotAdmin,
            getGroup: databaseApi.getGroup,
            participants,
            registry: undefined
        }
        return handler(m, ctx2)
    }

    wrapped.command = meta.command || (Array.isArray(handler.command) ? handler.command : [])
    wrapped.help = handler.help || []
    wrapped.tags = handler.tags || []
    wrapped.category = meta.category || handler.category
    if (handler.owner) wrapped.owner = true
    if (handler.group) wrapped.group = true
    if (handler.private) wrapped.private = true
    if (handler.admin) wrapped.admin = true
    if (handler.botadmin) wrapped.isBotAdmin = true
    wrapped.silentDeny = false
    return wrapped
}

export { normalizeNumber }
