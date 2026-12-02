let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    if (!input) return m.reply(`Use: ${prefix}binary hello\n${prefix}frombinary 01101000 01101001`)
    if (command === 'binary') return m.reply([...Buffer.from(input)].map(b => b.toString(2).padStart(8, '0')).join(' '))
    const bytes = input.split(/\s+/).map(b => parseInt(b, 2))
    if (bytes.some(Number.isNaN)) return m.reply('That is not valid binary.')
    return m.reply(Buffer.from(bytes).toString('utf8'))
}

handler.help = ['binary <text>', 'frombinary <binary>']
handler.command = ['binary', 'frombinary']
handler.category = 'Extra Tools'
export default handler
