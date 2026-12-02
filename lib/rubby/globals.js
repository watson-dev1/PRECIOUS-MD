// Compatibility globals expected by the converted Rubby-style plugins.
// Nothing here overrides a global that PRECIOUS-MD (config.js) already defines.

const API_BASES = {
    kyzz: process.env.KYZZ_API_URL || 'https://api.kyzzz.xyz'
}

function apiKeyFor(name) {
    return process.env[`${String(name).toUpperCase()}_API_KEY`] || global.APIKeys?.[name] || ''
}

if (typeof global.API !== 'function') {
    // global.API('kyzz', '/api/ai/qwen', { prompt }, 'apikey') -> full URL with the API key attached
    global.API = (name, path = '', query = {}, keyParam) => {
        const base = API_BASES[name] || name
        const url = new URL(path, base.endsWith('/') ? base : `${base}/`)
        for (const [key, value] of Object.entries(query || {})) {
            if (value !== undefined && value !== null) url.searchParams.set(key, value)
        }
        if (keyParam) url.searchParams.set(keyParam, apiKeyFor(name))
        return url.toString()
    }
}

global.mess ||= {
    wait: '⏳ Please wait...',
    loading: '⏳ Loading...',
    vip: '💎 This feature is for premium users only.',
    owner: 'This feature is for the Owner only.',
    admin: 'This feature is for group admins only.',
    group: 'This feature can only be used in groups.',
    private: 'This feature can only be used in private chat.'
}

global.namaBot ||= global.botName || 'PRECIOUS-MD'
global.namaOwner ||= global.ownerName || 'Owner'
global.botCreator ||= global.ownerName || 'Owner'
global.author ||= global.ownerName || 'PRECIOUS-MD'
global.packname ||= global.botName || 'PRECIOUS-MD'
global.website ||= 'https://api.kyzzz.xyz'
global.startTime ||= Date.now()

const REACTIONS = { loading: '⏳', success: '✅', error: '❌' }
if (typeof global.react !== 'function') {
    global.react = async (client, m, type) => {
        try {
            const emoji = REACTIONS[type] || type
            await client?.sendMessage(m.chat, { react: { text: String(emoji), key: m.key } })
        } catch {}
    }
}
