let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const len = Math.min(64, Math.max(6, parseInt(args[0]) || 16))
    const sets = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*-_=+'
    const { randomInt } = await import('crypto')
    let out = ''
    for (let i = 0; i < len; i++) out += sets[randomInt(sets.length)]
    return m.reply(`🔐 *Generated password* (${len} chars)\n\n\`${out}\``)
}

handler.help = ['password [length]']
handler.command = ['password', 'genpass']
handler.category = 'Extra Tools'
export default handler
