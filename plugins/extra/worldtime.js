let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    if (!input) return m.reply(`Use: ${prefix}${command} Africa/Harare\nExample: ${prefix}${command} America/New_York`)
    try {
        const zone = input.replace(/\s+/g, '_')
        const out = new Intl.DateTimeFormat('en-US', { timeZone: zone, dateStyle: 'full', timeStyle: 'medium' }).format(new Date())
        return m.reply(`🕒 *${zone}*\n${out}`)
    } catch { return m.reply('Unknown time zone. Use the Region/City format, e.g. Europe/London.') }
}

handler.help = ['worldtime <Region/City>']
handler.command = ['worldtime', 'timein']
handler.category = 'Extra Tools'
export default handler
