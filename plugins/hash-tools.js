import { createHash, getHashes } from 'node:crypto'
import { rubby } from '../lib/rubby/compat.js'

const handler = async (m, { text, usedPrefix, command, reply }) => {
  if (!text?.trim()) return reply(`🔐 *Local hash generator*\n\nUse: ${usedPrefix + command} <text>\nOr: ${usedPrefix + command} sha256 | <text>\nSupported: md5, sha1, sha256, sha512, ripemd160`)
  let algorithm = 'md5'
  let value = text.trim()
  if (value.includes('|')) {
    const [candidate, ...rest] = value.split('|')
    algorithm = candidate.trim().toLowerCase()
    value = rest.join('|').trim()
  }
  if (!getHashes().includes(algorithm) || !value) return reply('Unsupported hash algorithm or empty input. Try md5, sha1, sha256, sha512, or ripemd160.')
  try {
    const digest = createHash(algorithm).update(value, 'utf8').digest('hex')
    return reply(`🔐 *Hash result*\nAlgorithm: ${algorithm}\nInput: ${value}\nDigest: \`${digest}\``)
  } catch (error) { return reply(`Could not generate hash: ${error.message}`) }
}
handler.help = ['hasher <text>', 'hasher <algorithm> | <text>']
handler.tags = ['tools']
handler.command = ['hasher']
handler.limit = true
handler.register = true
export default rubby(handler, { command: [], category: 'Tools' })
