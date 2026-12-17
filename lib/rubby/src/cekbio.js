import fs from "node:fs"
import os from "node:os"
import path from "node:path"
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

export function createProgressBar(done, total, width = 10) {
    const ratio = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0
    const filled = Math.round(ratio * width)
    return `[${'█'.repeat(filled)}${'░'.repeat(width - filled)}] ${Math.round(ratio * 100)}%`
}

/** Writes a plain-text report to the temp folder and returns its path. */
export function createBioResultFile(results = [], total = results.length, source = 'Input') {
    const registered = results.filter(r => r.registered)
    const lines = [
        'PRECIOUS-MD • CEK BIO RESULT',
        `Source: ${source}`,
        `Total: ${total} | Registered: ${registered.length} | Not registered: ${results.length - registered.length}`,
        '='.repeat(40), ''
    ]
    for (const r of results) {
        if (r.error) lines.push(`${r.number} — error while checking`)
        else if (!r.registered) lines.push(`${r.number} — not registered`)
        else lines.push(`${r.number} — ${r.bio ? `"${String(r.bio).replace(/\s+/g, ' ')}"` : '(no bio)'}${r.setAt ? ` | set ${new Date(r.setAt).toISOString().slice(0, 10)}` : ''}${r.metaBusiness ? ' | business' : ''}`)
    }
    const dir = path.join(os.tmpdir(), 'precious-md')
    fs.mkdirSync(dir, { recursive: true })
    const file = path.join(dir, `cekbio_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.txt`)
    fs.writeFileSync(file, lines.join('\n'))
    return file
}

/** Extracts phone-number-like strings from a TXT, CSV or XLSX buffer. */
export async function parseNumbersFromBuffer(buffer, fileName = 'file.txt') {
    const ext = String(fileName).toLowerCase().split('.').pop()
    let text = ''
    if (ext === 'xlsx') {
        const { default: JSZip } = await import('jszip')
        const zip = await JSZip.loadAsync(buffer)
        const strings = await zip.file('xl/sharedStrings.xml')?.async('string')
        const sheet = await zip.file('xl/worksheets/sheet1.xml')?.async('string')
        if (strings) text += (strings.match(/<t[^>]*>([^<]*)<\/t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('\n') + '\n'
        if (sheet) text += (sheet.match(/<v>([^<]*)<\/v>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('\n')
    } else text = Buffer.from(buffer).toString('utf8')
    const found = text.match(/\+?\d[\d\s().-]{6,}\d/g) || []
    return [...new Set(found.map(x => x.replace(/\D/g, '')).filter(x => x.length >= 7))]
}
