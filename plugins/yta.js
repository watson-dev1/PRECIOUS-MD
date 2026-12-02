// ───────── yta ─────────
// Split from plugins/download/youtube.js (previously combined with other features in one file)

import axios from 'axios'
import { wrapClassic, oneCommand } from '../lib/engine/plugins.js'

const _yta = (() => {
/*
feature: youtube download
cr: alfiXD
*/

let handler = async (m, { conn, usedPrefix, command, args }) => {
    const url = args[0]
    if (!url) {
        return m.reply(`
• ${usedPrefix}ytmp3 <url>
• ${usedPrefix}ytmp4 <url>`)
    }

    const isAudio = command.includes('mp3') || command === 'yta'
    const type = isAudio ? 'audio' : 'merge'
    const apikey = 'nbteam'
    const apiBase = 'https://youtubedl.siputzx.my.id'

        const { data: initialResponse } = await axios.get(`${apiBase}/download`, {
            params: { url, type, apikey }
        })

        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

        let finalData = initialResponse
        let attempts = 0
        const maxAttempts = 20
        while (finalData.status !== 'completed' && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 3000))
            const { data: checkData } = await axios.get(`${apiBase}/download`, {
                params: { url, type, apikey }
            })
            finalData = checkData
            attempts++

            if (finalData.status === 'error') throw new Error(finalData.error || 'API Error')
        }

        if (finalData.status !== 'completed') {
            throw new Error('The request timed out. Please try again later.')
        }

        const downloadUrl = `${apiBase}${finalData.fileUrl}`
        if (isAudio) {
            await conn.sendMessage(m.chat, {
                audio: { url: downloadUrl },
                mimetype: 'audio/mpeg'
            }, { quoted: m })
        } else {
            await conn.sendMessage(m.chat, {
                video: { url: downloadUrl },
                mimetype: 'video/mp4'
            }, { quoted: m })
        }

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
}

handler.help = ['ytmp3', 'ytmp4']
handler.tags = ['download']
handler.command =['ytadownload']
handler.limit = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

_yta.tags = ['download']   // menu category (previously supplied by mergePlugins)

// one command per file
export default oneCommand(_yta, 'yta')
