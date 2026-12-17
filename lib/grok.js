// Grok (xAI) client for PRECIOUS-MD V7.
// Env: XAI_API_KEY (required), XAI_MODEL, XAI_IMAGE_MODEL, XAI_BASE_URL, XAI_TIMEOUT_MS.
// Model IDs change over time; check https://docs.x.ai/docs/models and override via env or `.grokmodel`.
import axios from 'axios'
import { getFeature } from './featurestore.js'

const DEFAULTS = { model: 'grok-4.7', imageModel: 'grok-imagine-image-2.0', baseUrl: 'https://api.x.ai/v1', timeout: 60000 }
const HISTORY_TURNS = 8
const HISTORY_TTL_MS = 30 * 60 * 1000
const MAX_CHATS = 500
const histories = new Map()

export const isGrokConfigured = () => Boolean(process.env.XAI_API_KEY?.trim())
export const grokModel = () => getFeature('grokModel', '') || process.env.XAI_MODEL?.trim() || DEFAULTS.model
export const grokImageModel = () => process.env.XAI_IMAGE_MODEL?.trim() || DEFAULTS.imageModel
const baseUrl = () => (process.env.XAI_BASE_URL?.trim() || DEFAULTS.baseUrl).replace(/\/+$/, '')
const timeoutMs = () => Number(process.env.XAI_TIMEOUT_MS) > 0 ? Number(process.env.XAI_TIMEOUT_MS) : DEFAULTS.timeout

const DEFAULT_SYSTEM = 'You are Grok inside a WhatsApp bot called PRECIOUS-MD. Be accurate, concise and helpful. Use plain text and WhatsApp formatting (*bold*, _italic_). Keep answers short unless asked for detail.'

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/** Maps xAI HTTP errors to short, user-safe messages. Never includes the API key. */
export function describeGrokError(error) {
    const status = error?.response?.status
    const detail = error?.response?.data?.error?.message || error?.response?.data?.error || error?.response?.data?.message
    if (status === 401 || status === 403) return 'Grok rejected the API key. Check XAI_API_KEY and that the key has access to this model.'
    if (status === 404) return 'That Grok model was not found. Owner: use .grokmodel <id> (see docs.x.ai/docs/models).'
    if (status === 429) return 'Grok is rate-limited or out of credits right now. Try again shortly.'
    if (status >= 500) return 'Grok is temporarily unavailable. Try again shortly.'
    if (error?.code === 'ECONNABORTED') return 'Grok took too long to answer. Try a shorter question.'
    return String(detail || error?.message || 'Grok request failed.').slice(0, 200)
}

async function post(path, body, { retries = 2 } = {}) {
    if (!isGrokConfigured()) throw new Error('Grok is not configured. The owner must set XAI_API_KEY.')
    let lastError
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const response = await axios.post(`${baseUrl()}${path}`, body, {
                timeout: timeoutMs(),
                headers: { Authorization: `Bearer ${process.env.XAI_API_KEY.trim()}`, 'Content-Type': 'application/json' }
            })
            return response.data
        } catch (error) {
            lastError = error
            const status = error?.response?.status
            const retryable = !status || status === 429 || status >= 500
            if (!retryable || attempt === retries) break
            await sleep(600 * 2 ** attempt)
        }
    }
    throw new Error(describeGrokError(lastError))
}

function remember(chatId, role, content) {
    const entry = histories.get(chatId) || { turns: [], at: 0 }
    entry.turns.push({ role, content })
    entry.turns = entry.turns.slice(-HISTORY_TURNS * 2)
    entry.at = Date.now()
    histories.delete(chatId)
    histories.set(chatId, entry)
    while (histories.size > MAX_CHATS) histories.delete(histories.keys().next().value)
}

function recall(chatId) {
    const entry = histories.get(chatId)
    if (!entry) return []
    if (Date.now() - entry.at > HISTORY_TTL_MS) { histories.delete(chatId); return [] }
    return entry.turns
}

export const resetGrokHistory = chatId => histories.delete(chatId)

function extractText(data) {
    const text = data?.choices?.[0]?.message?.content
    if (typeof text === 'string' && text.trim()) return text.trim()
    if (Array.isArray(text)) {
        const joined = text.map(part => part?.text || '').join('').trim()
        if (joined) return joined
    }
    throw new Error('Grok returned an empty answer.')
}

/** Text chat. Pass chatId to keep short per-chat memory (30 min, 8 turns). */
export async function grokChat(prompt, { chatId, system, temperature = 0.7, maxTokens = 900 } = {}) {
    const history = chatId ? recall(chatId) : []
    const messages = [{ role: 'system', content: system || getFeature('persona', '') || DEFAULT_SYSTEM }, ...history, { role: 'user', content: prompt }]
    const data = await post('/chat/completions', { model: grokModel(), messages, temperature, max_tokens: maxTokens, stream: false })
    const answer = extractText(data)
    if (chatId) { remember(chatId, 'user', prompt); remember(chatId, 'assistant', answer) }
    return answer
}

/** Image understanding. `buffer` is a Buffer; mime must be image/jpeg|png|webp. */
export async function grokVision(buffer, mime, question, { maxTokens = 700 } = {}) {
    if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('No image data to analyse.')
    if (!/^image\/(jpeg|png|webp)$/i.test(mime || '')) throw new Error('Grok can read JPEG, PNG or WebP images only.')
    if (buffer.length > 10 * 1024 * 1024) throw new Error('Image is too large (max 10 MB).')
    const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`
    const data = await post('/chat/completions', {
        model: grokModel(),
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: [{ type: 'image_url', image_url: { url: dataUrl, detail: 'high' } }, { type: 'text', text: question || 'Describe this image.' }] }]
    })
    return extractText(data)
}

/** Image generation. Returns a Buffer. Accepts either a URL or base64 payload from the API. */
export async function grokImage(prompt) {
    const data = await post('/images/generations', { model: grokImageModel(), prompt: String(prompt).slice(0, 1500), n: 1 })
    const item = data?.data?.[0]
    if (item?.b64_json) return Buffer.from(item.b64_json, 'base64')
    if (item?.url) {
        const image = await axios.get(item.url, { responseType: 'arraybuffer', timeout: 90000 })
        return Buffer.from(image.data)
    }
    throw new Error('Grok returned no image. The prompt may have been blocked.')
}
