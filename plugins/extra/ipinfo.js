let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    if (!/^[\w.:-]+$/.test(input)) return m.reply(`Use: ${prefix}${command} 8.8.8.8`)
    try {
        const r = await fetch(`http://ip-api.com/json/${encodeURIComponent(input)}?fields=status,message,country,regionName,city,isp,org,timezone,query`, { signal: AbortSignal.timeout(15000) })
        const d = await r.json()
        if (d.status !== 'success') return m.reply(`Lookup failed: ${d.message || 'unknown error'}`)
        return m.reply(`🌐 *${d.query}*\nCountry: ${d.country}\nRegion: ${d.regionName}\nCity: ${d.city}\nISP: ${d.isp}\nOrg: ${d.org || '-'}\nTime zone: ${d.timezone}`)
    } catch { return m.reply('Could not reach the lookup service. Try again later.') }
}

handler.help = ['ipinfo <ip or domain>']
handler.command = ['ipinfo', 'iplookup']
handler.category = 'Extra Tools'
export default handler
