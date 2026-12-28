import { communityConfig } from './community.js'

export class AdminError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

export async function requireAdmin(request: Request) {
  const match = /^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(request.headers.get('authorization') || '')
  if (!match) throw new AdminError(401, 'Sign in to manage the panel')
  const config = communityConfig()
  const response = await fetch(`${config.endpoint}/account`, {
    headers: { 'X-Appwrite-Project': config.project, 'X-Appwrite-JWT': match[1] },
  })
  if (response.status === 401 || response.status === 403) throw new AdminError(401, 'Session expired')
  if (!response.ok) throw new AdminError(503, 'Authentication is temporarily unavailable')
  const account = await response.json() as { $id?: string; email?: string; labels?: string[]; status?: boolean }
  if (account.$id !== 'captain_smk_dev' || account.email?.toLowerCase() !== 'captain.smk.dev@gmail.com' || !account.labels?.includes('panelAdmin') || !account.status) {
    throw new AdminError(403, 'Administrator access required')
  }
  return account
}
