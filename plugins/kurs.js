import { rubby } from '../lib/rubby/compat.js'
import { convertCurrency, getExchangeRates } from '../lib/exchange-rates.js'

const POPULAR_CURRENCIES = ['USD', 'EUR', 'SGD', 'JPY', 'MYR', 'GBP', 'AUD', 'SAR', 'CNY']
const handler = async (m, { args, usedPrefix, command, reply }) => {
  try {
    if (!args.length) {
      await reply('⏳ Loading current exchange rates…')
      const data = await getExchangeRates('USD')
      const idr = Number(data.rates.IDR)
      const lines = POPULAR_CURRENCIES.map(code => `• 1 ${code} = Rp ${Math.round(idr / Number(data.rates[code])).toLocaleString('id-ID')}`)
      return reply(`💱 *Live exchange rates to IDR*\n\n${lines.join('\n')}\n\nUpdated: ${data.time_last_update_utc}\nUse ${usedPrefix + command} USD to check another currency.`)
    }
    const code = args[0].toUpperCase()
    const result = await convertCurrency(1, code, 'IDR')
    return reply(`💱 *Exchange rate*\n1 ${code} = *Rp ${Math.round(result.result).toLocaleString('id-ID')}*\nUpdated: ${result.updated}`)
  } catch (error) {
    console.error('[KURS]', error?.message || error)
    return reply(`Could not retrieve exchange rates: ${error?.message || 'service unavailable'}`)
  }
}
handler.help = ['kurs [currency]']
handler.tags = ['tools']
handler.command = ['kurs']
handler.limit = true
handler.register = true
export default rubby(handler, { command: [], category: 'Tools' })
