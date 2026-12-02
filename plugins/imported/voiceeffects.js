import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import ffmpegPath from 'ffmpeg-static'

const run = promisify(execFile)

// effect name -> ffmpeg filter arguments
const EFFECTS = {
    bass: ['-af', 'equalizer=f=94:width_type=o:width=2:g=30'],
    blown: ['-af', 'acrusher=.1:1:64:0:log'],
    deep: ['-af', 'atempo=1,asetrate=44500*2/3'],
    earrape: ['-af', 'volume=12'],
    fast: ['-filter:a', 'atempo=1.63,asetrate=44100'],
    fat: ['-filter:a', 'atempo=1.6,asetrate=22100'],
    nightcore: ['-filter:a', 'atempo=1.06,asetrate=44100*1.25'],
    reverse: ['-filter_complex', 'areverse'],
    robot: ['-filter_complex', "afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75"],
    slow: ['-filter:a', 'atempo=0.7,asetrate=44100'],
    smooth: ['-filter:a', 'atempo=1,asetrate=44100'],
    tupai: ['-filter:a', 'atempo=0.5,asetrate=65100'],
    vibra: ['-filter_complex', 'vibrato=f=15']
}
const ALIASES = { squirrel: 'tupai', chipmunk: 'tupai', fas: 'fast', fat: 'fat' }

let handler = async (m, { waClient, command, args, prefix }) => {
    const effect = ALIASES[command] || command
    const filter = EFFECTS[effect]
    if (!filter) return m.reply('Effect not recognised.')

    const q = m.quoted || m
    if (!/audio/.test((q.msg || q).mimetype || q.mimetype || '')) return m.reply(`Reply to a voice note or audio with ${prefix}${command}`)
    const audio = await q.download()
    if (!audio) return m.reply('Failed to download the audio.')

    const input = path.join(os.tmpdir(), `fx-${Date.now()}.mp3`)
    const output = `${input}.out.mp3`
    try {
        await fs.promises.writeFile(input, audio)
        await run(ffmpegPath || 'ffmpeg', ['-y', '-i', input, ...filter, output], { timeout: 120000 })
        const buffer = await fs.promises.readFile(output)
        const asVoice = /vn/i.test(args[0] || '')
        return await waClient.sendMessage(m.chat, asVoice
            ? { audio: buffer, mimetype: 'audio/mp4', ptt: true }
            : { audio: buffer, mimetype: 'audio/mpeg' }, { quoted: m })
    } catch (error) {
        console.error('[VOICE FX]', error?.message || error)
        return m.reply('Failed to process the audio.')
    } finally {
        fs.promises.unlink(input).catch(() => {})
        fs.promises.unlink(output).catch(() => {})
    }
}
handler.command = [...Object.keys(EFFECTS), 'squirrel', 'chipmunk']
handler.help = Object.keys(EFFECTS).map(name => `${name} [vn]`)
export default handler
