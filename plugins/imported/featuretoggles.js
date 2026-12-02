import { isEnabled, setEnabled } from '../../lib/imported-settings.js'

const FEATURES = {
    antifake: { label: 'Anti Fake Numbers', group: true, note: 'Set ANTIFAKE_USERS (comma-separated number prefixes, e.g. 1,92,212) in your environment.' },
    anticmds: { label: 'Anti Commands', group: true, note: 'Removes non-admins who start a message with a blocked command from other bots.' },
    autosticker: { label: 'Auto Sticker', group: false, note: 'Converts every image / short video sent in this chat into a sticker.' },
    autodetect: { label: 'Auto Detect', group: true, note: 'Announces group setting, admin and description changes.' },
    autobio: { label: 'Auto Bio', group: false, owner: true, note: 'Keeps the bot bio updated with its uptime.' }
}

let handler = async (m, { command, args, prefix }) => {
    const feature = FEATURES[command]
    const mode = String(args[0] || '').toLowerCase()
    const current = isEnabled(command, m.chat)

    if (!['on', 'off'].includes(mode)) {
        return m.reply(`*${feature.label}*\nStatus: ${current ? 'ON ✅' : 'OFF ❌'}\n\n${feature.note}\n\nUse: ${prefix}${command} on | off`)
    }
    if (feature.owner && !m.isOwner) return m.reply(global.botMessage?.owner || 'This feature is for the Owner only.')
    if (feature.group && !m.isGroup) return m.reply(global.botMessage?.group || 'This feature can only be used in groups.')
    if (m.isGroup && !feature.owner && !m.isAdmin && !m.isOwner) return m.reply(global.botMessage?.admin || 'This feature is for group admins only.')

    setEnabled(command, m.chat, mode === 'on')
    return m.reply(`✅ *${feature.label}* is now *${mode.toUpperCase()}*${command === 'autobio' ? '' : ' in this chat'}.`)
}
handler.command = Object.keys(FEATURES)
handler.help = Object.keys(FEATURES).map(name => `${name} on|off`)
export default handler
