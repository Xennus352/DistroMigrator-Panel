import { communityCounts } from './_lib/community.js'
import { buildDesktopSnapshot } from './desktop.js'

const baseHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-DistroMigrator-Client',
  'Cache-Control': 'no-store, no-transform',
}

async function buildLiveState() {
  const [desktop, countsResult] = await Promise.all([
    buildDesktopSnapshot(),
    communityCounts().catch(() => null),
  ])
  return {
    ...desktop,
    community: countsResult,
  }
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: baseHeaders })
    if (request.method !== 'GET') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: baseHeaders })

    const url = new URL(request.url)
    const wantsStream = url.searchParams.get('mode') === 'stream'
      || (request.headers.get('accept') || '').includes('text/event-stream')

    if (!wantsStream) {
      const state = await buildLiveState()
      return Response.json(state, { headers: baseHeaders })
    }

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        let closed = false
        const close = () => {
          if (closed) return
          closed = true
          try { controller.close() } catch { /* Already closed. */ }
        }
        request.signal.addEventListener('abort', close)

        const send = (event: string, data: unknown) => {
          if (closed) return
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`))
        }

        controller.enqueue(encoder.encode('retry: 3000\n\n'))
        let lastKey = ''
        const maxTicks = 5
        for (let tick = 0; tick < maxTicks && !closed; tick += 1) {
          try {
            const state = await buildLiveState()
            const key = `${state.revision}:${state.community?.posts ?? -1}:${state.community?.reports ?? -1}`
            if (tick === 0 || key !== lastKey) {
              lastKey = key
              send('sync', state)
            } else {
              send('heartbeat', { serverTime: state.serverTime, revision: state.revision })
            }
          } catch {
            send('heartbeat', { serverTime: new Date().toISOString() })
          }
          if (tick < maxTicks - 1 && !closed) {
            await new Promise((resolve) => setTimeout(resolve, 4000))
          }
        }
        close()
      },
    })

    return new Response(stream, {
      headers: {
        ...baseHeaders,
        'Content-Type': 'text/event-stream; charset=utf-8',
        Connection: 'keep-alive',
      },
    })
  },
}
