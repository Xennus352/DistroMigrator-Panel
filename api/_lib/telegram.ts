type Env = Record<string, string | undefined>
const env = (globalThis as unknown as { process: { env: Env } }).process.env

export async function botRequest(method: string, data: Record<string, unknown>) {
  const token = env.TELEGRAM_BOT_TOKEN
  if (!token) throw new Error('Telegram bot is not configured')
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`Telegram API error ${response.status}`)
  return response.json() as Promise<{ ok: boolean; result?: unknown }>
}

export async function notifyManager(text: string, buttons?: Array<Array<{ text: string; callback_data: string }>>) {
  const chatId = env.TELEGRAM_MANAGER_CHAT_ID
  if (!chatId) throw new Error('Telegram manager chat is not configured')
  return botRequest('sendMessage', {
    chat_id: chatId,
    text: text.slice(0, 3900),
    ...(buttons ? { reply_markup: { inline_keyboard: buttons } } : {}),
  })
}

export function managerChatId() { return env.TELEGRAM_MANAGER_CHAT_ID || '' }
export function webhookSecret() { return env.TELEGRAM_WEBHOOK_SECRET || '' }
