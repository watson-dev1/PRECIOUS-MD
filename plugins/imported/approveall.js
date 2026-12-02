const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const jidOf = entry => (typeof entry === 'string' ? entry : entry?.jid || entry?.phoneNumber || entry?.id || entry?.user)

// approveall: approve every pending join request. approveall <prefix>: only numbers starting with a country code.
let handler = async (m, { waClient, args }) => {
    const prefix = String(args[0] || '').replace(/\D/g, '')
    const pending = ((await waClient.groupRequestParticipantsList(m.chat)) || []).map(jidOf).filter(Boolean)
    const targets = prefix ? pending.filter(jid => jid.startsWith(prefix)) : pending
    if (!targets.length) return m.reply(prefix ? `No pending join requests found with the prefix +${prefix}.` : 'No pending join requests found.')

    const results = []
    for (const [index, jid] of targets.entries()) {
        try {
            await waClient.groupRequestParticipantsUpdate(m.chat, [jid], 'approve')
            results.push(`*${jid.split('@')[0]}* approved.`)
        } catch { results.push(`Failed to approve *${jid.split('@')[0]}*.`) }
        if (index < targets.length - 1) await sleep(1500)
    }
    return m.reply(`Join request approval results:\n\n${results.join('\n')}`)
}
handler.command = ['approveall']
handler.help = ['approveall [country code]']
handler.group = true
handler.admin = true
handler.isBotAdmin = true
export default handler
