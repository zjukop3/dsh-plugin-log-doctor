import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { diagnose, examples } from './core.js'
import config from './page.js'

const name = 'dsh-plugin-log-doctor'
const base = '/' + name
const site = 'https://zjukop3.github.io/dsh-plugin-log-doctor/'
const html = (styles, code, footer = '', guide = '') => `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${config.description}">
  <meta name="referrer" content="no-referrer">
  <title>${config.title}${guide ? ' · 安装失败、更新回滚和 pnpm 报错排查' : ''}</title>${guide ? `\n  <link rel="canonical" href="${site}">` : ''}
  ${styles}
</head>
<body>
  <main>
    <header><small>DeepSeek Harness / 插件工具</small><h1>${config.title}</h1><p>${config.description}</p></header>
    ${config.content}
    <p id="status" role="status" aria-live="polite"></p>
    <section id="result" aria-label="结果" hidden></section>${guide ? '\n    ' + guide : ''}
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
const guideCases = [
  ['registry-404', 'ERR_PNPM_FETCH_404', examples['registry-404']],
  ['already-installed', 'already-installed', examples['already-installed']],
  ['unresolved-bundle', 'cannot resolve profile bundle', 'cannot resolve profile bundle'],
  ['build-policy', 'ERR_PNPM_IGNORED_BUILDS', examples['build-policy']],
  ['release-age', 'minimumReleaseAge', 'ERR_PNPM_NO_MATURE_MATCHING_VERSION'],
]
const guide = `<section class="guide" aria-labelledby="guide-title">
  <h2 id="guide-title">常见 DSH 插件安装错误</h2>
  ${guideCases.map(([id, code, example]) => {
    const { primary } = diagnose(example)
    return `<article id="${id}">
      <h3><code>${code}</code></h3>
      <p>${primary.reason} ${primary.steps[0]}</p>${primary.reference ? `\n      <p><a href="${primary.reference}">查看对应的 DeepSeek Harness 社区案例</a></p>` : ''}
    </article>`
  }).join('\n  ')}
  <p><a href="#source">粘贴完整日志诊断其他错误</a></p>
</section>`
await writeFile('docs/index.html', html(
  `<style>${css}
    .guide { margin-top:2rem; }
    .guide article { border-top:1px solid var(--line); padding:.75rem 0; }
    .guide h3, .guide p { margin:.45rem 0; }
    .guide h3 { overflow-wrap:anywhere; }
  </style>`,
  `<script type="module">${app.replaceAll('</script', '<\\/script')}</script>`,
  '<p><a href="https://github.com/zjukop3/dsh-plugin-log-doctor#readme">源码与安装说明</a> · <a href="https://www.npmjs.com/package/dsh-plugin-log-doctor">npm 发布页</a></p>',
  guide,
))
