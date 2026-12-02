// banchat / botoff: the bot stops answering in this chat (owner can still use it). unbanchat / boton reverses it.
let handler = async (m, { command }) => {
    const muted = (global.panelMutedGroups ||= [])
    const on = ['unbanchat', 'boton'].includes(command)
    const index = muted.indexOf(m.chat)
    if (on) {
        if (index !== -1) muted.splice(index, 1)
        return m.reply('✅ Bot activated in this chat.')
    }
    if (index === -1) muted.push(m.chat)
    return m.reply('⚠️ Bot deactivated 🚫\nNo commands will work here (owner excluded). Use .unbanchat to turn it back on.')
}
handler.command = ['banchat', 'botoff', 'unbanchat', 'boton']
handler.help = ['banchat', 'unbanchat']
handler.group = true
handler.admin = true
handler.ownerBypassAdmin = true
export default handler
