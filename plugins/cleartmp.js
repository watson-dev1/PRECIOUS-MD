import { rubby } from '../lib/rubby/compat.js'
import fs from 'node:fs'
import path from 'node:path'

const handler = async (m) => {
  const tmpDir = path.resolve(process.cwd(), 'tmp')
  let deleted = 0
  if (fs.existsSync(tmpDir)) {
    const files = fs.readdirSync(tmpDir)
    for (const f of files) {
      try {
        fs.unlinkSync(path.join(tmpDir, f))
        deleted++
      } catch {}
    }
  }
  await m.reply(`✓ Successful membersihkan ${deleted} file sampah in folder tmp.`)
}
handler.help = ['cleartmp']
handler.tags = ['owner']
handler.command =["cleartmp"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
