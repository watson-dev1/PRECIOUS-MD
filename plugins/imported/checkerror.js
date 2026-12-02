import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)

function listPluginFiles(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => {
        const full = path.join(dir, item.name)
        return item.isDirectory() ? listPluginFiles(full) : item.name.endsWith('.js') ? [full] : []
    })
}

// checkerror: syntax-checks every plugin file without loading (running) it.
let handler = async (m) => {
    const root = path.join(process.cwd(), 'plugins')
    if (!fs.existsSync(root)) return m.reply('❌ The *plugins* folder was not found!')
    const errors = []
    for (const file of listPluginFiles(root)) {
        try { await run(process.execPath, ['--check', file], { timeout: 20000 }) }
        catch (error) { errors.push(`❌ *${path.relative(root, file)}* → ${String(error.stderr || error.message).split('\n').find(line => /Error/.test(line)) || 'syntax error'}`) }
    }
    return m.reply(errors.length ? `🚨 Found *${errors.length}* plugin(s) with errors:\n\n${errors.join('\n')}` : '✅ All plugins passed the syntax check!')
}
handler.command = ['checkerror']
handler.help = ['checkerror']
handler.owner = true
export default handler
