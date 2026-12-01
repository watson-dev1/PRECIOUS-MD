import fs from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const pluginsRoot = path.join(projectRoot, 'plugins')

async function listJavaScriptFiles(dir) {
  const result = []
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) result.push(...await listJavaScriptFiles(file))
    else if (entry.isFile() && entry.name.endsWith('.js')) result.push(file)
  }
  return result
}

async function handler(m) {
  let files
  try { files = await listJavaScriptFiles(pluginsRoot) }
  catch (error) { return m.reply(`Cannot scan plugins: ${error.message}`) }
  const failures = []
  for (const file of files) {
    try {
      await execFileAsync(process.execPath, ['--check', file], { timeout: 10_000, maxBuffer: 64 * 1024 })
    } catch (error) {
      const relative = path.relative(projectRoot, file)
      failures.push(`• ${relative}: ${String(error.stderr || error.message).trim().split('\n').slice(-2).join(' ')}`)
    }
  }
  if (!failures.length) return m.reply(`✅ Syntax check passed for ${files.length} plugin file(s). Files were parsed without executing plugin code.`)
  return m.reply(`⚠️ Syntax errors in ${failures.length} of ${files.length} plugin(s):\n\n${failures.slice(0, 25).join('\n')}${failures.length > 25 ? `\n…and ${failures.length - 25} more.` : ''}`)
}

handler.command = ['checkerror']
handler.category = 'Owner'
handler.description = 'Check plugin JavaScript syntax without executing plugin files.'
handler.owner = true
handler.ownerBypassAdmin = true
export default handler
