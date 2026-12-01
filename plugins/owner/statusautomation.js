import { getFeature, setFeature } from '../../lib/featurestore.js'

const parseSwitch = value => ({ on: true, enable: true, enabled: true, off: false, disable: false, disabled: false }[String(value || '').toLowerCase()])

async function handler(m, { command, args }) {
    const key = command === 'statusview' ? 'autoStatusView' : 'autoStatusReact'
    const configKey = command === 'statusview' ? 'AUTO_STATUS_VIEW' : 'AUTO_STATUS_REACT'
    const label = command === 'statusview' ? 'Automatic status viewing' : 'Automatic status reactions'
    const fallback = global[configKey] === true
    const current = getFeature(key, fallback) === true
    if (!args[0]) return m.reply(`${label}: *${current ? 'ON' : 'OFF'}*\nUse: ${global.prefix || '.'}${command} on|off`)
    const next = parseSwitch(args[0])
    if (next === undefined) return m.reply(`Use: ${global.prefix || '.'}${command} on|off`)
    setFeature(key, next)
    return m.reply(`${label} is now *${next ? 'ON' : 'OFF'}*.`)
}

handler.command = ['statusview', 'statusreact']
handler.category = 'Owner'
handler.description = 'Enable or disable automatic WhatsApp status viewing and reactions.'
handler.owner = true
handler.ownerBypassAdmin = true
export default handler
