let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    let [a, b] = [parseInt(args[0]), parseInt(args[1])]
    if (Number.isNaN(a)) { a = 1; b = 100 } else if (Number.isNaN(b)) { b = a; a = 1 }
    if (a > b) [a, b] = [b, a]
    return m.reply(`🎲 Random number between ${a} and ${b}: *${Math.floor(Math.random() * (b - a + 1)) + a}*`)
}

handler.help = ['rng <min> <max>']
handler.command = ['rng', 'randomnumber']
handler.category = 'Extra Tools'
export default handler
