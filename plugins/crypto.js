import axios from 'axios'
import { rubby } from '../lib/rubby/compat.js'

const TOP_COINS = [
  { code: 'BTC', name: 'Bitcoin', icon: '₿' }, { code: 'ETH', name: 'Ethereum', icon: '🔷' },
  { code: 'SOL', name: 'Solana', icon: '🟣' }, { code: 'BNB', name: 'BNB', icon: '🟡' },
  { code: 'DOGE', name: 'Dogecoin', icon: '🐕' }
]
async function ratesFor(code) {
  let data
  try { data = (await axios.get(`https://api.coinbase.com/v2/exchange-rates?currency=${encodeURIComponent(code)}`, { timeout: 12000 })).data }
  catch (error) { throw new Error(`Crypto price service request failed: ${error.response?.status || error.code || error.message}`) }
  const rates = data?.data?.rates
  if (!rates?.USD || !rates?.IDR) throw new Error(`No price data found for ${code}.`)
  return { usd: Number(rates.USD), idr: Number(rates.IDR) }
}
const money = (amount, currency) => new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: currency === 'IDR' ? 0 : 2 }).format(amount)

const handler = async (m, { args, text, usedPrefix, command, reply }) => {
  const input = (args[0] || text || '').toUpperCase().trim()
  try {
    if (input) {
      const price = await ratesFor(input)
      return reply(`🪙 *${input} spot price*\n1 ${input} = ${money(price.usd, 'USD')}\n1 ${input} = ${money(price.idr, 'IDR')}\n\nSource: Coinbase exchange rates. Prices are indicative spot rates.`)
    }
    const results = await Promise.all(TOP_COINS.map(async coin => {
      try { const p = await ratesFor(coin.code); return `${coin.icon} *${coin.name} (${coin.code})*\n  ${money(p.usd, 'USD')}  |  ${money(p.idr, 'IDR')}` }
      catch { return `${coin.icon} *${coin.name} (${coin.code})*\n  Price unavailable` }
    }))
    return reply(`🪙 *Crypto spot prices*\n\n${results.join('\n\n')}\n\nUse ${usedPrefix + command} BTC for another symbol. Source: Coinbase.`)
  } catch (error) {
    console.error('[CRYPTO]', error?.message || error)
    return reply(`Could not retrieve crypto prices: ${error?.message || 'service unavailable'}`)
  }
}
handler.help = ['crypto [symbol]']
handler.tags = ['tools']
handler.command = ['crypto']
handler.limit = true
handler.register = true
export default rubby(handler, { command: [], category: 'Tools' })
