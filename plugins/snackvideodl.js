// ───────── snackvideodl ─────────
// Split from plugins/download/video.js (previously combined with other features in one file)

import { te, wrapPlugin, oneCommand } from '../lib/engine/plugins.js'
import { snackvideo } from 'btch-downloader'

const _snackvideodl = (() => {
const pluginConfig = {
    name: 'snackvideodl',
    alias: [],
    category: 'download',
    description: 'Download video SnackVideo',
    usage: '.snackvideodl <url>',
    example: '.snackvideodl https://www.snackvideo.com/@xxx/video/xxx',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const url = m.text?.trim()

    if (!url) {
        return m.reply(
            `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
            `> \`${m.prefix}snackvideodl <url>\`\n\n` +
            `> Example:\n` +
            `> \`${m.prefix}snackvideodl https://www.snackvideo.com/@xxx/video/xxx\``
        )
    }

    if (!url.match(/snackvideo\.com/i)) {
        return m.reply(`❌ Invalid URL. Use a SnackVideo link.`)
    }

    await m.react('🕕')

    try {
        const data = await snackvideo(url)

        if (!data?.status || !data?.result?.videoUrl) {
            return m.reply(`❌ Failed to retrieve the video. Try another link.`)
        }

        const result = data.result

        await sock.sendMedia(m.chat, result.videoUrl, null, m, {
            type: 'video',
            contextInfo: {
                forwardingScore: 99,
                isForwarded: true
            }
        })
    } catch (err) {
        return m.reply(te(m.prefix, m.command, m.pushName))
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_snackvideodl.tags = ['download']   // menu category (previously supplied by mergePlugins)

// one command per file
_snackvideodl.limit = true
export default oneCommand(_snackvideodl, 'snackvideodl')
