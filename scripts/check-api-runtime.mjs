import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'

const project = fileURLToPath(new URL('../', import.meta.url))
const output = await fs.mkdtemp(path.join(os.tmpdir(), 'panel-api-runtime-'))
const originalFetch = globalThis.fetch

async function emit(directory) {
  for (const entry of await fs.readdir(path.join(project, directory), { withFileTypes: true })) {
    const relative = path.join(directory, entry.name)
    if (entry.isDirectory()) await emit(relative)
    else if (entry.name.endsWith('.ts')) {
      const source = await fs.readFile(path.join(project, relative), 'utf8')
      const target = path.join(output, relative.replace(/\.ts$/, '.js'))
      await fs.mkdir(path.dirname(target), { recursive: true })
      await fs.writeFile(target, ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText)
    }
  }
}

try {
  await fs.writeFile(path.join(output, 'package.json'), '{"type":"module"}')
  await emit('api')
  for (const entry of ['admin', 'community', 'content', 'desktop', 'downloads/track', 'realtime', 'releases/latest', 'releases/sync', 'telegram/webhook']) {
    const { default: handler } = await import(pathToFileURL(path.join(output, `api/${entry}.js`)).href)
    if (typeof handler?.fetch !== 'function') throw new Error(`${entry} has no fetch handler`)
  }
  globalThis.fetch = async () => { throw new Error('Offline runtime check') }
  const { default: desktop } = await import(pathToFileURL(path.join(output, 'api/desktop.js')).href)
  const response = await desktop.fetch(new Request('https://panel.example/api/desktop'))
  const body = await response.json()
  if (response.status !== 200 || body.contentAvailable !== false) throw new Error('Desktop fallback failed')
  console.log('Compiled API imports and desktop fallback passed in Node.js.')
} finally {
  globalThis.fetch = originalFetch
  await fs.rm(output, { recursive: true, force: true })
}
