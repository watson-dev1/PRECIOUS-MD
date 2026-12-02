let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const d = new Date(args[0])
    if (!args[0] || Number.isNaN(d.getTime()) || d > new Date()) return m.reply(`Use: ${prefix}${command} 2000-05-21`)
    const now = new Date()
    let y = now.getFullYear() - d.getFullYear(), mo = now.getMonth() - d.getMonth(), da = now.getDate() - d.getDate()
    if (da < 0) { mo--; da += new Date(now.getFullYear(), now.getMonth(), 0).getDate() }
    if (mo < 0) { y--; mo += 12 }
    const days = Math.floor((now - d) / 86400000)
    return m.reply(`🎂 *Age:* ${y} years, ${mo} months, ${da} days\nTotal days lived: ${days.toLocaleString('en-US')}`)
}

handler.help = ['agecalc YYYY-MM-DD']
handler.command = ['agecalc', 'howold']
handler.category = 'Extra Tools'
export default handler
