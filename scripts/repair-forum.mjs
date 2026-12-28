import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { parseEnv } from 'node:util'
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'panel-env-'))
await fs.chmod(temporary, 0o700)
function run(command, args, input) {
  const result = spawnSync(command, args, {
    input, encoding: 'utf8', stdio: input === undefined ? 'inherit' : ['pipe', 'inherit', 'inherit'],
  })
  if (result.error || result.status !== 0) throw new Error(`${command} failed. Check the output above.`)
}
async function readEnv(file) {
  try { return parseEnv(await fs.readFile(file, 'utf8')) } catch (error) {
    if (error.code === 'ENOENT') return {}
    throw error
  }
}
async function checkStorage(config) {
  for (const table of ['posts', 'site_content']) {
    const url = new URL(`${config.APPWRITE_ENDPOINT}/tablesdb/${config.APPWRITE_DATABASE_ID}/tables/${table}/rows`)
    const status = table === 'posts' ? 'visible' : 'published'
    url.searchParams.append('queries[]', JSON.stringify({ method: 'equal', attribute: 'status', values: [status] }))
    url.searchParams.append('queries[]', JSON.stringify({ method: 'limit', values: [1] }))
    const response = await fetch(url, {
      headers: { 'X-Appwrite-Project': config.APPWRITE_PROJECT_ID, 'X-Appwrite-Key': config.APPWRITE_API_KEY },
      signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(`Appwrite ${table}: HTTP ${response.status}, type ${error.type || 'unknown'}. Check the runtime API key, its rows.read/rows.write scopes, and project ID.`)
    }
    console.log(`Appwrite ${table}: OK`)
  }
}

try {
  const productionFile = path.join(temporary, 'production.env')
  run('vercel', ['env', 'pull', productionFile, '--environment', 'production', '--yes'])
  const production = await readEnv(productionFile)
  const local = await readEnv('.env.local')
  const config = {
    APPWRITE_ENDPOINT: 'https://sgp.cloud.appwrite.io/v1',
    APPWRITE_PROJECT_ID: '6b3148da000d3dc5acad',
    APPWRITE_DATABASE_ID: 'distromigrator-community',
    APPWRITE_API_KEY: (process.env.APPWRITE_API_KEY || production.APPWRITE_API_KEY || local.APPWRITE_API_KEY || '').trim(),
    COMMUNITY_RATE_SALT: (production.COMMUNITY_RATE_SALT || local.COMMUNITY_RATE_SALT || '').trim() || randomBytes(32).toString('hex'),
  }
  if (!config.APPWRITE_API_KEY) {
    const result = spawnSync('bash', ['-c', 'read -r -s -p "Appwrite runtime API key (rows.read and rows.write): " forum_key < /dev/tty; printf "\\n" > /dev/tty; printf "%s" "$forum_key"'], {
      encoding: 'utf8', stdio: ['inherit', 'pipe', 'inherit'],
    })
    config.APPWRITE_API_KEY = (result.stdout || '').trim()
    if (!config.APPWRITE_API_KEY) throw new Error('A server Appwrite API key is required. Enter it in your terminal, never in chat.')
  }
  await checkStorage(config)
  for (const [name, value] of Object.entries(config)) {
    const secret = name === 'APPWRITE_API_KEY' || name === 'COMMUNITY_RATE_SALT'
    run('vercel', ['env', 'add', name, '--environment', 'production', '--force', '--yes', ...(secret ? ['--sensitive'] : ['--no-sensitive'])], value)
  }
  run('bun', ['test'])
  run('bun', ['run', 'build'])
  run('vercel', ['deploy', '--prod'])
  for (const [route, field] of [['community', 'posts'], ['content', 'items']]) {
    const response = await fetch(`https://distro-migrator.vercel.app/api/${route}`, { signal: AbortSignal.timeout(20000) })
    const body = await response.json().catch(() => ({}))
    if (!response.ok || !Array.isArray(body[field])) throw new Error(`Deployed /api/${route} still fails (HTTP ${response.status}). Inspect Vercel runtime logs.`)
    console.log(`/api/${route}: OK`)
  }
  console.log('Forum and content are responding in production.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await fs.rm(temporary, { recursive: true, force: true })
}
