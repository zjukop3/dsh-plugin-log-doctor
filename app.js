import { diagnose, examples } from './core.js'
import './style.css'

const form = document.querySelector('#form')
const source = document.querySelector('#source')
const output = document.querySelector('#result')
const status = document.querySelector('#status')

function element(tag, text) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  return node
}

function link(label, url) {
  const node = element('a', label)
  node.href = url
  node.target = '_blank'
  node.rel = 'noopener noreferrer'
  return node
}

function reset() {
  output.hidden = true
  output.replaceChildren()
  status.textContent = ''
}

function render(log, isExample) {
  reset()
  const result = diagnose(log)
  if (!result) {
    status.textContent = '请粘贴日志后再诊断。'
    return
  }
  const { primary, related } = result
  const steps = element('ol')
  for (const step of primary.steps) steps.append(element('li', step))
  output.append(element('h2', primary.title), element('p', primary.reason), element('h3', '下一步'), steps)
  if (primary.reference) output.append(link('查看对应的社区案例', primary.reference))
  if (related.length) {
    const matches = element('ul')
    for (const match of related) matches.append(element('li', match.title))
    const details = element('details')
    details.append(element('summary', '同时出现的错误'), matches)
    output.append(details)
  }
  if (!isExample) {
    const feedback = element('div')
    feedback.className = 'feedback'
    feedback.append(element('p', '这个诊断解决了你的问题吗？反馈页面仅预填诊断编号和处理结果。发布前可编辑。'))
    for (const [answer, label] of [['已解决', '已解决'], ['仍未解决', '仍未解决'], ['再次使用', '我再次用到了它']]) {
      const params = new URLSearchParams({
        title: `[DSH 安装诊断] ${answer} · ${primary.id}`,
        body: '如果愿意，请补充 DSH 版本、你采取的操作，以及是否解决。请勿粘贴完整日志、令牌或私有地址。',
      })
      feedback.append(link(label, 'https://github.com/zjukop3/dsh-plugin-log-doctor/issues/new?' + params))
    }
    output.append(feedback)
  }
  output.hidden = false
  status.textContent = isExample ? '示例诊断完成' : '诊断完成'
}

form.addEventListener('submit', event => {
  event.preventDefault()
  render(source.value, Object.values(examples).includes(source.value.trim()))
})

source.addEventListener('input', reset)

document.querySelector('#clear').addEventListener('click', () => {
  source.value = ''
  reset()
  source.focus()
})

for (const button of document.querySelectorAll('[data-example]')) {
  button.addEventListener('click', () => {
    source.value = examples[button.dataset.example]
    render(source.value, true)
  })
}
