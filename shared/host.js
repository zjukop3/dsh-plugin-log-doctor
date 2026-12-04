import { readFile } from 'node:fs/promises'

const types = {
  'index.html': 'text/html; charset=utf-8',
  'app.js': 'text/javascript; charset=utf-8',
  'app.css': 'text/css; charset=utf-8',
}

function contentType(file, pdfAssets) {
  if (Object.hasOwn(types, file)) return types[file]
  if (!pdfAssets) return undefined
  if (file === 'pdf.worker.mjs') return types['app.js']
  if (/^cmaps\/[a-zA-Z\d_-]+\.bcmap$/.test(file)) return 'application/octet-stream'
}

export function mount(ctx, folder, prefix, pdfAssets = false) {
  const handler = async (req, res) => {
    const path = (req.url ?? '').split('?')[0]
    const file = path === prefix || path === prefix + '/' ? 'index.html' : path.slice(prefix.length + 1)
    if (path !== prefix && !path.startsWith(prefix + '/')) {
      res.writeHead(404).end()
      return
    }
    const type = contentType(file, pdfAssets)
    if (!type) {
      res.writeHead(404).end()
      return
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { allow: 'GET, HEAD' }).end()
      return
    }
    try {
      const body = await readFile(new URL(file, folder))
      res.writeHead(200, {
        'content-type': type,
        'cache-control': 'no-cache',
        'x-content-type-options': 'nosniff',
        'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; worker-src 'self' blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'" + (pdfAssets ? "; connect-src 'self'" : ''),
      }).end(req.method === 'HEAD' ? undefined : body)
    } catch {
      res.writeHead(500).end()
    }
  }
  ctx.effect(() => ctx.webServer.register({ kind: 'prefix', path: prefix, handler }))
}
