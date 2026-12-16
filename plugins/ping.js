const formatDuration = seconds => {
    const total = Math.max(0, Math.floor(Number(seconds) || 0))
    const units = [
        ['d', Math.floor(total / 86400)],
        ['h', Math.floor((total % 86400) / 3600)],
        ['m', Math.floor((total % 3600) / 60)],
        ['s', total % 60]
    ]
    return units.filter(([, value], index) => value || index === 3).map(([unit, value]) => `${value}${unit}`).join(' ')
}

const mb = value => `${(value / 1048576).toFixed(1)} MB`

const handler = async (m, { waClient }) => {
    if (!waClient?.user?.id) return m.reply('❌ PRECIOUS-MD is not connected yet. Try again shortly.')

    const receivedAt = Number(m.messageTimestamp) > 0
        ? Number(m.messageTimestamp) * 1000
        : null
    const processingMs = receivedAt ? Math.max(0, Date.now() - receivedAt) : null
    const started = process.hrtime.bigint()
    const memory = process.memoryUsage()
    const uptime = process.uptime()
    const heapPercent = memory.heapTotal ? (memory.heapUsed / memory.heapTotal) * 100 : 0
    const latencyLabel = processingMs === null ? 'Unavailable' : `${processingMs} ms`
    const health = processingMs === null ? '🟡 Basic' : processingMs < 1000 ? '🟢 Responsive' : processingMs < 3000 ? '🟡 Delayed' : '🔴 Slow'
    const elapsed = Number(process.hrtime.bigint() - started) / 1e6

    const report = [
        '╭━━〔 *PRECIOUS-MD · GALAXY V7* 〕━━╮',
        '┃ 🏓 *PONG — SYSTEM DIAGNOSTICS*',
        '┣━━━━━━━━━━━━━━━━━━━━',
        `┃ ${health} Status: *Online*`,
        `┃ ⚡ Message age: *${latencyLabel}*`,
        `┃ 🧪 Diagnostic time: *${elapsed.toFixed(2)} ms*`,
        `┃ ⏱️ Uptime: *${formatDuration(uptime)}*`,
        `┃ 🧠 RAM: *${mb(memory.rss)} RSS*`,
        `┃ 📦 Heap: *${mb(memory.heapUsed)} / ${mb(memory.heapTotal)}* (${heapPercent.toFixed(1)}%)`,
        `┃ ⚙️ Runtime: *Node ${process.version}*`,
        `┃ 🔤 Prefix: *${global.prefix || '.'}*`,
        '╰━━━━━━━━━━━━━━━━━━━━',
        '> PROJECT GALAXY · V7'
    ].join('\n')

    try { await m.reply(report) }
    catch (error) {
        console.error('[PING] Reply failed:', error?.message || error)
        try { await waClient.sendMessage(m.chat, { text: report }, { quoted: m }) }
        catch (fallbackError) { console.error('[PING] Fallback failed:', fallbackError?.message || fallbackError) }
    }
}

handler.command = ['ping', 'speed']
handler.category = 'General'
handler.description = 'Show connection state, message age, uptime and process memory.'
handler.usage = 'ping'
handler.ownerBypassAdmin = true
export default handler
