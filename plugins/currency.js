import { rubby } from '../lib/rubby/compat.js'
import { convertCurrency, getExchangeRates } from '../lib/exchange-rates.js'

const POPULAR_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' }, { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' }, { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾' }, { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' }, { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦' },
  { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' }
]
const format = (value, digits = 2) => Number(value).toLocaleString('en-US', { maximumFractionDigits: digits })

const handler = async (m, { args, usedPrefix, command, reply }) => {
  try {
    if (!args.length) {
      await reply('⏳ Loading current exchange rates…')
      const data = await getExchangeRates('USD')
      const idr = Number(data.rates.IDR)
      const lines = POPULAR_CURRENCIES.map(c => {
        const perUsd = Number(data.rates[c.code])
        const toIdr = idr / perUsd
        return `${c.flag} *1 ${c.code}* (${c.name}): Rp ${Math.round(toIdr).toLocaleString('id-ID')}`
      })
      return reply(`💱 *Currency rates to IDR*\n\n${lines.join('\n')}\n\nUpdated: ${data.time_last_update_utc}\n\nUse: ${usedPrefix + command} 100 USD IDR`)
    }

    let amount = 1, from = 'USD', to = 'IDR'
    if (args.length === 1) from = args[0].toUpperCase()
    else if (args.length === 2 && Number.isFinite(Number(args[0]))) { amount = Number(args[0]); from = args[1].toUpperCase() }
    else if (args.length >= 2) {
      if (Number.isFinite(Number(args[0]))) { amount = Number(args[0]); from = args[1].toUpperCase(); to = (args[2] || 'IDR').toUpperCase() }
      else { from = args[0].toUpperCase(); to = args[1].toUpperCase() }
    }
    const result = await convertCurrency(amount, from, to)
    return reply(`💱 *Currency conversion*\n\n${format(result.amount)} ${result.from} = *${format(result.result)} ${result.to}*\nRate: 1 ${result.from} = ${format(result.rate, 6)} ${result.to}\nUpdated: ${result.updated}`)
  } catch (error) {
    console.error('[CURRENCY]', error?.message || error)
    return reply(`Could not retrieve exchange rates: ${error?.message || 'service unavailable'}`)
  }
}
handler.help = ['currency <amount> <from> <to>']
handler.tags = ['tools']
handler.command = ['currency']
handler.limit = true
handler.register = true
export default rubby(handler, { command: [], category: 'Tools' })
