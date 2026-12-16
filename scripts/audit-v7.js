import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pluginsDir = path.join(root, 'plugins')
const reportPath = path.join(root, 'PLUGIN-CLEANUP-REPORT.json')
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const actual = fs.existsSync(pluginsDir)
  ? fs.readdirSync(pluginsDir, { withFileTypes: true }).filter(entry => entry.isFile() && entry.name.endsWith('.js')).map(entry => entry.name).sort()
  : []
const nestedDirectories = fs.existsSync(pluginsDir)
  ? fs.readdirSync(pluginsDir, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name)
  : []
let reportNames = []
if (fs.existsSync(reportPath)) {
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'))
  reportNames = (report.flattened_plugins || []).filter(item => Array.isArray(item) && item.length > 1).map(item => item[1]).sort()
}
const actualSet = new Set(actual)
const reportSet = new Set(reportNames)
const notReported = actual.filter(name => !reportSet.has(name))
const missingFromDisk = reportNames.filter(name => !actualSet.has(name))
const result = {
  release: packageJson.version,
  pluginJavaScriptFiles: actual.length,
  nestedPluginDirectories: nestedDirectories,
  reportPluginCount: reportNames.length,
  actualNotInReport: notReported,
  reportEntriesMissingFromDisk: missingFromDisk,
  baileyDependency: packageJson.dependencies?.['@whiskeysockets/baileys'] || null,
  status: nestedDirectories.length === 0 && notReported.length === 0 && missingFromDisk.length === 0 ? 'clean' : 'review-required'
}
console.log(JSON.stringify(result, null, 2))
if (result.status !== 'clean') process.exitCode = 1
