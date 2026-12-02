import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'
import pino from 'pino'
import { makeCacheableSignalKeyStore, useMultiFileAuthState, fetchLatestBaileysVersion, Browsers } from '@whiskeysockets/baileys'
import { makeWASocket } from './myfunc.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'session-id-temp')
const records = new Map()
const MAX_ACTIVE = 5
const TIMEOUT_MS = 10 * 60 * 1000
const SETTLE_MS = 2500
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

function closeSocket(socket) {
    if (!socket) return
    try { socket.ev?.removeAllListeners() } catch {}
    try { socket.ws?.close?.() } catch {}
}

async function cleanup(record) {
    await Promise.allSettled([...record.pendingWrites])
    const authDir = path.resolve(record.authDir)
    const relative = path.relative(root, authDir)
    if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
        console.error(`[SESSION-ID:${record.id}] Refused unsafe cleanup path.`)
        return
    }
    try { await fs.promises.rm(authDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 }) }
    catch (error) { console.error(`[SESSION-ID:${record.id}] Temporary credential cleanup failed:`, error.message || error) }
}

async function finish(record, state, message = '') {
    if (record.finished) return
    record.finished = true
    record.state = state
    record.message = message
    clearTimeout(record.timeout)
    clearTimeout(record.restartTimer)
    closeSocket(record.socket)
    record.socket = null
    await cleanup(record)
    record.removeTimer = setTimeout(() => records.delete(record.id), 60_000)
    record.removeTimer.unref?.()
}

function createSocket(record, state, saveCreds, version, logger) {
    const socket = makeWASocket({
        ...(version ? { version } : {}),
        auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) },
        printQRInTerminal: false,
        logger,
        browser: Browsers.macOS('Safari'),
        syncFullHistory: false,
        markOnlineOnConnect: false,
        connectTimeoutMs: 60_000,
        keepAliveIntervalMs: 30_000
    })
    record.socket = socket
    socket.ev.on('creds.update', () => {
        const write = Promise.resolve().then(() => saveCreds())
        record.pendingWrites.add(write)
        void write.catch(error => console.error(`[SESSION-ID:${record.id}] Credential save failed:`, error.message || error))
            .finally(() => record.pendingWrites.delete(write))
    })
    socket.ev.on('connection.update', update => {
        if (record.finished || record.socket !== socket) return
        const { connection, lastDisconnect } = update || {}
        if (connection === 'open' && !record.processing) {
            record.paired = true
            record.processing = true
            record.state = 'paired'
            record.message = 'Paired. Sending creds.json privately to the linked WhatsApp account.'
            state.creds.registered = true
            void (async () => {
                try {
                    await sleep(SETTLE_MS)
                    await Promise.allSettled([...record.pendingWrites])
                    await saveCreds()
                    let contents = null
                    for (let attempt = 0; attempt < 15 && !contents && !record.finished; attempt++) {
                        try {
                            const credsPath = path.join(record.authDir, 'creds.json')
                            if (fs.existsSync(credsPath)) {
                                const data = await fs.promises.readFile(credsPath)
                                if (data.length > 100) contents = data
                            }
                        } catch (error) {
                            console.error(`[SESSION-ID:${record.id}] Credential read failed:`, error.message || error)
                        }
                        if (!contents) await sleep(1000)
                    }
                    if (!contents || record.finished) throw new Error('Credentials were not written after linking.')
                    const recipient = `${record.number}@s.whatsapp.net`
                    await socket.sendMessage(recipient, { text: contents.toString('utf8') })
                    await socket.sendMessage(recipient, { text: 'PRECIOUS-MD SESSION: creds.json was sent in the previous message. Keep it private and delete the chat copy after saving it securely.' })
                    await finish(record, 'complete', 'Credentials sent to the paired WhatsApp number; temporary server files were deleted.')
                } catch (error) {
                    console.error(`[SESSION-ID:${record.id}] Credential delivery failed:`, error.message || error)
                    await finish(record, 'error', 'Pairing completed, but credentials could not be delivered. Request a new session.')
                }
            })()
        }
        if (connection === 'close' && !record.finished && !record.paired) {
            const statusCode = Number(lastDisconnect?.error?.output?.statusCode)
            if (statusCode === 515 && record.code && record.restarts < 3) {
                record.restarts++
                record.socket = null
                closeSocket(socket)
                record.restartTimer = setTimeout(() => {
                    record.restartTimer = null
                    if (record.finished || record.paired || record.socket) return
                    try { createSocket(record, state, saveCreds, version, logger) }
                    catch (error) { void finish(record, 'error', error.message || 'Socket restart failed.') }
                }, 1500)
                record.restartTimer.unref?.()
                return
            }
            const message = `Pairing connection closed${statusCode ? ` (${statusCode})` : ''}. Request a new session.`
            void finish(record, 'error', message)
            if (record.rejectCode) record.rejectCode(new Error(message))
        }
    })
    return socket
}

export async function startSessionIdPairing(value) {
    const number = String(value || '').replace(/\D/g, '')
    if (!/^\d{7,15}$/.test(number)) throw new Error('Provide a valid phone number with country code (7–15 digits).')
    const active = [...records.values()].filter(record => !record.finished)
    if (active.length >= MAX_ACTIVE) throw new Error('Session generator is busy. Try again shortly.')

    fs.mkdirSync(root, { recursive: true })
    const id = crypto.randomBytes(12).toString('base64url')
    const record = {
        id, number, authDir: path.join(root, id), state: 'starting', message: 'Starting a temporary WhatsApp pairing connection.',
        socket: null, timeout: null, restartTimer: null, removeTimer: null,
        pendingWrites: new Set(), finished: false, paired: false, processing: false, restarts: 0, code: null
    }
    records.set(id, record)
    let rejectCode
    const codePromise = new Promise((resolve, reject) => { record.resolveCode = resolve; rejectCode = reject; record.rejectCode = reject })
    const timeoutPromise = new Promise((_, reject) => {
        record.timeout = setTimeout(() => {
            const error = new Error('Pairing timed out. Request a new session code.')
            reject(error)
            void finish(record, 'error', error.message)
        }, TIMEOUT_MS)
        record.timeout.unref?.()
    })

    const setup = async () => {
        const [{ version } = {}, auth] = await Promise.all([
            fetchLatestBaileysVersion().catch(() => ({})),
            useMultiFileAuthState(record.authDir)
        ])
        if (record.finished) throw new Error('Pairing request expired.')
        const { state, saveCreds } = auth
        const logger = pino({ level: 'silent' })
        const socket = createSocket(record, state, saveCreds, version, logger)
        if (state.creds.registered) throw new Error('This temporary session is already registered. Start a new request.')
        await socket.waitForSocketOpen()
        if (record.finished) throw new Error('Pairing request expired.')
        await sleep(SETTLE_MS)
        if (record.finished) throw new Error('Pairing request expired.')
        const code = await socket.requestPairingCode(number)
        if (!code) throw new Error('WhatsApp did not return a pairing code.')
        record.code = String(code)
        record.state = 'waiting'
        record.message = 'Enter the code on WhatsApp: Linked devices → Link a device → Link with phone number.'
        record.resolveCode({ id, code: record.code })
    }
    void Promise.race([setup(), timeoutPromise]).catch(async error => {
        if (record.rejectCode) record.rejectCode(error)
        await finish(record, 'error', error.message || 'Could not create a pairing code.')
    })
    return codePromise
}

export function getSessionIdPairing(id) {
    const record = records.get(String(id || ''))
    if (!record) return null
    return { id: record.id, state: record.state, message: record.message, code: record.code }
}

export async function cancelSessionIdPairing(id) {
    const record = records.get(String(id || ''))
    if (!record || record.finished) return false
    await finish(record, 'cancelled', 'Session generator cancelled; temporary credentials deleted.')
    if (record.rejectCode) record.rejectCode(new Error('Pairing cancelled.'))
    return true
}
