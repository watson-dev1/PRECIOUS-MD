import { rubby } from '../lib/rubby/compat.js'
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'child_process'

const handler = async (m, { sock, conn, reply }) => {
  const client = conn || sock
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const zipFileName = `Rubby_Backup_${dateStr}.zip`
  const zipFilePath = path.join('/tmp', zipFileName)

  await reply('⏳ currently process backup file script bot...')

  try {
    const cwd = process.cwd()
    const zipCmd = `zip -r "${zipFilePath}" . -x "node_modules/*" -x "tmp/*" -x ".git/*" -x ".npm/*" -x "*.zip" -x "*.log"`
    execSync(zipCmd, { cwd, stdio: 'pipe' })

    if (!fs.existsSync(zipFilePath)) {
      return reply('❌ Failed create file zip backup.')
    }

    const zipBuffer = fs.readFileSync(zipFilePath)
    const stats = fs.statSync(zipFilePath)
    const sizeMb = (stats.size / (1024 * 1024)).toFixed(2)

    const ownerJid = Array.isArray(global.owner) && global.owner[0]
      ? `${String(global.owner[0]).replace(/[^0-9]/g, '')}@s.whatsapp.net`
      : m.sender

    const caption = `📦 *BACKUP SCRIPT BOT*\n\n` +
      `📁 *File Name:* ${zipFileName}\n` +
      `⚖️ *Size:* ${sizeMb} MB\n` +
      `📅 *date:* ${new Date().toLocaleString('id-ID')}\n\n` +
      `_Backup aman tanpa node_modules & temporary files._`

    await client.sendMessage(
      ownerJid,
      {
        document: zipBuffer,
        mimetype: 'application/zip',
        fileName: zipFileName,
        caption
      },
      { quoted: m }
    )

    if (m.chat !== ownerJid) {
      await reply(`✅ File backup (${sizeMb} MB) successful dikirimkan to chat Owner.`)
    }
  } catch (err) {
    console.error('[BACKUP ERROR]', err)
    reply(`❌ Failed melakukan backup: ${err.message || err}`)
  } finally {
    try {
      if (fs.existsSync(zipFilePath)) {
        fs.unlinkSync(zipFilePath)
      }
    } catch {}
  }
}

handler.help = ['backup']
handler.tags = ['owner']
handler.command =["backupbot", "bckp"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
