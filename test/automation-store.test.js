import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { AutomationStore } from '../lib/engine/automation-store.js'

async function temporaryStore(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'precious-v7-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  return path.join(dir, 'tasks.json')
}

test('enqueue is durable and idempotent', async t => {
  const file = await temporaryStore(t)
  const store = await new AutomationStore(file).load()
  const first = await store.enqueue({ type: 'reminder.send', payload: { text: 'hello' }, idempotencyKey: 'same-event' })
  const second = await store.enqueue({ type: 'reminder.send', payload: { text: 'duplicate' }, idempotencyKey: 'same-event' })
  assert.equal(first.id, second.id)
  const reopened = await new AutomationStore(file).load()
  assert.equal(reopened.list().length, 1)
  assert.equal(reopened.get(first.id).payload.text, 'hello')
})

test('due tasks can be claimed, completed and restored', async t => {
  const file = await temporaryStore(t)
  const store = await new AutomationStore(file).load()
  const task = await store.enqueue({ type: 'status.react', runAt: 10, maxAttempts: 2 })
  assert.equal((await store.claimDue(9)).length, 0)
  assert.equal((await store.claimDue(10))[0].id, task.id)
  await store.complete(task.id, 11)
  assert.equal(store.get(task.id).state, 'completed')
  const reopened = await new AutomationStore(file).load()
  assert.equal(reopened.get(task.id).state, 'completed')
})

test('failed tasks retry with bounded backoff then stop', async t => {
  const file = await temporaryStore(t)
  const store = await new AutomationStore(file).load()
  const task = await store.enqueue({ type: 'group.announce', runAt: 0, maxAttempts: 2 })
  await store.claimDue(0)
  const retry = await store.fail(task.id, new Error('temporary'), 100)
  assert.equal(retry.state, 'queued')
  assert.equal(retry.runAt, 1100)
  await store.claimDue(1100)
  const failed = await store.fail(task.id, 'permanent', 1200)
  assert.equal(failed.state, 'failed')
})

test('a running task is safely requeued after restart', async t => {
  const file = await temporaryStore(t)
  const store = await new AutomationStore(file).load()
  const task = await store.enqueue({ type: 'backup.run', runAt: 0 })
  await store.claimDue(0)
  const restarted = await new AutomationStore(file).load()
  assert.equal(restarted.get(task.id).state, 'queued')
})
