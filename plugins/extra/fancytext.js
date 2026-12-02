let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    if (!input) return m.reply(`Use: ${prefix}${command} <text>`)
    const make = (up, low, dig) => [...input].map(c => {
        const o = c.codePointAt(0)
        if (o >= 65 && o <= 90) return String.fromCodePoint(up + o - 65)
        if (o >= 97 && o <= 122) return String.fromCodePoint(low + o - 97)
        if (dig && o >= 48 && o <= 57) return String.fromCodePoint(dig + o - 48)
        return c
    }).join('')
    return m.reply([make(0x1D400, 0x1D41A, 0x1D7CE), make(0x1D434, 0x1D44E), make(0x1D5D4, 0x1D5EE, 0x1D7EC), make(0x1D4D0, 0x1D4EA), make(0x1D56C, 0x1D586), make(0x1D670, 0x1D68A, 0x1D7F6)].join('\n\n'))
}

handler.help = ['fancytext <text>']
handler.command = ['fancytext', 'fancy']
handler.category = 'Extra Tools'
export default handler
