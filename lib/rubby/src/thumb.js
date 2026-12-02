import fs from 'node:fs'
import path from 'node:path'

// Thumbnail used by some info cards: lib/precious-md.jpg
export async function getActiveThumbBuffer() {
    const file = path.join(path.dirname(new URL(import.meta.url).pathname), '..', '..', 'precious-md.jpg')
    return fs.existsSync(file) ? fs.readFileSync(file) : null
}
