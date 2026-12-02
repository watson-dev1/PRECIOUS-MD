// Heuristic: Baileys-based bots usually produce message ids starting with 3EB0 / BAE5 / NJX / SUPERBOT etc.
const BOT_ID_PREFIXES = ['3EB0', 'BAE5', 'B1E', 'NJX', 'SUPERBOT', 'FELZ', 'WA-BOT']

export function isBotMessage(m, client) {
    const id = String(m?.id || m?.key?.id || '')
    const reasons = []
    if (BOT_ID_PREFIXES.some(prefix => id.startsWith(prefix)) && id.length >= 16) reasons.push(`message id pattern (${id.slice(0, 6)}…)`)
    if (m?.isBaileys) reasons.push('sent through a Baileys-style client')
    return { isBot: reasons.length > 0, reasons, id }
}
