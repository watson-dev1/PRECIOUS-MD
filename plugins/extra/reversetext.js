let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    if (!input) return m.reply(`Use: ${prefix}${command} <text>`)
    return m.reply([...input].reverse().join(''))
}

handler.help = ['reversetext <text>']
handler.command = ['reversetext', 'rtext']
handler.category = 'Extra Tools'
export default handler
