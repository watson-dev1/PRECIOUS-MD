let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const mode = (args[0] || '').toLowerCase()
    if (!['encode', 'decode'].includes(mode)) return m.reply(`Use: ${prefix}${command} encode <text>\n${prefix}${command} decode <base64>`)
    const data = input.replace(/^\S+\s*/, '')
    if (!data) return m.reply('Provide some text.')
    try {
        return m.reply(mode === 'encode' ? Buffer.from(data).toString('base64') : Buffer.from(data, 'base64').toString('utf8'))
    } catch { return m.reply('Invalid input.') }
}

handler.help = ['base64 encode|decode <text>']
handler.command = ['base64', 'b64']
handler.category = 'Extra Tools'
export default handler
