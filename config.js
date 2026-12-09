import { fileURLToPath } from 'url'
import fs from 'fs'
import chalk from 'chalk'
import 'dotenv/config'

global.ownerName = process.env.OWNER_NAME || 'Bot Owner'
global.ownerTitle = process.env.OWNER_TITLE || 'Bot Owner'
global.ownerNumber = (process.env.OWNER_NUMBER || '').replace(/\D/g, '')
global.botName = process.env.BOT_NAME || 'PRECIOUS-MD'
global.repo = process.env.BOT_REPO || 'https://github.com/watson-dev1/PRECIOUS-MD'

global.botMessage = {
    owner: 'This feature is for the Owner only.',
    admin: 'This feature is for group Admins only.',
    group: 'This command can only be used in a group.',
    private: 'This command can only be used in a private chat.',
    isBotAdmin: 'I need to be an admin in this group to do that.'
}
global.stickerPack = {
    packname: 'PRECIOUS-MD',
    author: 'watsonxd'
}

const envBoolean = (name, fallback = false) => {
    const value = process.env[name]?.trim().toLowerCase()
    if (value === undefined || value === '') return fallback
    if (['true', '1', 'yes', 'on'].includes(value)) return true
    if (['false', '0', 'no', 'off'].includes(value)) return false
    return fallback
}

const envEmojis = (name, fallback) => {
    const emojis = process.env[name]
        ?.split(',')
        .map(emoji => emoji.trim())
        .filter(Boolean)
        .slice(0, 20)
    return emojis?.length ? emojis : fallback
}

const envChoice = (name, choices, fallback) => {
    const value = process.env[name]?.trim().toLowerCase()
    return choices.includes(value) ? value : fallback
}

global.settingsDefaults = {
    chatbotMode: envChoice('CHATBOT_MODE', ['off', 'dm', 'group', 'all', 'mention'], 'off'),
    autoReact: envBoolean('AUTO_REACT'),
    autoReactEmojis: envEmojis('AUTO_REACT_EMOJIS', ['❤️‍🔥']),
    autoRead: envBoolean('AUTO_READ'),
    autoRecording: envBoolean('AUTO_RECORDING'),
    autoTyping: envBoolean('AUTO_TYPING'),
    autoRecordType: envBoolean('AUTO_RECORD_TYPE')
}
//
global.AUTO_STATUS_VIEW = envBoolean('AUTO_STATUS_VIEW', true)
global.AUTO_STATUS_REACT = envBoolean('AUTO_STATUS_REACT', true)
global.AUTO_STATUS_REACT_EMOJIS = envEmojis('AUTO_STATUS_REACT_EMOJIS', ['🥰', '🙃', '😙', '🫠', '🥰', '🤪', '🤗'])

const file = fileURLToPath(import.meta.url)
global.session = process.env.SESSION_ID || ''
fs.watchFile(file, () => {
    fs.unwatchFile(file)
    console.log(chalk.redBright(`Update 'config.js'`))
    import(`${file}?update=${Date.now()}`)
})
