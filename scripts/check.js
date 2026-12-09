import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ignored = new Set(['node_modules', '.git', 'session'])
const failures = []
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) walk(fullPath)
    else if (entry.isFile() && entry.name.endsWith('.js')) {
      const result = spawnSync(process.execPath, ['--check', fullPath], { encoding: 'utf8' })
      if (result.status !== 0) failures.push({ file: path.relative(projectRoot, fullPath), output: result.stderr || result.stdout })
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      try { JSON.parse(fs.readFileSync(fullPath, 'utf8')) }
      catch (error) { failures.push({ file: path.relative(projectRoot, fullPath), output: error.message }) }
    }
  }
}
walk(projectRoot)
if (failures.length) {
  console.error(`PRECIOUS-MD checks failed (${failures.length})`)
  for (const failure of failures) console.error(`\\n${failure.file}\\n${failure.output}`)
  process.exitCode = 1
} else console.log('PRECIOUS-MD v6 checks passed: JavaScript syntax and JSON files are valid.')
