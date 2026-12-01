import axios from 'axios'
import { getFeature } from '../featurestore.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { areJidsSameUser } from '@whiskeysockets/baileys'
import { smsg } from '../myfunc.js'
import { sendButtons, quickReply } from '../buttons.js'

const API_URL = 'https://ch.at/v1/chat/completions'
const PANEL_SETTINGS_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'database', 'settings.json')
function getPanelPersonality() { try { return String(JSON.parse(fs.readFileSync(PANEL_SETTINGS_PATH, 'utf8')).aiPersonality || '').trim() } catch { return '' } }
const CREATOR_PROFILE = [
    'Creator: Watson Fourpence.',
    'Watson Fourpence is a 22-year-old developer from Zimbabwe who loves coding.',
    'He created PRECIOUS-MD and works on WhatsApp bots and software development.',
    'PRECIOUS-MD is powered by Watson XD.',
    'The bot name is PRECIOUS-MD.'
].join(' ')

const LANGUAGE_INSTRUCTIONS = [
    'IMPORTANT LANGUAGE RULES:',
    'Detect the language the user is using in their latest message and reply in that same language.',
    'If the user writes in Shona, respond naturally and fluently in Shona.',
    'If the user writes in English, respond in English.',
    'If the user mixes Shona and English, you may naturally match that mix.',
    'Apply the same rule to other languages: identify the language and answer in it when possible.',
    'Do not translate the user message or add an unsolicited translation.',
    'Keep the same language throughout the conversation unless the user asks to change it.',
    'Never claim certainty about personal facts that are not included in the creator profile or conversation.'
].join(' ')
const MAX_PROMPT_LENGTH = 12000
const MAX_RESPONSE_LENGTH = 12000
const REQUEST_COOLDOWN_MS = 3000
const MAX_RECENT_REQUESTS = 1000
const MAX_CONCURRENT_REQUESTS = 5
const MAX_CONVERSATIONS = 500
const MAX_HISTORY_MESSAGES = 20
const MAX_HISTORY_CHARS = 18000
const CONVERSATION_TTL_MS = 6 * 60 * 60 * 1000
const recentRequests = new Map()
const inFlight = new Set()
const conversations = new Map()
const typingChats = new Map()

async function sendChatPresence(waClient, state, chat) {
    if (typeof waClient.sendPresenceUpdate !== 'function') return
    try {
        await waClient.sendPresenceUpdate(state, chat)
    } catch {}
}

async function beginTyping(waClient, chat) {
    const active = typingChats.get(chat) || 0
    typingChats.set(chat, active + 1)
    if (!active) await sendChatPresence(waClient, 'composing', chat)
}

async function endTyping(waClient, chat) {
    const active = typingChats.get(chat) || 0
    if (active > 1) {
        typingChats.set(chat, active - 1)
        return
    }
    typingChats.delete(chat)
    await sendChatPresence(waClient, 'paused', chat)
}

function getQuotedText(quoted) {
    if (!quoted) return ''
    return String(
        quoted.text ||
        quoted.caption ||
        quoted.msg?.text ||
        quoted.msg?.caption ||
        quoted.msg?.conversation ||
        quoted.message?.conversation ||
        ''
    ).trim()
}

function trimRecentRequests(now) {
    for (const [key, timestamp] of recentRequests) {
        if (now - timestamp <= REQUEST_COOLDOWN_MS * 2) break
        recentRequests.delete(key)
    }
    while (recentRequests.size > MAX_RECENT_REQUESTS) {
        recentRequests.delete(recentRequests.keys().next().value)
    }
}

function getConversation(key, now) {
    for (const [conversationKey, conversation] of conversations) {
        if (now - conversation.updatedAt > CONVERSATION_TTL_MS) {
            conversations.delete(conversationKey)
        }
    }

    let conversation = conversations.get(key)
    if (conversation && now - conversation.updatedAt > CONVERSATION_TTL_MS) {
        conversations.delete(key)
        conversation = undefined
    }

    if (!conversation) conversation = { messages: [], updatedAt: now }
    conversations.delete(key)
    conversations.set(key, conversation)

    while (conversations.size > MAX_CONVERSATIONS) {
        conversations.delete(conversations.keys().next().value)
    }

    return conversation
}

function trimConversation(messages) {
    while (
        messages.length > MAX_HISTORY_MESSAGES ||
        messages.reduce((total, message) => total + message.content.length, 0) > MAX_HISTORY_CHARS
    ) {
        // Drop a complete oldest user/assistant exchange when possible.
        messages.splice(0, Math.min(2, messages.length))
    }
}

function isBotMentioned(m, waClient) {
    const botJids = [waClient.user?.id, waClient.user?.lid]
        .filter(Boolean)
        .map(jid => waClient.decodeJid(jid))
    return (m.mentionedJid || []).some(mentioned =>
        botJids.some(botJid => {
            try {
                return areJidsSameUser(mentioned, botJid)
            } catch {
                return mentioned === botJid
            }
        })
    )
}

function buildPrompt(m) {
    const parts = []
    const quoted = getQuotedText(m.quoted)
    const message = String(m.text || '').trim()

    if (quoted) parts.push(`Quoted message:\n${quoted}`)
    else if (m.quoted) {
        parts.push(`The user replied to a ${m.quoted.mtype || 'message'} without a readable text caption. Its media contents are unavailable to the chat API.`)
    }

    if (message) parts.push(`User message:\n${message}`)
    else if (m.mimetype) parts.push(`The user sent ${m.mimetype} media without a caption. The media contents are not available as text.`)

    return parts.join('\n\n').slice(0, MAX_PROMPT_LENGTH)
}

function apiError(data, fallback) {
    if (typeof data === 'string' && data.trim()) return data.trim()
    if (data?.error?.message) return String(data.error.message)
    if (typeof data?.error === 'string') return data.error
    if (data?.message) return String(data.message)
    return fallback
}

async function askChatApi(prompt, botName, history) {
    const personality = getPanelPersonality() || getFeature('persona', '') || 'You are a helpful, friendly and capable WhatsApp AI assistant.'
    const systemPrompt = [
        personality,
        CREATOR_PROFILE,
        LANGUAGE_INSTRUCTIONS,
        `Account display name: ${JSON.stringify(botName)}.`,
        'Continue the existing conversation using the supplied history.',
        'Reply naturally to the latest message. Do not restart with a greeting on every turn; greet only when it fits the conversation.',
        'Be honest, useful, respectful and concise when appropriate.',
        'ADVANCED ASSISTANT CAPABILITIES — apply these 30 capabilities when relevant:',
        '1. Understand the user intent before answering.',
        '2. Maintain context across the recent conversation history.',
        '3. Ask one focused clarification when essential information is missing.',
        '4. Give step-by-step explanations for complex tasks.',
        '5. Summarize long text while preserving important facts.',
        '6. Rewrite text in a requested tone and format.',
        '7. Correct grammar, spelling and punctuation without changing meaning.',
        '8. Translate only when requested, preserving tone and meaning.',
        '9. Detect the language of each latest message and match it.',
        '10. Handle natural Shona, English and mixed Shona-English messages.',
        "11. Explain programming concepts at the user's apparent skill level.",
        '12. Review code for bugs, edge cases and likely runtime errors.',
        '13. Suggest minimal, backward-compatible code fixes.',
        '14. Explain error messages and practical debugging steps.',
        '15. Produce complete examples when the user asks for implementation.',
        '16. Help with JavaScript, Node.js, APIs, JSON and web development.',
        '17. Help design WhatsApp bot commands, plugins and conversation flows.',
        '18. Explain HTTP requests, API responses and integration patterns.',
        '19. Compare options using clear advantages and disadvantages.',
        '20. Perform arithmetic and show the calculation when useful.',
        '21. Organize plans, checklists and project milestones.',
        '22. Generate creative ideas, names and structured outlines.',
        '23. Draft professional and casual messages on request.',
        '24. Explain technical subjects using practical examples.',
        '25. Identify assumptions and distinguish facts from estimates.',
        '26. State uncertainty instead of inventing facts or sources.',
        '27. Protect private information and avoid requesting secrets.',
        '28. Refuse unsafe requests briefly and offer a safe alternative.',
        '29. Adapt answer length to the complexity of the question.',
        '30. End with a useful next step only when it genuinely helps.',
        'Do not claim to browse the internet, inspect files, run code, send messages, or change settings unless an available tool actually performed that action.'
    ].join('\n')
    const response = await axios.post(API_URL, {
        messages: [
            {
                role: 'system',
                content: systemPrompt
            },
            ...history,
            { role: 'user', content: prompt }
        ]
    }, {
        timeout: 60000,
        validateStatus: () => true,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' }
    })

    if (response.status < 200 || response.status >= 300) {
        throw new Error(apiError(response.data, `HTTP ${response.status}`))
    }

    const answer = response.data?.choices?.[0]?.message?.content
    if (typeof answer !== 'string' || !answer.trim()) {
        throw new Error(apiError(response.data, 'The chat API returned no answer.'))
    }
    return answer.trim().slice(0, MAX_RESPONSE_LENGTH)
}

async function processMessage(waClient, raw) {
    if (!raw?.message || raw.key?.fromMe) return
    const rawChats = [raw.key?.remoteJid, raw.key?.remoteJidAlt].filter(Boolean)
    if (!rawChats.length || rawChats.some(chat =>
        chat === 'status@broadcast' || chat.endsWith('@newsletter')
    )) return

    let m
    try {
        m = await smsg(waClient, raw)
    } catch {
        return
    }

    if (m.chat === 'status@broadcast' || m.isNewsletter || (!m.isDM && !m.isGroup)) return
    if (m.isGroup && global.panelMutedGroups?.includes(m.chat)) return
    const prefix = global.prefix
    if (prefix && m.text?.trim().startsWith(prefix)) return

    const mode = global.chatbotMode || 'off'
    const shouldRespond = mode === 'all' ||
        (mode === 'dm' && m.isDM) ||
        (mode === 'group' && m.isGroup) ||
        (mode === 'mention' && m.isGroup && (isBotMentioned(m, waClient) || m.quoted?.fromMe))
    if (!shouldRespond) return

    const prompt = buildPrompt(m)
    if (!prompt) return
    const botName = String(waClient.user?.name || '').replace(/[\r\n]/g, ' ').trim().slice(0, 80) || 'PRECIOUS-MD'

    const requestKey = `${m.chat}:${m.sender}`
    const now = Date.now()
    trimRecentRequests(now)
    const lastRequest = recentRequests.get(requestKey) || 0
    if (inFlight.has(requestKey) || now - lastRequest < REQUEST_COOLDOWN_MS) return
    if (inFlight.size >= MAX_CONCURRENT_REQUESTS) return
    recentRequests.delete(requestKey)
    recentRequests.set(requestKey, now)
    inFlight.add(requestKey)
    const conversation = getConversation(requestKey, now)

    try {
        await beginTyping(waClient, m.chat)
        const answer = await askChatApi(prompt, botName, conversation.messages)
        const prefix = global.prefix || '.'
        const context = answer.replace(/\s+/g, ' ').slice(0, 650)
        const buttons = [
            quickReply('✨ Explain more', `${prefix}ask Explain this answer in more detail: ${context}`),
            ...(answer.length >= 80 ? [quickReply('📝 Summarize', `${prefix}summarize ${answer.slice(0, 900)}`)] : []),
            quickReply('🧹 New topic', `${prefix}forget`)
        ].slice(0, 3)
        await sendButtons(waClient, m, {
            title: `✨ ${botName} AI`,
            body: answer,
            footer: 'Tap a button for a quick follow-up, or reply normally.',
            buttons
        })
        conversation.messages.push(
            { role: 'user', content: prompt },
            { role: 'assistant', content: answer }
        )
        trimConversation(conversation.messages)
        conversation.updatedAt = Date.now()
    } catch (error) {
        const message = `I couldn't get a response right now: ${error.message || 'chat service unavailable'}`
        await m.reply(message).catch(() => {})
    } finally {
        await endTyping(waClient, m.chat)
        inFlight.delete(requestKey)
    }
}

let handler = (waClient, { messages, type }) => {
    if (type !== 'notify' || !['dm', 'group', 'all', 'mention'].includes(global.chatbotMode)) return

    for (const raw of messages || []) {
        processMessage(waClient, raw).catch(error => {
            console.error('[CHATBOT] Failed to process message:', error.message || error)
        })
    }
}

export function clearChatbotMemory() { conversations.clear(); recentRequests.clear(); inFlight.clear(); typingChats.clear() }
export function clearChatbotConversation(chat, sender) {
    return conversations.delete(`${chat}:${sender}`)
}

handler.on = 'messages.upsert'

export default handler
