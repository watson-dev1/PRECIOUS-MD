import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import ffmpegStatic from 'ffmpeg-static'

const run = promisify(execFile)
const ffmpeg = process.env.FFMPEG_PATH || ffmpegStatic || 'ffmpeg'
const FILTERS = {
  bass: 'equalizer=f=94:width_type=o:width=2:g=8',
  blown: 'acrusher=.1:1:64:0:log',
  deep: 'asetrate=32000,aresample=44100,atempo=1.1',
  earrape: 'volume=4',
  fast: 'atempo=1.5',
  fat: 'asetrate=32000,aresample=44100,atempo=1.25',
  nightcore: 'asetrate=55000,aresample=44100,atempo=1.1',
  robot: 'aecho=0.8:0.88:6:0.4',
  slow: 'atempo=0.75',
  tupai: 'asetrate=62000,aresample=44100,atempo=1.15',
  squirrel: 'asetrate=62000,aresample=44100,atempo=1.15',
  chipmunk: 'asetrate=62000,aresample=44100,atempo=1.15',
  vibra: 'vibrato=f=8:d=0.6'
}

async function handler(m, { waClient, command, args }) {
  const source = m.quoted?.download ? m.quoted : m
  const mime = String(source.mimetype || source.msg?.mimetype || '')
  if (!/audio|voice/i.test(mime)) return m.reply(`Reply to an audio or voice note with ${global.prefix || '.'}${command}.`)
  if (FILTERS[command] === undefined) return m.reply('That audio effect is not supported.')
  let input
  let output
  try {
    const audio = await source.download()
    if (!audio?.length) return m.reply('Could not download the audio.')
    if (audio.length > 15 * 1024 * 1024) return m.reply('audio is too large; maximum size is 15 MB.')
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'precious-audio-'))
    input = path.join(directory, 'input.bin')
    output = path.join(directory, 'output.mp3')
    await fs.writeFile(input, audio)
    await run(ffmpeg, ['-nostdin', '-y', '-i', input, '-vn', '-af', FILTERS[command], '-codec:a', 'libmp3lame', '-q:a', '4', output], { timeout: 60_000, maxBuffer: 1024 * 1024 })
    const converted = await fs.readFile(output)
    if (!waClient?.sendMessage) throw new Error('WhatsApp connection is unavailable.')
    await waClient.sendMessage(m.chat, { audio: converted, mimetype: 'audio/mpeg', ptt: args?.includes('vn') }, { quoted: m })
  } catch (error) {
    await m.reply(`audio processing failed: ${error?.message || 'unknown error'}`)
  } finally {
    if (input) await fs.rm(path.dirname(input), { recursive: true, force: true }).catch(() => {})
  }
}

handler.command = Object.keys(FILTERS)
handler.category = 'Tools'
handler.description = 'Apply sound effects to a replied-to audio clip.'
export default handler
