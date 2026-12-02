let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const [v, from, to] = [parseFloat(args[0]), (args[1] || '').toLowerCase(), (args[2] || '').toLowerCase()]
    const len = { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254, yd: 0.9144 }
    const mass = { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.0283495 }
    const vol = { l: 1, ml: 0.001, gal: 3.78541, cup: 0.236588 }
    if (Number.isNaN(v) || !from || !to) return m.reply(`Use: ${prefix}${command} 10 km mi\n\nLength: ${Object.keys(len)}\nMass: ${Object.keys(mass)}\nVolume: ${Object.keys(vol)}\nTemperature: c, f, k`)
    const temp = { c: x => x, f: x => (x - 32) * 5 / 9, k: x => x - 273.15 }
    const fromC = { c: x => x, f: x => x * 9 / 5 + 32, k: x => x + 273.15 }
    let result
    if (temp[from] && fromC[to]) result = fromC[to](temp[from](v))
    else {
        const table = [len, mass, vol].find(t => t[from] && t[to])
        if (!table) return m.reply('Those units cannot be converted to each other.')
        result = v * table[from] / table[to]
    }
    return m.reply(`🔁 ${v} ${from} = *${Number(result.toFixed(6))} ${to}*`)
}

handler.help = ['unit <value> <from> <to>']
handler.command = ['unit', 'uconvert']
handler.category = 'Extra Tools'
export default handler
