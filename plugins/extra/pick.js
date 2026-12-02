let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const options = input.split(/\||,/).map(s => s.trim()).filter(Boolean)
    if (options.length < 2) return m.reply(`Use: ${prefix}${command} pizza | burger | sushi`)
    return m.reply(`🎯 I pick: *${options[Math.floor(Math.random() * options.length)]}*`)
}

handler.help = ['pick option1 | option2 | option3']
handler.command = ['pick', 'choose']
handler.category = 'Extra Tools'
export default handler
