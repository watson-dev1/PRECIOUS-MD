let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    let hex = (args[0] || '').replace('#', '')
    if (/^[0-9a-f]{3}$/i.test(hex)) hex = [...hex].map(c => c + c).join('')
    if (!/^[0-9a-f]{6}$/i.test(hex)) return m.reply(`Use: ${prefix}${command} #ff8800`)
    const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
    const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2
    const d = mx - mn
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
    let h = 0
    if (d) h = mx === r / 255 ? ((g - b) / 255 / d) % 6 : mx === g / 255 ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4
    h = Math.round((h * 60 + 360) % 360)
    return m.reply(`🎨 *#${hex.toUpperCase()}*\nRGB: ${r}, ${g}, ${b}\nHSL: ${h}°, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`)
}

handler.help = ['colorinfo <#hex>']
handler.command = ['colorinfo', 'hex2rgb']
handler.category = 'Extra Tools'
export default handler
