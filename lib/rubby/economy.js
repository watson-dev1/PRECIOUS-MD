import { normalizeNumber } from './utils.js'

export const getCleanNumber = value => normalizeNumber(value)
export const formatCurrency = value => `$${Math.floor(Number(value) || 0).toLocaleString('en-US')}`
