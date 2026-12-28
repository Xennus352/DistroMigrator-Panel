import { listContent } from './_lib/content.js'
import { latestRelease } from './releases/latest.js'

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return Response.json({ error: 'Method not allowed' }, { status: 405 })

    const [releaseResult, contentResult] = await Promise.allSettled([latestRelease(), listContent(true)])
    const release = releaseResult.status === 'fulfilled' ? releaseResult.value : null
    const items = contentResult.status === 'fulfilled' ? contentResult.value : []
    const desktop = items.find((item) => item.kind === 'page' && item.slug === 'desktop')
    const message = desktop && typeof desktop.data.title === 'string' ? {
      title: desktop.data.title,
      intro: typeof desktop.data.intro === 'string' ? desktop.data.intro : '',
    } : null

    return Response.json({
      release: release && { version: release.version, channel: release.channel, publishedAt: release.publishedAt },
      message,
      managedDownloadCount: items.filter((item) => item.kind === 'download').length,
      contentAvailable: contentResult.status === 'fulfilled',
    }, { headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=0, s-maxage=300' } })
  },
}
