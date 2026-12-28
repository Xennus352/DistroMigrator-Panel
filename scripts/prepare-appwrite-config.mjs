import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const target = `${root}appwrite.config.json`
const projectId = process.env.APPWRITE_PROJECT_ID
if (!projectId || !/^[A-Za-z0-9_-]+$/.test(projectId)) {
  throw new Error('Set APPWRITE_PROJECT_ID to the dedicated DistroMigrator Appwrite project ID.')
}
if (existsSync(target)) {
  throw new Error('appwrite.config.json already exists. Remove it only if you intend to regenerate it.')
}

const config = JSON.parse(readFileSync(`${root}appwrite.config.example.json`, 'utf8'))
config.projectId = projectId
writeFileSync(target, `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 })
console.log('Prepared appwrite.config.json for the DistroMigrator community schema.')
