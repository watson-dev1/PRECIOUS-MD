let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const [bill, pct, people] = [parseFloat(args[0]), parseFloat(args[1] ?? 10), parseInt(args[2]) || 1]
    if (!(bill > 0) || Number.isNaN(pct)) return m.reply(`Use: ${prefix}${command} 50 15 2`)
    const tip = bill * pct / 100, total = bill + tip
    return m.reply(`💵 *Tip calculator*\n\nBill: ${bill.toFixed(2)}\nTip (${pct}%): ${tip.toFixed(2)}\nTotal: ${total.toFixed(2)}\nPer person (${people}): ${(total / people).toFixed(2)}`)
}

handler.help = ['tipcalc <bill> <tip%> [people]']
handler.command = ['tipcalc', 'tip']
handler.category = 'Extra Tools'
export default handler
