import { rubby } from '../lib/rubby/compat.js'
import { exec } from 'node:child_process'
import { promisify } from 'node:util'

const execPromise = promisify(exec)

let handler = async (m, { text }) => {
  if (!text) {
    return m.reply([
      '╭─── ୨୧ TERMINAL EXEC ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა shell command console!',
      '╰───────────────────────────╯',
      '',
      '• enter command shell that want run.',
      '• Example: *.exec ls -lh* or *.sh free -m*',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }

  await m.reply('⏳ Menjalankan command...')

  try {
    const { stdout, stderr } = await execPromise(text, { timeout: 30000 })
    let output = (stdout || stderr || '').trim()
    if (!output) output = '(command successful run tanpa output)'

    if (output.length > 3000) {
      output = output.slice(0, 3000) + '\n...(output terpotong)'
    }

    const textMsg = [
      '╭─── ୨୧ TERMINAL EXEC ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა output result command!',
      '╰───────────────────────────╯',
      '',
      '```' + output + '```',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n')

    return m.reply(textMsg)
  } catch (err) {
    const errOutput = (err.stderr || err.stdout || err.message || String(err)).trim()
    return m.reply([
      '╭─── ୨୧ TERMINAL EXEC ERROR ୨୧ ───╮',
      '│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა eksekusi command failed!',
      '╰─────────────────────────────────╯',
      '',
      '```' + errOutput + '```',
      '',
      '──────── ୨୧ ────────',
      `© ${global.botName || 'PRECIOUS-MD'} • PRECIOUS-MD`
    ].join('\n'))
  }
}

handler.help = ['exec <command>', 'terminal <command>']
handler.tags = ['owner']
handler.category = 'owner'
handler.command =["exec", "terminal", "sh", "shell"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
