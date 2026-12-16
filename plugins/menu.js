import { plugins } from '../index.js'
import { sendButtons, quickReply, listButton } from '../lib/buttons.js'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MENU_IMAGE = path.resolve(__dirname, '../../media/watson.jpg')
const ICONS = {
    General: '🏠', Owner: '👑', Group: '👥', Download: '📥', Tools: '🧰',
    'AI & Tools': '🤖', Games: '🎮', Economy: '💰', Fun: '🎉', Search: '🔎', Other: '📦'
}
const icon = category => ICONS[category] || '✦'
const clean = value => String(value || '').replace(/[*_`~]/g, '').trim()

function formatUptime(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0))
    const days = Math.floor(total / 86400)
    const hours = Math.floor((total % 86400) / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    const secondsLeft = total % 60
    return [days && `${days}d`, hours && `${hours}h`, minutes && `${minutes}m`, `${secondsLeft}s`].filter(Boolean).join(' ')
}

function collectCommands() {
    const categories = new Map()
    const seenHandlers = new Set()
    for (const handler of plugins.values()) {
        if (!handler || seenHandlers.has(handler)) continue
        seenHandlers.add(handler)
        if (handler.silentDeny || !handler.command || handler.command instanceof RegExp) continue
        const category = String(handler.category || 'Other').trim() || 'Other'
        const commands = Array.isArray(handler.command) ? handler.command : [handler.command]
        for (const command of commands) {
            if (typeof command !== 'string' && typeof command !== 'number') continue
            const name = String(command).trim().toLowerCase()
            if (!name) continue
            if (!categories.has(category)) categories.set(category, new Set())
            categories.get(category).add(name)
        }
    }
    return Object.fromEntries([...categories.entries()]
        .map(([name, commands]) => [name, [...commands].sort((a, b) => a.localeCompare(b))])
        .filter(([, commands]) => commands.length)
        .sort(([a], [b]) => a.localeCompare(b)))
}

function splitRows(rows, size = 10) {
    const sections = []
    for (let i = 0; i < rows.length; i += size) {
        sections.push({ title: sections.length ? `More categories · ${sections.length + 1}` : 'Browse categories', rows: rows.slice(i, i + size) })
    }
    return sections
}

const handler = async (m, { waClient, args = [], command }) => {
    if (!waClient?.user?.id) return m.reply('❌ PRECIOUS-MD is not connected yet. Try again shortly.')
    const prefix = global.prefix || '.'
    const menuCommand = ['menu', 'help', 'commands'].includes(String(command || '').toLowerCase()) ? String(command).toLowerCase() : 'menu'
    const categories = collectCommands()
    const names = Object.keys(categories)
    const total = new Set(Object.values(categories).flat()).size
    if (!total) return m.reply('⚠️ No commands are currently registered. Check the plugin startup log.')

    let wanted = args.join(' ').trim().toLowerCase()
    if (['📜 full list', 'full list', 'all commands'].includes(wanted)) wanted = 'all'

    if (wanted === 'all') {
        let output = `╭━━〔 *PRECIOUS-MD · PROJECT GALAXY V7* 〕━━╮\n┃ Commands: ${total}\n┃ Prefix: ${prefix}\n╰━━━━━━━━━━━━━━━━━━━━╯\n\n`
        for (const name of names) output += `╭─〔 ${icon(name)} *${name.toUpperCase()}* 〕\n${categories[name].map(cmd => `┃ ✦ ${prefix}${cmd}`).join('\n')}\n╰────────────────────\n\n`
        return m.reply(output.trim())
    }

    if (wanted) {
        const normalized = wanted.replace(/[^a-z0-9 &_-]/g, '').replace(/\s+/g, ' ').trim()
        const category = names.find(name => name.toLowerCase() === normalized) ||
            names.find(name => name.toLowerCase().startsWith(normalized))
        if (!category) return m.reply(`Category not found. Use *${prefix}${menuCommand}* to browse available categories.`)
        const body = `*${categories[category].length} commands in ${category}*\n\n${categories[category].map(cmd => `✦ ${prefix}${cmd}`).join('\n')}`
        return sendButtons(waClient, m, {
            title: `${icon(category)} ${category.toUpperCase()}`,
            body,
            footer: 'PROJECT GALAXY · V7',
            buttons: [
                quickReply('⬅️ Main menu', `${prefix}${menuCommand}`),
                quickReply('📜 Full list', `${prefix}${menuCommand} all`)
            ]
        })
    }

    const body = [
        '╭━━〔 *PRECIOUS-MD · PROJECT GALAXY V7* 〕━━╮',
        `┃ 👤 ${clean(m.pushName || 'User')}`,
        `┃ ⚙️ Mode: ${global.botMode || 'public'}  ·  Prefix: ${prefix}`,
        `┃ ⏱️ Uptime: ${formatUptime(process.uptime())}`,
        `┃ 📚 Commands: ${total}  ·  Categories: ${names.length}`,
        '╰━━━━━━━━━━━━━━━━━━━━╯',
        '',
        'Choose a category below, or open the complete command catalogue.'
    ].join('\n')
    const rows = names.map(name => ({
        title: `${icon(name)} ${name}`.slice(0, 24),
        description: `${categories[name].length} commands`.slice(0, 72),
        rowId: `${prefix}${menuCommand} ${name}`
    }))
    const buttons = [
        listButton('📂 Select category', splitRows(rows)),
        quickReply('📜 Full list', `${prefix}${menuCommand} all`),
        quickReply('🏓 Ping', `${prefix}ping`)
    ]
    const image = fs.existsSync(MENU_IMAGE) ? fs.readFileSync(MENU_IMAGE) : undefined
    return sendButtons(waClient, m, {
        image,
        title: 'PRECIOUS-MD · PROJECT GALAXY',
        footer: 'VERSION 7 · AUTOMATION FIRST',
        body,
        buttons
    })
}

handler.command = ['menu', 'help', 'commands']
handler.category = 'General'
handler.description = 'Interactive V7 command directory with category navigation.'
handler.usage = 'menu [category|all]'
export default handler
