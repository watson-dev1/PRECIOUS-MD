let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    if (!input) return m.reply(`Use: ${prefix}${command} {"a":1}`)
    try { return m.reply(JSON.stringify(JSON.parse(input), null, 2)) }
    catch (e) { return m.reply(`Invalid JSON: ${e.message}`) }
}

handler.help = ['prettyjson <json>']
handler.command = ['prettyjson', 'jsonformat']
handler.category = 'Extra Tools'
export default handler
