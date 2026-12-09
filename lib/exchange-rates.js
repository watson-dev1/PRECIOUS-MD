import axios from 'axios'

const ENDPOINT = 'https://open.er-api.com/v6/latest/'
const CODE = /^[A-Z]{3}$/
const cache = new Map()
const CACHE_TTL = 10 * 60 * 1000

export async function getExchangeRates(base) {
  const currency = String(base || '').toUpperCase()
  if (!CODE.test(currency)) throw new Error('Currency codes must be three letters, such as USD or ZAR.')
  const cached = cache.get(currency)
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.data

  let data
  try {
    const response = await axios.get(`${ENDPOINT}${encodeURIComponent(currency)}`, { timeout: 12000 })
    data = response.data
  } catch (error) {
    throw new Error(`Exchange-rate service request failed: ${error.response?.status || error.code || error.message}`)
  }
  if (data?.result !== 'success' || !data?.rates || typeof data.rates !== 'object') {
    throw new Error('The exchange-rate service returned invalid data.')
  }
  cache.set(currency, { at: Date.now(), data })
  return data
}

export async function convertCurrency(amount, from, to) {
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) throw new Error('Amount must be a positive number.')
  const source = String(from || '').toUpperCase()
  const target = String(to || '').toUpperCase()
  const data = await getExchangeRates(source)
  const rate = Number(data.rates[target])
  if (!Number.isFinite(rate) || rate <= 0) throw new Error(`Currency ${target} is not available.`)
  return {
    amount: value,
    from: source,
    to: target,
    rate,
    result: value * rate,
    updated: data.time_last_update_utc || 'Unknown'
  }
}
