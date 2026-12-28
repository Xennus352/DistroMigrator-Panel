import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { parseEnv } from 'node:util'
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'panel-bot-env-'))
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

try {
  const envFile = path.join(temporary, 'production.env')
  run('vercel', ['env', 'pull', envFile, '--environment', 'production', '--yes'])
  const production = await readEnv(envFile)
  const local = await readEnv('.env.local')
  let token = (process.env.TELEGRAM_BOT_TOKEN || production.TELEGRAM_BOT_TOKEN || local.TELEGRAM_BOT_TOKEN || '').trim()
  if (!token) {
    const result = spawnSync('bash', ['-c', 'read -r -s -p "Telegram bot token from BotFather: " bot_token < /dev/tty; printf "\\n" > /dev/tty; printf "%s" "$bot_token"'], {
      encoding: 'utf8', stdio: ['inherit', 'pipe', 'inherit'],
    })
    token = (result.stdout || '').trim()
  }
  if (!/^\d+:[A-Za-z0-9_-]+$/.test(token)) throw new Error('A valid Telegram bot token is required. Enter it in your terminal, never in chat.')
  async function telegram(method, body = {}) {
    let response
    try {
      response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000),
      })
    } catch { throw new Error(`Telegram ${method} could not be reached.`) }
    const data = await response.json()
    if (!response.ok || !data.ok) throw new Error(`Telegram ${method} failed (HTTP ${response.status}). Check the token in BotFather.`)
    return data.result
  }
  const bot = await telegram('getMe')
  if (bot.username?.toLowerCase() !== 'distro_migrator_manager_bot') throw new Error('This token belongs to a different bot. Use the token for @distro_migrator_manager_bot.')
  const secret = production.TELEGRAM_WEBHOOK_SECRET?.trim() || randomBytes(32).toString('hex')
  const site = 'https://distro-migrator.vercel.app'
  for (const [name, value] of Object.entries({ TELEGRAM_BOT_TOKEN: token, TELEGRAM_WEBHOOK_SECRET: secret, PUBLIC_SITE_URL: site })) {
    run('vercel', ['env', 'add', name, '--environment', 'production', '--force', '--yes', name === 'PUBLIC_SITE_URL' ? '--no-sensitive' : '--sensitive'], value)
  }
  run('bun', ['test'])
  run('bun', ['run', 'build'])
  run('vercel', ['deploy', '--prod'])
  const url = `${site}/api/telegram/webhook`
  const probe = await fetch(url, { signal: AbortSignal.timeout(15000) })
  if (probe.status !== 405) throw new Error(`Webhook route is not available (HTTP ${probe.status}). Check Vercel deployment protection and runtime logs.`)
  const authProbe = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': secret }, body: '{}', signal: AbortSignal.timeout(15000) })
  if (authProbe.status !== 400) throw new Error(`Webhook authentication check failed (HTTP ${authProbe.status}). Check that the new production deployment is active.`)
  await telegram('setWebhook', { url, secret_token: secret, allowed_updates: ['message', 'callback_query'] })
  await telegram('setMyCommands', { commands: [
    { command: 'start', description: 'Welcome and available commands' },
    { command: 'help', description: 'How to use the bot' },
    { command: 'download', description: 'Windows and Linux downloads' },
    { command: 'docs', description: 'Installation and migration guides' },
    { command: 'forum', description: 'Open the community forum' },
    { command: 'feedback', description: 'Share feedback or ask for help' },
    { command: 'latest', description: 'Recent community experiences' },
  ] })
  const info = await telegram('getWebhookInfo')
  if (info.url !== url) throw new Error('Telegram webhook URL does not match the deployed route.')
  console.log(`Webhook registered for @${bot.username}; ${info.pending_update_count} queued updates.`)
  console.log('Open the bot from a normal user account and send /start, /download, /docs, /forum or /feedback.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await fs.rm(temporary, { recursive: true, force: true })
}
