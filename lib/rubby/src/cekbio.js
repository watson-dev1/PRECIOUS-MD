// Helpers for the bio checking tools (.cekbio etc.)
export function getJamPercentage(bio, setAt, metaBusiness = false) {
    let score = 50
    const text = String(bio || '')
    if (!text) score -= 25
    if (text.length > 40) score += 10
    if (/https?:\/\//i.test(text)) score += 5
    if (metaBusiness) score += 15
    const stamp = setAt ? new Date(setAt).getTime() : 0
    if (stamp && Date.now() - stamp > 30 * 86400000) score += 10
    return Math.max(0, Math.min(100, score))
}

export async function checkMetaBusiness(client, jid) {
    try {
        const profile = await client.getBusinessProfile(jid)
        return Boolean(profile)
    } catch { return false }
}
