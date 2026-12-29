const endpoint = 'https://sgp.cloud.appwrite.io/v1'
const project = '6b3148da000d3dc5acad'
export const adminEmail = 'captain.smk.dev@gmail.com'

type Account = { $id: string; email: string; name: string; labels: string[]; status: boolean }
const fallbackKey = 'distromigrator:appwrite-session'

function fallbackCookie() {
  try { return window.localStorage.getItem(fallbackKey) || '' } catch { return '' }
}

function saveFallback(value: string | null) {
  if (!value) return
  try { window.localStorage.setItem(fallbackKey, value) } catch { /* Browser cookies may still work. */ }
}

async function appwrite(path: string, method = 'GET', data?: unknown) {
  const response = await fetch(`${endpoint}${path}`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-Appwrite-Project': project, ...(fallbackCookie() ? { 'X-Fallback-Cookies': fallbackCookie() } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data),
  })
  saveFallback(response.headers.get('X-Fallback-Cookies'))
  const result = await response.json().catch(() => ({})) as Record<string, unknown>
  if (!response.ok) throw new Error(typeof result.message === 'string' ? result.message : 'Appwrite sign in failed')
  return result
}

export async function sendAdminCode() {
  const token = await appwrite('/account/tokens/email', 'POST', { userId: 'captain_smk_dev', email: adminEmail })
  if (typeof token.$id !== 'string') throw new Error('Could not request a sign in code')
  return token.$id
}

export async function finishAdminLogin(tokenId: string, code: string) {
  await appwrite('/account/sessions/token', 'POST', { tokenId, secret: code })
  return getAdminAccount()
}

export async function getAdminAccount(): Promise<Account> {
  const account = await appwrite('/account') as Account
  if (account.$id !== 'captain_smk_dev' || account.email?.toLowerCase() !== adminEmail || !account.labels?.includes('panelAdmin') || !account.status) {
    throw new Error('This account cannot manage the panel')
  }
  return account
}

export async function signOutAdmin() {
  await appwrite('/account/sessions/current', 'DELETE')
  try { window.localStorage.removeItem(fallbackKey) } catch { /* Browser cookies may still work. */ }
}

export async function adminRequest(method: 'GET' | 'POST', body?: Record<string, unknown>, query = '') {
  const token = await appwrite('/account/jwts', 'POST')
  if (typeof token.jwt !== 'string') throw new Error('Could not verify administrator session')
  const response = await fetch(`/api/admin${query}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token.jwt}` },
    body: body ? JSON.stringify(body) : undefined,
  })
  const result = await response.json() as Record<string, unknown>
  if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'Management request failed')
  return result
}
