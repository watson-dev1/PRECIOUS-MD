import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios'

const handler = async (m, { text }) => {
  if (!text || !text.includes('|')) {
    return m.reply(
      `📍 *ESTIMASI JARAK KOTA* 🎀\n\n` +
      `Usage Format:\n` +
      `• *.jarak asal | tujuan*\n\n` +
      `Example:\n` +
      `• *.jarak Jakarta | Bandung*\n` +
      `• *.jarak Surabaya | Yogyakarta*`
    )
  }

  const [from, to] = text.split('|').map(s => s.trim())
  if (!from || !to) return m.reply('❌ enter name kota asal and kota tujuan with correct!')

  await m.reply(`⏳ Menghitung estimasi rute from *${from}* to *${to}*...`)

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(from)}`
    const urlTo = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(to)}`

    const [res1, res2] = await Promise.all([
      axios.get(url, { headers: { 'User-Agent': 'RubbyBot/1.0' }, timeout: 10000 }),
      axios.get(urlTo, { headers: { 'User-Agent': 'RubbyBot/1.0' }, timeout: 10000 })
    ])

    if (!res1.data?.[0] || !res2.data?.[0]) {
      return m.reply('❌ one of or second kota not found in peta!')
    }

    const lat1 = parseFloat(res1.data[0].lat)
    const lon1 = parseFloat(res1.data[0].lon)
    const lat2 = parseFloat(res2.data[0].lat)
    const lon2 = parseFloat(res2.data[0].lon)

    // Haversine formula
    const R = 6371 // radius bumi in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const d = Math.round(R * c)
    const estHours = (d / 60).toFixed(1)

    await m.reply(
      `╭─── ୨୧ ESTIMASI JARAK ୨୧ ───╮\n` +
      `│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა rute perjalanan!\n` +
      `╰────────────────────────────╯\n\n` +
      `🚩 Asal     : *${res1.data[0].display_name.split(',')[0]}*\n` +
      `🏁 Tujuan   : *${res2.data[0].display_name.split(',')[0]}*\n` +
      `📏 Jarak    : *± ${d.toLocaleString('id-ID')} km* (garis lurus)\n` +
      `🚗 Estimasi : *± ${estHours} hour perjalanan darat*\n\n` +
      `꒰ა ♡ ໒꒱ happy bepergian with aman!`
    )
  } catch (e) {
    await m.reply(`❌ occurred kendala saat fetching data jarak: ${e.message}`)
  }
}

handler.help = ['jarak <asal | tujuan>']
handler.tags = ['tools']
handler.command =["jarak", "hitungjarak"]

export default rubby(handler, { command:[], category: "Tools" })
