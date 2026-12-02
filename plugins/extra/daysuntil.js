let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const d = new Date(`${args[0]}T00:00:00`)
    if (!args[0] || Number.isNaN(d.getTime())) return m.reply(`Use: ${prefix}${command} 2026-12-25`)
    const diff = Math.ceil((d - new Date()) / 86400000)
    return m.reply(diff > 0 ? `⏳ ${diff} day(s) until ${args[0]}` : diff === 0 ? '🎉 That date is today!' : `📅 ${args[0]} was ${-diff} day(s) ago.`)
}

handler.help = ['daysuntil YYYY-MM-DD']
handler.command = ['daysuntil', 'countdown']
handler.category = 'Extra Tools'
export default handler
