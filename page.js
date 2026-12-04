export const panel = `<form id="form">
  <label class="field" for="source">安装或更新日志</label>
  <textarea id="source" maxlength="65000" rows="8" required spellcheck="false" placeholder="粘贴报错和前后几行，例如 ERR_PNPM_FETCH_404"></textarea>
  <div class="actions"><button>诊断日志</button><button type="button" class="secondary" id="clear">清空</button></div>
</form>
<div class="examples" aria-label="示例日志">
  <span>试用示例</span>
  <button type="button" class="secondary" data-example="registry-404">Registry 404</button>
  <button type="button" class="secondary" data-example="already-installed">更新回滚</button>
  <button type="button" class="secondary" data-example="build-policy">构建脚本被拦</button>
</div>`

export default {
  title: 'DSH 插件安装诊断',
  description: '粘贴安装或更新失败的日志，在本地查看错误原因和下一步。',
  footer: '日志只在当前浏览器解析，不上传或保存。',
  content: panel,
  standalone: true,
}
