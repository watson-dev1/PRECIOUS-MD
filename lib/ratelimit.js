import { getFeature } from './featurestore.js'

const recent = new Map()    // sender -> timestamps
const lastRun = new Map()   // sender:command -> ts
const blocked = new Map()   // sender -> until
const notified = new Set()

const MIN_GAP_MS = 800
const BURST_WINDOW_MS = 15000
const BURST_MAX = 10
const BLOCK_MS = 45000
const MAX_TRACKED_SENDERS = 5000
const MAX_TRACKED_COMMANDS = 10000
const HEAVY = new Set([
    'play', 'playaudio', 'playvideo', 'playdoc', 'ytmp3', 'yta', 'ytmp4', 'video', 'ai', 'deepseek', 'imagine',
    'tiktok', 'ig', 'igdl', 'facebook', 'fb', 'twitter', 'terabox', 'mediafire', 'apk', 'hdimage', 'tts', 'broadcast'
])
let calls = 0
function prune(now) {
    // Expire idle and blocked entries incrementally; avoid clearing the whole defense table at once.
    for (const [sender, times] of recent) if (!times.length || now - times[times.length - 1] > BURST_WINDOW_MS * 2) recent.delete(sender)
    for (const [sender, until] of blocked) if (until <= now) { blocked.delete(sender); notified.delete(sender) }
    for (const [key, at] of lastRun) if (now - at > 24 * 60 * 60 * 1000) lastRun.delete(key)
    while (recent.size > MAX_TRACKED_SENDERS) recent.delete(recent.keys().next().value)
    while (blocked.size > MAX_TRACKED_SENDERS) { const key = blocked.keys().next().value; blocked.delete(key); notified.delete(key) }
    while (lastRun.size > MAX_TRACKED_COMMANDS) lastRun.delete(lastRun.keys().next().value)
}

export function checkRate(m, command, handler) {
    if (!getFeature('rateLimit', true)) return { limited: false }
    if (m.isOwner || m.fromMe) return { limited: false }
    const sender = m.sender || m.chat
    const now = Date.now()
    if ((++calls & 127) === 0) prune(now)
    const until = blocked.get(sender) || 0
    if (until > now) {
        const first = !notified.has(sender)
        notified.add(sender)
        return { limited: true, notify: false, silent: !first, wait: Math.ceil((until - now) / 1000) }
    }
    if (until) { blocked.delete(sender); notified.delete(sender) }
    const list = (recent.get(sender) || []).filter(t => now - t < BURST_WINDOW_MS)
    list.push(now)
    recent.set(sender, list)
    if (list.length > BURST_MAX) {
        blocked.set(sender, now + BLOCK_MS)
        recent.delete(sender)
        notified.add(sender)
        return { limited: true, notify: true, wait: Math.ceil(BLOCK_MS / 1000) }
    }
    const key = `${sender}:${command}`
    const cooldown = Number(handler?.cooldown) || (HEAVY.has(command) ? 8 : 0)
    const gap = Math.max(MIN_GAP_MS, cooldown * 1000)
    const last = lastRun.get(key) || 0
    if (now - last < gap) return { limited: true, notify: cooldown > 0 && now - last > 1500, wait: Math.ceil((gap - (now - last)) / 1000) }
    lastRun.set(key, now)
    if (recent.size > MAX_TRACKED_SENDERS || blocked.size > MAX_TRACKED_SENDERS || lastRun.size > MAX_TRACKED_COMMANDS) prune(now)
    return { limited: false }
}
