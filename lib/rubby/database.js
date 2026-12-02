import { openStore } from '../featurestore.js'
import { getAccount, saveEconomy } from '../economy.js'

// Small JSON database replacing Rubby's lib/database.js (users, groups, chats, disabled plugins).
const store = () => openStore('rubby', { users: {}, groups: {}, chats: {}, disabledPlugins: [] })
const numberOf = value => String(value || '').split('@')[0].split(':')[0].replace(/\D/g, '')
const jidOf = value => (String(value || '').includes('@') ? String(value) : `${numberOf(value)}@s.whatsapp.net`)

const USER_DEFAULTS = { exp: 0, limit: 0, banned: false, registered: true, health: 100 }

function userView(raw, id) {
    const account = getAccount(jidOf(id))
    // `balance` is the PRECIOUS-MD economy wallet, so games share one balance with .daily / .work
    return new Proxy(raw, {
        get(target, key) { return key === 'balance' ? account.wallet : target[key] },
        set(target, key, value) {
            if (key === 'balance') { account.wallet = Number(value) || 0; saveEconomy() } else target[key] = value
            return true
        }
    })
}

export const databaseApi = {
    save() { store().save() },
    get() { return store().data },
    getUser(id) {
        const key = numberOf(id)
        const users = store().data.users
        users[key] ||= structuredClone(USER_DEFAULTS)
        for (const [k, v] of Object.entries(USER_DEFAULTS)) if (users[key][k] === undefined) users[key][k] = v
        return userView(users[key], id)
    },
    updateUser(id, patch = {}) {
        const user = databaseApi.getUser(id)
        Object.assign(user, patch)
        store().save()
        return user
    },
    setBalance(id, amount) { databaseApi.updateUser(id, { balance: Math.max(0, Number(amount) || 0) }) },
    addBalance(id, amount) { const u = databaseApi.getUser(id); u.balance = Math.max(0, (u.balance || 0) + Number(amount || 0)); store().save(); return u.balance },
    addExp(id, amount) { const u = databaseApi.getUser(id); u.exp = (u.exp || 0) + Number(amount || 0); store().save(); return u.exp },
    setLimit(id, amount) { databaseApi.updateUser(id, { limit: Number(amount) || 0 }) },
    addLimit(id, amount) { const u = databaseApi.getUser(id); u.limit = (u.limit || 0) + Number(amount || 0); store().save(); return u.limit },
    getGroup(id) {
        const groups = store().data.groups
        return (groups[id] ||= { welcome: false, goodbye: false, antilink: false, antilinkwa: false, antilinkall: false })
    },
    setGroup(id, patch = {}) {
        const group = databaseApi.getGroup(id)
        Object.assign(group, patch)
        store().save()
        return group
    },
    getChat(id) { const chats = store().data.chats; return (chats[id] ||= { isBanned: false }) },
    setChat(id, patch = {}) { Object.assign(databaseApi.getChat(id), patch); store().save() },
    getDisabledPlugins() { return store().data.disabledPlugins },
    setDisabledPlugins(list) { store().data.disabledPlugins = list; store().save() }
}

export default databaseApi
