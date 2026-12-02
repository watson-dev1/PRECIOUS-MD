// kick2 / kick3: remove a member and delete their replied message (kick3 also blocks them in DM).
async function run(m, { waClient, command, prefix }, alsoBlock) {
    const target = m.mentionedJid?.[0] || m.quoted?.sender
    if (!target) return m.reply(`✳️ Correct use of the command\n*${prefix}${command}* @tag or reply to a message`)

    try {
        if (m.quoted?.key) await waClient.sendMessage(m.chat, { delete: { ...m.quoted.key, remoteJid: m.chat, fromMe: false, participant: m.quoted.key.participant || m.quoted.sender } })
    } catch (error) { console.error('[KICK] delete failed:', error?.message || error) }

    await waClient.groupParticipantsUpdate(m.chat, [target], 'remove')
    if (alsoBlock) await waClient.updateBlockStatus(target, 'block').catch(() => {})
    return m.reply(alsoBlock
        ? '✅ User has been removed, their message deleted and the user blocked in DM. 👋🏻'
        : '✅ User has been removed and their message has been deleted. 👋🏻')
}

let handler = (m, ctx) => run(m, ctx, ['kick3', 'k3', 'kkk', 'expulsar3'].includes(ctx.command))
handler.command = ['kick2', 'k2', 'kk', 'expulsar32', 'kick3', 'k3', 'kkk', 'expulsar3']
handler.help = ['kick2 @user', 'kick3 @user']
handler.group = true
handler.admin = true
handler.isBotAdmin = true
export default handler
