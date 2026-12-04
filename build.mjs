import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import config from './page.js'

const name = 'dsh-plugin-log-doctor'
const base = '/' + name
const html = (styles, code, footer = '') => `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${config.description}">
  <meta name="referrer" content="no-referrer">
  <title>${config.title}</title>
  ${styles}
</head>
<body>
  <main>
    <header><small>DeepSeek Harness / 插件工具</small><h1>${config.title}</h1><p>${config.description}</p></header>
    ${config.content}
    <p id="status" role="status" aria-live="polite"></p>
    <section id="result" aria-label="结果" hidden></section>
    <footer>${config.footer}${footer}</footer>
  </main>
  ${code}
</body>
</html>
`

await Promise.all([mkdir('dist', { recursive: true }), mkdir('docs', { recursive: true })])
await Promise.all([
  build({
    entryPoints: ['app.js'],
    outfile: 'dist/app.js',
    bundle: true, minify: true, format: 'esm', platform: 'browser', target: 'es2022',
  }),
  writeFile('dist/index.js', `import { mount } from '../shared/host.js'
export const name = '${name}'
export const inject = ['webServer']
export function apply(ctx) {
  mount(ctx, new URL('./', import.meta.url), '${base}')
}
`),
  writeFile('dist/index.html', html(
    `<link rel="stylesheet" href="${base}/app.css">`,
    `<script type="module" src="${base}/app.js"></script>`,
  )),
])
const [css, app] = await Promise.all(['css', 'js'].map(extension => readFile('dist/app.' + extension, 'utf8')))
await writeFile('docs/index.html', html(
  `<style>${css}</style>`,
  `<script type="module">${app.replaceAll('</script', '<\\/script')}</script>`,
  `<p><a href="https://github.com/zjukop3/dsh-plugin-log-doctor#readme">源码与安装说明</a> · <a href="https://www.npmjs.com/package/dsh-plugin-log-doctor">npm 发布页</a></p>
  <details>
    <summary>可识别哪些安装错误？</summary>
    <p>ERR_PNPM_FETCH_404、already-installed、cannot resolve profile bundle、ERR_PNPM_TARBALL_INTEGRITY、0.0.0-stage 版本不匹配、minimumReleaseAge 发布限制、ERR_PNPM_IGNORED_BUILDS、ERR_PNPM_NO_MATCHING_VERSION 和 registry 连接错误。</p>
  </details>`,
))
