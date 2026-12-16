import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

const VALID_STATES = new Set(['queued', 'running', 'completed', 'failed', 'cancelled'])

/** Small durable task registry. It stores metadata only; handlers remain in code. */
export class AutomationStore {
  constructor(filePath) {
    if (!filePath) throw new TypeError('A task-store file path is required')
    this.filePath = path.resolve(filePath)
    this.tasks = new Map()
    this.idempotency = new Map()
    this.loaded = false
    this.writeChain = Promise.resolve()
  }

  async load() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true })
    let data
    try { data = JSON.parse(await fs.readFile(this.filePath, 'utf8')) }
    catch (error) {
      if (error.code !== 'ENOENT') throw new Error(`Automation store is invalid: ${error.message}`)
      data = { version: 1, tasks: [] }
    }
    if (data.version !== 1 || !Array.isArray(data.tasks)) throw new Error('Unsupported automation store format')
    this.tasks = new Map()
    this.idempotency = new Map()
    for (const task of data.tasks) {
      if (!task?.id || !VALID_STATES.has(task.state)) continue
      // A process may have stopped while a task was running. Requeue it safely.
      if (task.state === 'running') task.state = 'queued'
      this.tasks.set(task.id, task)
      if (task.idempotencyKey) this.idempotency.set(task.idempotencyKey, task.id)
    }
    this.loaded = true
    await this.#persist()
    return this
  }

  async enqueue({ type, payload = {}, runAt = Date.now(), idempotencyKey = null, createdBy = null, maxAttempts = 3 }) {
    this.#assertLoaded()
    if (typeof type !== 'string' || !/^[a-z][a-z0-9_.-]{1,79}$/i.test(type)) throw new TypeError('Task type must be a valid identifier')
    if (!Number.isFinite(Number(runAt))) throw new TypeError('runAt must be a timestamp')
    if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 10) throw new RangeError('maxAttempts must be between 1 and 10')
    if (idempotencyKey && this.idempotency.has(idempotencyKey)) return this.get(this.idempotency.get(idempotencyKey))
    const now = Date.now()
    const task = {
      id: randomUUID(), type, payload, runAt: Number(runAt), state: 'queued',
      attempts: 0, maxAttempts, idempotencyKey, createdBy,
      createdAt: now, updatedAt: now, lastError: null, completedAt: null
    }
    this.tasks.set(task.id, task)
    if (idempotencyKey) this.idempotency.set(idempotencyKey, task.id)
    await this.#persist()
    return structuredClone(task)
  }

  get(id) { const task = this.tasks.get(id); return task ? structuredClone(task) : null }
  list({ state, type, limit = 100 } = {}) {
    const safeLimit = Math.max(1, Math.min(500, Number(limit) || 100))
    return [...this.tasks.values()]
      .filter(task => (!state || task.state === state) && (!type || task.type === type))
      .sort((a, b) => a.runAt - b.runAt)
      .slice(0, safeLimit).map(task => structuredClone(task))
  }

  async claimDue(now = Date.now(), limit = 1) {
    this.#assertLoaded()
    const due = [...this.tasks.values()].filter(t => t.state === 'queued' && t.runAt <= now)
      .sort((a, b) => a.runAt - b.runAt).slice(0, Math.max(1, Math.min(20, limit)))
    for (const task of due) {
      task.state = 'running'; task.attempts += 1; task.updatedAt = now
    }
    if (due.length) await this.#persist()
    return due.map(task => structuredClone(task))
  }

  async complete(id, now = Date.now()) {
    const task = this.#require(id, 'running')
    task.state = 'completed'; task.completedAt = now; task.updatedAt = now
    await this.#persist(); return structuredClone(task)
  }

  async fail(id, error, now = Date.now()) {
    const task = this.#require(id, 'running')
    task.lastError = String(error?.message || error || 'Unknown error').slice(0, 500)
    task.updatedAt = now
    if (task.attempts < task.maxAttempts) {
      task.state = 'queued'
      task.runAt = now + Math.min(60_000, 1_000 * (2 ** (task.attempts - 1)))
    } else task.state = 'failed'
    await this.#persist(); return structuredClone(task)
  }

  async cancel(id) {
    const task = this.tasks.get(id)
    if (!task || ['completed', 'failed', 'cancelled'].includes(task.state)) return false
    task.state = 'cancelled'; task.updatedAt = Date.now()
    await this.#persist(); return true
  }

  #assertLoaded() { if (!this.loaded) throw new Error('Call load() before using AutomationStore') }
  #require(id, state) {
    this.#assertLoaded()
    const task = this.tasks.get(id)
    if (!task || task.state !== state) throw new Error(`Task ${id} must exist in ${state} state`)
    return task
  }
  async #persist() {
    const write = async () => {
      const temp = `${this.filePath}.${process.pid}.tmp`
      const data = JSON.stringify({ version: 1, tasks: [...this.tasks.values()] }, null, 2)
      await fs.writeFile(temp, data, { mode: 0o600 })
      await fs.rename(temp, this.filePath)
    }
    this.writeChain = this.writeChain.catch(() => {}).then(write)
    return this.writeChain
  }
}
