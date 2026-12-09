import { openStore } from '../lib/featurestore.js'

const store = () => openStore('groupstats', { groups: {} })
const handler = async (m, { waClient, args, command }) => {
    if (!m.isGroup) return m.reply('The group leaderboard is available inside a group chat.')
    const group = store().data.groups[m.chat]
    if (!group?.users || !Object.keys(group.users).length) return m.reply('No group activity has been recorded yet.')

    const mode = String(args[0] || 'all').toLowerCase()
    if (!['all', 'today', 'week'].includes(mode)) return m.reply(`Use ${global.prefix || '.'}groupactivity [all|today|week]`)
    const today = new Date().toISOString().slice(0, 10)
    const cutoff = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10)
    const rows = Object.entries(group.users).map(([jid, user]) => {
        const daily = user.daily || {}
        let messages = Number(user.count) || 0
        if (mode === 'today') messages = Number(daily[today]) || 0
        if (mode === 'week') messages = Object.entries(daily).filter(([day]) => day >= cutoff && day <= today).reduce((sum, [, count]) => sum + (Number(count) || 0), 0)
        return { jid, messages }
    }).filter(row => row.messages > 0).sort((a, b) => b.messages - a.messages).slice(0, 10)
    if (!rows.length) return m.reply(`No messages have been counted ${mode === 'today' ? 'today' : 'in the last 7 days'}.`)

    let groupName = 'this group'
    try { groupName = (await waClient.groupMetadata(m.chat))?.subject || groupName } catch {}
    const mentions = rows.map(row => row.jid)
    const lines = rows.map((row, i) => `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} @${row.jid.split('@')[0]} — *${row.messages}* message${row.messages === 1 ? '' : 's'}`)
    const title = mode === 'all' ? 'ALL-TIME' : mode === 'today' ? 'TODAY' : 'LAST 7 DAYS'
    return waClient.sendMessage(m.chat, {
        text: `*GROUP ACTIVITY · ${title}*\n${groupName}\n\n${lines.join('\n')}\n\nUse ${global.prefix || '.'}groupactivity today or week for a shorter window.`,
        mentions
    }, { quoted: m })
}
handler.command = ['groupactivity', 'grouprank', 'topchat']
handler.category = 'Group'
handler.group = true
handler.description = 'Show the most active group members from recorded message counts.'
handler.usage = 'groupactivity [all|today|week]'
export default handler
