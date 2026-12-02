let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    if (!input) return m.reply(`Use: ${prefix}${command} <text> (or reply to a message)`)
    const words = input.split(/\s+/).filter(Boolean).length
    const sentences = input.split(/[.!?]+/).filter(s => s.trim()).length
    return m.reply(`📝 *Text statistics*\n\nWords: ${words}\nCharacters: ${input.length}\nCharacters (no spaces): ${input.replace(/\s/g, '').length}\nSentences: ${sentences}\nReading time: ~${Math.max(1, Math.round(words / 200))} min`)
}

handler.help = ['wordcount <text>']
handler.command = ['wordcount', 'charcount']
handler.category = 'Extra Tools'
export default handler
