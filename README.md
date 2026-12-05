# DeepSeek Harness 插件安装诊断

DSH 插件装不上、更新后回滚、或者提示插件已安装却不能启用时，粘贴安装日志查看原因和下一步。日志在浏览器本地处理。

## 免安装体验

打开 [在线试用页](https://zjukop3.github.io/dsh-plugin-log-doctor/) 粘贴日志，或先点击内置示例。也可以把页面保存到本机离线使用。

## 在 DSH 内安装

在常用的 Web profile 里安装插件。例如 profile 名为 `web` 时：

```sh
dsh plugin --profile web add github:zjukop3/dsh-plugin-log-doctor
```

也可以从 [npm](https://www.npmjs.com/package/dsh-plugin-log-doctor) 安装已发布版本：

```sh
dsh plugin --profile web add --registry https://registry.npmjs.org dsh-plugin-log-doctor@0.1.1
```

打开该 profile 的 DSH Web 服务，并在其地址后输入 `/dsh-plugin-log-doctor/`。使用「插件 → 发现」时，添加 [DSH 工作流索引 0.1.2](https://fastly.jsdelivr.net/npm/dsh-workflow-lab-index@0.1.2/index.json)，然后搜索「DSH 插件安装诊断」。

## 收录的错误

| 日志线索 | 诊断 |
| --- | --- |
| `ERR_PNPM_FETCH_404`、npm `E404` | Registry 没有请求的包 |
| `already-installed` | 已有安装记录或回滚仍需核对 |
| `cannot resolve profile bundle` | 当前 profile 无法解析插件 |
| `ERR_PNPM_TARBALL_INTEGRITY`、`EINTEGRITY` | 安装包完整性或解压错误 |
| `0.0.0-stage` 加版本不匹配错误 | 请求的正式版本尚不可用 |
| 发布版本被 `minimumReleaseAge` 阻止 | 发布冷却期 |
| `ERR_PNPM_IGNORED_BUILDS` | 构建脚本被策略阻止 |
| `ERR_PNPM_NO_MATCHING_VERSION`、`ETARGET` | 当前 registry 无匹配版本 |
| `EAI_AGAIN`、`ENOTFOUND`、`ETIMEDOUT` 等 | Registry 连接失败 |

建议粘贴错误码及前后几行。如果只看到 `Install failed`，请展开详情或复制终端完整错误。诊断只读，页面不会运行安装命令或修改 DSH 设置。打开自愿反馈链接时，仅预填诊断编号和反馈类型，用户可编辑后再提交。

受已验证的包清单范围限制，插件安装目前适用于 DSH `>=0.2.2-rc.1 <0.3.0-0`。免安装页面可用来排查收到的任何上述错误文本。

## 开发

```sh
npm ci
npm test
npm run build
```

`dist/` 是 DSH 插件入口，`docs/index.html` 是无需服务端的试用页。修改诊断规则后用同一条构建命令更新两处产物。
