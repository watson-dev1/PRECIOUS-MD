import test from 'node:test'
import assert from 'node:assert/strict'
import axios from 'axios'
import { grokChat, grokVision, grokImage, resetGrokHistory, isGrokConfigured, describeGrokError } from '../lib/grok.js'

const realPost = axios.post
const realGet = axios.get
test.afterEach(() => { axios.post = realPost; axios.get = realGet; delete process.env.XAI_API_KEY })

test('refuses to run without an API key', async () => {
    assert.equal(isGrokConfigured(), false)
    await assert.rejects(() => grokChat('hi'), /not configured/)
})

test('chat sends bearer key, keeps per-chat history, and can reset', async () => {
    process.env.XAI_API_KEY = 'test-key'
    const calls = []
    axios.post = async (url, body, config) => { calls.push({ url, body, config }); return { data: { choices: [{ message: { content: `answer ${calls.length}` } }] } } }
    assert.equal(await grokChat('one', { chatId: 'c1' }), 'answer 1')
    assert.equal(await grokChat('two', { chatId: 'c1' }), 'answer 2')
    assert.equal(calls[0].config.headers.Authorization, 'Bearer test-key')
    assert.match(calls[0].url, /\/chat\/completions$/)
    assert.equal(calls[1].body.messages.length, 4)
    resetGrokHistory('c1')
    await grokChat('three', { chatId: 'c1' })
    assert.equal(calls[2].body.messages.length, 2)
})

test('retries transient 500s then succeeds, but not 401s', async () => {
    process.env.XAI_API_KEY = 'k'
    let n = 0
    axios.post = async () => { n++; if (n < 2) { const e = new Error('x'); e.response = { status: 500 }; throw e } return { data: { choices: [{ message: { content: 'ok' } }] } } }
    assert.equal(await grokChat('hi'), 'ok')
    n = 0
    axios.post = async () => { n++; const e = new Error('x'); e.response = { status: 401 }; throw e }
    await assert.rejects(() => grokChat('hi'), /rejected the API key/)
    assert.equal(n, 1)
})

test('vision validates input and builds an image_url message', async () => {
    process.env.XAI_API_KEY = 'k'
    await assert.rejects(() => grokVision(Buffer.from('x'), 'image/gif', 'q'), /JPEG, PNG or WebP/)
    let body
    axios.post = async (u, b) => { body = b; return { data: { choices: [{ message: { content: 'a cat' } }] } } }
    assert.equal(await grokVision(Buffer.from('abc'), 'image/png', 'what?'), 'a cat')
    assert.match(body.messages[0].content[0].image_url.url, /^data:image\/png;base64,/)
})

test('image generation handles base64 and URL responses', async () => {
    process.env.XAI_API_KEY = 'k'
    axios.post = async () => ({ data: { data: [{ b64_json: Buffer.from('img').toString('base64') }] } })
    assert.equal((await grokImage('x')).toString(), 'img')
    axios.post = async () => ({ data: { data: [{ url: 'https://example.com/a.png' }] } })
    axios.get = async () => ({ data: Buffer.from('fetched') })
    assert.equal((await grokImage('x')).toString(), 'fetched')
    axios.post = async () => ({ data: { data: [] } })
    await assert.rejects(() => grokImage('x'), /no image/)
})

test('error descriptions never leak the key', () => {
    process.env.XAI_API_KEY = 'secret-key'
    assert.ok(!describeGrokError({ response: { status: 429 } }).includes('secret-key'))
})
