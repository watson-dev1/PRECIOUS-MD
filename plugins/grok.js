import { grokChat, grokVision, grokImage, grokModel, grokImageModel, isGrokConfigured, resetGrokHistory } from '../lib/grok.js'
import { getFeature, setFeature } from '../lib/featurestore.js'
import { sendButtons, quickReply } from '../lib/buttons.js'

const trim = (value, n = 3800) => String(value || '').trim().slice(0, n)
const quotedText = m => String(m.quoted?.text || m.quoted?.msg?.text || m.quoted?.msg?.caption || '').trim()
const prefix = () => global.prefix || '.'
const NOT_READY = '⚠️ Grok is not set up yet. The owner must add *XAI_API_KEY* to the environment (key from console.x.ai).'

const handlers = {
    async grok(m, { text }) {
        const prompt = trim([text, quotedText(m)].filter(Boolean).join('\n\n'), 6000)
        if (!prompt) return m.reply(`Use: ${prefix()}grok <question>\nReply to a message to include it as context.`)
        await m.react?.('🤖')
        return m.reply(trim(await grokChat(prompt, { chatId: m.chat })))
    },
    async grokreset(m) {
        resetGrokHistory(m.chat)
        return m.reply('✅ Grok forgot this chat\'s conversation.')
    },
    async grokvision(m, { text }) {
        const source = m.quoted && /^image\//.test(m.quoted.mimetype || '') ? m.quoted : m
        const mime = source.mimetype || ''
        if (!/^image\//.test(mime)) return m.reply(`Send or reply to an image with *${prefix()}grokvision <question>*`)
        await m.react?.('👁️')
        const buffer = await (typeof source.download === 'function' ? source.download() : m.download())
        if (!buffer) throw new Error('Could not download that image.')
        return m.reply(trim(await grokVision(buffer, mime.split(';')[0], text || 'Describe this image in detail and mention any visible text.')))
    },
    async grokimagine(m, { waClient, text }) {
        const prompt = text || quotedText(m)
        if (!prompt) return m.reply(`Use: ${prefix()}grokimagine a astronaut riding a horse on Mars`)
        await m.react?.('🎨')
        const image = await grokImage(prompt)
        return sendButtons(waClient, m, {
            image, title: '🎨 Grok Imagine', body: `Prompt: ${trim(prompt, 200)}`,
            buttons: [quickReply('🔄 Another', `${prefix()}grokimagine ${prompt}`)]
        })
    },
    async grokmodel(m, { args }) {
        if (!m.isOwner) return m.reply('⚠️ Only the owner can change the Grok model.')
        const id = args[0]?.trim()
        if (!id) return m.reply(`Chat model: *${grokModel()}*\nImage model: *${grokImageModel()}* (set XAI_IMAGE_MODEL)\n\nChange: ${prefix()}grokmodel <model-id>\nReset: ${prefix()}grokmodel reset`)
        if (id.toLowerCase() === 'reset') { setFeature('grokModel', ''); return m.reply(`✅ Back to default: *${grokModel()}*`) }
        if (!/^[a-z0-9][a-z0-9._-]{1,60}$/i.test(id)) return m.reply('⚠️ That does not look like a valid model id.')
        setFeature('grokModel', id)
        return m.reply(`✅ Grok chat model set to *${id}*`)
    },
    async grokstatus(m) {
        const ready = isGrokConfigured()
        return m.reply(`*Grok status*\nAPI key: ${ready ? '✅ configured' : '❌ missing (XAI_API_KEY)'}\nChat model: ${grokModel()}\nImage model: ${grokImageModel()}\nCustom model override: ${getFeature('grokModel', '') ? 'yes' : 'no'}`)
    }
}

const aliases = { xai: 'grok', grok4: 'grok', grokimage: 'grokimagine', grokimg: 'grokimagine', grokpic: 'grokvision', grokclear: 'grokreset' }

let handler = async (m, context) => {
    const name = aliases[context.command] || context.command
    const run = handlers[name]
    if (!run) return
    if (name !== 'grokmodel' && name !== 'grokstatus' && name !== 'grokreset' && !isGrokConfigured()) return m.reply(NOT_READY)
    try { return await run(m, context) }
    catch (error) { return m.reply(`⚠️ ${error?.message || 'Grok failed. Try again.'}`) }
}

handler.command = [...Object.keys(handlers), ...Object.keys(aliases)]
handler.category = 'AI & Tools'
handler.cooldown = 5
export default handler
