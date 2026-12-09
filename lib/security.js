import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const policyPath = path.join(root, 'database', 'permissions.json')
const auditPath = path.join(root, 'database', 'security-audit.jsonl')
const roles = new Set(['public', 'admin', 'owner'])

function readPolicies() {
    try {
        const parsed = JSON.parse(fs.readFileSync(policyPath, 'utf8'))
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    } catch { return {} }
}

export function getPermissionOverrides() { return readPolicies() }

export function setPermissionOverride(command, role) {
    const key = String(command || '').trim().toLowerCase()
    if (!/^[a-z0-9_-]{1,48}$/.test(key)) throw new Error('Invalid command name.')
    if (!roles.has(role)) throw new Error('Role must be public, admin, or owner.')
    const policies = readPolicies()
    policies[key] = { role, updatedAt: new Date().toISOString() }
    fs.mkdirSync(path.dirname(policyPath), { recursive: true })
    const temp = `${policyPath}.tmp`
    fs.writeFileSync(temp, JSON.stringify(policies, null, 2), { mode: 0o600 })
    fs.renameSync(temp, policyPath)
    return policies[key]
}

export function getPermissionFor(command) {
    const key = String(command || '').trim().toLowerCase()
    return readPolicies()[key]?.role || null
}

export function auditSecurityEvent(event, details = {}) {
    const row = {
        at: new Date().toISOString(),
        event: String(event || 'unknown').slice(0, 80),
        ...details
    }
    try {
        fs.mkdirSync(path.dirname(auditPath), { recursive: true })
        fs.appendFileSync(auditPath, `${JSON.stringify(row)}\n`, { mode: 0o600 })
        // Bound the file on disk while retaining the most recent 2,000 records.
        const stat = fs.statSync(auditPath)
        if (stat.size > 2 * 1024 * 1024) {
            const lines = fs.readFileSync(auditPath, 'utf8').trim().split('\n').slice(-2000)
            fs.writeFileSync(auditPath, `${lines.join('\n')}\n`, { mode: 0o600 })
        }
    } catch (error) {
        console.error('[SECURITY] Audit write failed:', error.message)
    }
}

export function getSecurityAudit(limit = 100) {
    try {
        const rows = fs.readFileSync(auditPath, 'utf8').trim().split('\n').filter(Boolean)
        return rows.slice(-Math.max(1, Math.min(500, Number(limit) || 100))).reverse().map(line => {
            try { return JSON.parse(line) } catch { return null }
        }).filter(Boolean)
    } catch { return [] }
}

export function roleAllows(role, isOwner, isAdmin) {
    if (isOwner) return true
    if (role === 'owner') return false
    if (role === 'admin') return Boolean(isAdmin)
    return true
}
