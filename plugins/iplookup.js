import net from 'node:net'
import axios from 'axios'
import { rubby } from '../lib/rubby/compat.js'

const handler = async (m, { text, usedPrefix, command, reply }) => {
  const ip = String(text || '').trim().replace(/^https?:\/\//i, '').split('/')[0]
  if (!ip) return reply(`🔎 *IP lookup*\nUse: ${usedPrefix + command} 8.8.8.8`)
  if (!net.isIP(ip)) return reply('Enter a valid IPv4 or IPv6 address.')
  try {
    const { data: d } = await axios.get(`https://ipwho.is/${encodeURIComponent(ip)}`, { timeout: 12000 })
    if (!d?.success) return reply(`No location data found for ${ip}.`)
    return reply(`🌐 *IP lookup: ${d.ip || ip}*\n\nCountry: ${d.flag?.emoji || ''} ${d.country || '-'} (${d.country_code || '-'})\nRegion: ${d.region || '-'}\nCity: ${d.city || '-'}\nPostal: ${d.postal || '-'}\nCoordinates: ${d.latitude ?? '-'}, ${d.longitude ?? '-'}\nTimezone: ${d.timezone?.id || '-'}\nISP: ${d.connection?.isp || '-'}\nOrganization: ${d.connection?.org || '-'}\nASN: ${d.connection?.asn || '-'}`)
  } catch (error) {
    console.error('[IP LOOKUP]', error?.message || error)
    return reply(`Could not retrieve IP details: ${error?.message || 'service unavailable'}`)
  }
}
handler.help = ['iplookup <ip>']
handler.tags = ['tools']
handler.command = ['cekip', 'whoisip']
handler.limit = true
handler.register = true
export default rubby(handler, { command: [], category: 'Tools' })
