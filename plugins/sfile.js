// ───────── sfile ─────────
// Split from plugins/download/storage.js (previously combined with other features in one file)

import { wrapClassic, oneCommand } from '../lib/engine/plugins.js'
import { sfileSearch, sfileDownload } from '../lib/services/scraper.js'

const _sfile = (() => {
let handler = async (m, { conn, text, command }) => {
  if (!text) throw 'Enter a search query or link!'

  if (command === 'sfile') {
    const results = await sfileSearch(text)

    if (!results.length) throw 'File was not found'

    let msg = '🔎 result search:\n\n'

    results.slice(0, 10).forEach((v, i) => {
      msg += `${i + 1}. ${v.title}\n`
      msg += `📦 ${v.size}\n`
      msg += `🔗 ${v.link}\n\n`
    })

    m.reply(msg)
  }

  if (command === 'sfiledl') {
    if (!text.includes('sfile.co')) throw 'Invalid link'

    const { metadata, download } = await sfileDownload(text, true)

    const caption = `📄 Name: ${metadata.filename}
📦 Tipe: ${metadata.mimetype}
⬇️ Download: ${metadata.download_count}
👤 Author: ${metadata.author_name}`

    await conn.sendFile(m.chat, download, metadata.filename, caption, m)
  }
}

handler.help = ['sfile <query>', 'sfiledl <link>']
handler.tags = ['download']
handler.command =['sfile', 'sfiledl']
handler.limit = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

_sfile.tags = ['download']   // menu category (previously supplied by mergePlugins)

// one command per file; command other jadi sub-command
export default oneCommand(_sfile, 'sfile')
