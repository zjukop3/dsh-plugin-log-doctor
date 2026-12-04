// Return fixed diagnostics only. The pasted log is never included in a result.
const rules = [
  {
    id: 'unresolved-bundle',
    pattern: /cannot resolve profile bundle|failed to resolve profile bundle/i,
    title: 'DSH 找不到 profile 引用的插件',
    reason: 'profile 仍然引用某个插件，但当前运行环境无法解析它。它可能装在另一个 profile，或当前安装没有完成。',
    steps: ['核对报错里的包名和正在运行的 profile。', '在同一个 profile 打开插件管理，核对该包是否已安装且可用。若仅是路径或 profile 选错，先纠正范围，再重试。'],
    reference: 'https://github.com/deepseek-ai/deepseek-harness/discussions/13091',
  },
  {
    id: 'already-installed',
    pattern: /\balready[- ]installed\b/i,
    title: '当前环境已有这个插件',
    reason: '安装动作发现了已有记录。更新或回滚后出现这个提示时，还需要确认当前装上的版本是否已经可用。',
    steps: ['打开插件管理，核对已安装版本和启用状态。', '在版本列表选择目标版本。如果失败发生在回滚，先确认现有版本是否可用，再收集后续错误。'],
    reference: 'https://github.com/deepseek-ai/deepseek-harness/discussions/11886',
  },
  {
    id: 'integrity',
    pattern: /\bERR_PNPM_TARBALL_(?:INTEGRITY|EXTRACT)\b|\bEINTEGRITY\b/i,
    title: '下载包完整性校验失败，或归档无法解开',
    reason: '包管理器收到的文件与预期校验值不同，或文件无法解压。',
    steps: ['核对包名、版本及发布者给出的 registry。', '使用发布者注明的来源重试一次。若仍失败，把版本与错误码交给维护者对照发行包。'],
  },
  {
    id: 'registry-404',
    pattern: /\bERR_PNPM_FETCH_404\b|npm (?:ERR!|error) code E404\b/i,
    title: '当前 registry 找不到安装所需的包',
    reason: '404 可能来自目标插件，也可能来自依赖。私有源的认证或来源配置也可能表现为 404。',
    steps: ['只在本地核对错误行中的主机、包名和版本，确认它们属于发布者注明的 registry。', '若安装走过私有源并在更新或重启后才失败，记录 DSH 版本和触发动作，让维护者核对来源是否被保留。'],
    reference: 'https://github.com/deepseek-ai/deepseek-harness/discussions/13505',
  },
  {
    id: 'version-stage',
    pattern: /^(?=[\s\S]*\b0\.0\.0-stage\b)(?=[\s\S]*(?:no matching version|ERR_PNPM_NO_MATCHING_VERSION|\bETARGET\b))/i,
    title: '请求的版本尚未在当前 registry 可用',
    reason: '版本查询曾看到 0.0.0-stage，同时安装出现版本不匹配。发布可能仍在处理中，也可能请求了错误的版本。',
    steps: ['在发布者给出的 registry 核对正式版本和当前标签。', '等正式版本可见后，在 DSH 版本列表选择这个版本。'],
  },
  {
    id: 'release-age',
    pattern: /\bERR_PNPM_(?:NO_MATURE_MATCHING_VERSION|MINIMUM_RELEASE_AGE_VIOLATION)\b|does not (?:meet|satisfy) (?:the )?minimumReleaseAge|blocked by (?:the )?minimumReleaseAge/i,
    title: '插件版本仍在发布冷却期',
    reason: '当前包管理策略按发布时间限制可安装版本。',
    steps: ['按日志显示的时间等待，或选择已经满足策略的旧版本。', '若旧版本也被拒绝，请维护者核对发布记录与组织策略。'],
  },
  {
    id: 'build-policy',
    pattern: /\bERR_PNPM_IGNORED_BUILDS\b|\bIgnored build scripts\b/i,
    title: '依赖的构建脚本被当前策略阻止',
    reason: '部分依赖需要运行安装脚本，当前包管理策略限制了这些脚本。',
    steps: ['从日志确认被拦的依赖名，并核对发布者说明它是否为必需依赖。', '如果必须运行脚本，先由环境负责人审查这一个依赖并按现有审批流程处理。'],
  },
  {
    id: 'missing-version',
    pattern: /\bERR_PNPM_NO_MATCHING_VERSION\b|\bNo matching version found for\b|npm (?:ERR!|error) code ETARGET\b/i,
    title: '当前 registry 没有请求的版本',
    reason: '请求的精确版本或版本范围无法匹配当前 registry 中的发布记录。',
    steps: ['在发行记录中核对准确的版本号和预发布后缀。', '在 DSH 插件版本列表选择已发布且兼容当前 DSH 的版本。'],
  },
  {
    id: 'registry-network',
    pattern: /\bERR_PNPM_META_FETCH_FAIL\b|\bUND_ERR_CONNECT_TIMEOUT\b|\bEAI_AGAIN\b|\bENOTFOUND\b|\bECONNREFUSED\b|\bETIMEDOUT\b/i,
    title: '当前环境未能连接到包来源',
    reason: '错误显示 DNS 查询、连接或响应阶段失败。单凭这段日志无法判断是本机网络、代理还是 registry 故障。',
    steps: ['在本地确认错误行里的主机属于发布者注明的 registry。', '检查当前环境能否访问该 registry，再试一次。若仍失败，向环境负责人提供错误码和发生时间。'],
  },
]

const unknown = {
  id: 'unclassified',
  title: '这段日志未匹配已收录的错误',
  reason: '当前片段没有可识别的原因。DSH 最后的 Install failed 一行通常只标记安装失败。',
  steps: ['补充失败前后各 15 行，保留错误码，删去令牌、私人路径和私有域名。', '如果仍未识别，可以用反馈入口提交脱敏后的错误码和 DSH 版本。'],
}
const terminalEscape = /\x1b\[[0-?]*[ -/]*[@-~]/g

export const maxLogLength = 65000
export function diagnose(input) {
  const log = input.slice(0, maxLogLength).replace(terminalEscape, '').trim()
  if (!log) return null
  const matches = rules.filter(rule => rule.pattern.test(log))
  if (!matches.length) return { primary: unknown, related: [] }
  const [primary, ...related] = matches.map(({ pattern, ...diagnosis }) => diagnosis)
  return { primary, related }
}

export const examples = {
  'registry-404': 'ERR_PNPM_FETCH_404 GET https://registry.example.invalid/dsh-example: Not Found - 404',
  'already-installed': 'Activation failed after rollback: already-installed',
  'build-policy': 'ERR_PNPM_IGNORED_BUILDS Ignored build scripts: example-dependency',
}
