import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const databasePath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'database', 'groupsettings.json')

export const defaultGroupSettings = {
    antiLink: 'off',
    antiLinkLimit: 3,
    antiLinkUsers: {},
    antiLinkType: 'all',
    antiLinkAllow: [],
    warns: {},
    warnLimit: 3,
    antiSpam: 'off',
    antiSpamCount: 6,
    antiSpamWindow: 8,
    antiMention: 'off',
    antiMentionLimit: 10,
    schedule: { open: null, close: null },
    birthdays: {},
    antiGroupStatus: 'off',
    antiGroupStatusLimit: 3,
    antiGroupStatusUsers: {},
    antiBot: 'off',
    antiBotLimit: 3,
    antiBotUsers: {},
    antiBadWord: 'off',
    antiBadWordLimit: 3,
    antiBadWordUsers: {},
    badWords: [],
    autoDeleteUsers: [],
    antiGroupEvents: false,
    welcome: false,
    goodbye: false,
    welcomeMessage: 'Welcome {user} to *{group}*!\n\nMembers: *{count}*',
    goodbyeMessage: 'Goodbye {user} from *{group}*.'
}

let cache = null
let cachedMtime = 0

function readAll() {
    try {
        const { mtimeMs } = fs.statSync(databasePath)
        if (!cache || mtimeMs !== cachedMtime) {
            const data = JSON.parse(fs.readFileSync(databasePath, 'utf-8'))
            cache = data && typeof data === 'object' && !Array.isArray(data) ? data : {}
            cachedMtime = mtimeMs
        }
    } catch {
        if (!cache) cache = {}
    }
    return cache
}

function writeAll(settings) {
    fs.writeFileSync(databasePath, JSON.stringify(settings, null, 2))
    cache = settings
    cachedMtime = fs.statSync(databasePath).mtimeMs
}

export function getGroupSettings(chat) {
    return { ...defaultGroupSettings, ...(readAll()[chat] || {}) }
}

export function getAllGroupSettings() {
    return Object.fromEntries(Object.entries(readAll()).map(([chat, value]) => [chat, { ...defaultGroupSettings, ...value }]))
}

export function updateGroupSettings(chat, changes) {
    const all = readAll()
    all[chat] = { ...defaultGroupSettings, ...(all[chat] || {}), ...changes }
    writeAll(all)
    return all[chat]
}

export function formatGroupTemplate(template, { jid, group, count, name, number, description, bio }) {
    const values = {
        user: jid ? `@${jid.split('@')[0]}` : String(name || 'new member'),
        group: group || 'this group',
        count: String(count ?? 0),
        name: name || 'new member',
        number: number || (jid ? jid.split('@')[0] : ''),
        bio: description || bio || 'No group description set',
        description: description || bio || 'No group description set'
    }
    return String(template || '')
        .replace(/\{(user|group|count|name|number|bio|description)\}|@(user|group|count|name|number|bio|description)\b/g, (_, braceKey, mentionKey) => values[braceKey || mentionKey])
}
