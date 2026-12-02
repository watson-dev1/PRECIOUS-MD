let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const { randomUUID } = await import('crypto')
    const n = Math.min(10, Math.max(1, parseInt(args[0]) || 1))
    return m.reply(Array.from({ length: n }, () => randomUUID()).join('\n'))
}

handler.help = ['uuid [count]']
handler.command = ['uuid', 'guid']
handler.category = 'Extra Tools'
export default handler
