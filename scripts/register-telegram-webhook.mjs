const token = process.env.TELEGRAM_BOT_TOKEN
const site = process.env.PUBLIC_SITE_URL?.replace(/\/$/, '')
const secret = process.env.TELEGRAM_WEBHOOK_SECRET

if (!token || !site || !secret) {
  throw new Error('Set TELEGRAM_BOT_TOKEN, PUBLIC_SITE_URL and TELEGRAM_WEBHOOK_SECRET before registering the webhook.')
}
if (!/^https:\/\//.test(site)) throw new Error('PUBLIC_SITE_URL must be HTTPS.')
if (!/^[A-Za-z0-9_-]{1,256}$/.test(secret)) throw new Error('TELEGRAM_WEBHOOK_SECRET has invalid characters.')

const response = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    url: `${site}/api/telegram/webhook`,
    secret_token: secret,
    allowed_updates: ['message', 'callback_query'],
  }),
})
const result = await response.json()
if (!response.ok || !result.ok) throw new Error(`Telegram rejected webhook registration (${response.status}).`)
console.log('Telegram webhook registered.')
