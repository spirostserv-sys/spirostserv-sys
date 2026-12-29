// Serves the finished build with the security headers of vercel.json, so that the browser tests run
// under the same Content Security Policy as the live site.
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist', import.meta.url))
const config = await readFile(new URL('../vercel.json', import.meta.url), 'utf8')
const [{ headers }] = JSON.parse(config).headers
const port = Number(process.env.PORT ?? 4173)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

createServer(async (request, response) => {
  for (const { key, value } of headers) response.setHeader(key, value)
  try {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost')
    // Normalising an absolute path removes every "..", so a request cannot leave the folder.
    const path = normalize(decodeURIComponent(pathname))
    const file = join(root, path.endsWith('/') ? `${path}index.html` : path)
    const body = await readFile(file)
    response.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
    response.end(body)
  } catch {
    response.statusCode = 404
    response.end('Not found')
  }
}).listen(port, () => console.log(`Serving dist/ on http://localhost:${port}`))
