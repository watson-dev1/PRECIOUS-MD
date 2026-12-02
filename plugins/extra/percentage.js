let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const nums = input.match(/-?\d+(\.\d+)?/g)?.map(Number) || []
    if (nums.length < 2) return m.reply(`Use: ${prefix}${command} 20 of 150  → 20% of 150\n${prefix}${command} 30 is 150 → 30 is what % of 150`)
    const [a, b] = nums
    if (/\bis\b/i.test(input)) return m.reply(`📊 ${a} is *${(a / b * 100).toFixed(2)}%* of ${b}`)
    return m.reply(`📊 ${a}% of ${b} = *${(a * b / 100).toFixed(2)}*`)
}

handler.help = ['percentage <value> <of|is> <total>']
handler.command = ['percentage', 'pct']
handler.category = 'Extra Tools'
export default handler
