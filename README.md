# Google AI Studio 简体中文汉化包

为 [Google AI Studio](https://aistudio.google.com/) 提供低开销、兼容 Angular SPA 与 Trusted Types 的简体中文 Tampermonkey（篡改猴）汉化脚本，支持 GitHub 自动检查更新。

## 一键安装（支持自动更新）

> 前置条件：浏览器已安装 [Tampermonkey（篡改猴）](https://www.tampermonkey.net/) 或兼容的用户脚本管理器（Violentmonkey / ScriptCat）。

- **GitHub Raw 主安装链接（推荐）**：
  [点击安装 aistudio-zh-cn.user.js](https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/aistudio-zh-cn.user.js)
- **jsDelivr 国内镜像安装链接（备用）**：
  [点击安装（镜像）aistudio-zh-cn.user.js](https://cdn.jsdelivr.net/gh/Timk-ztls/aistudio-zh-cn@main/aistudio-zh-cn.user.js)

> **从旧版手动粘贴脚本升级**：本脚本保留一致的 `@name`（`Google AI Studio 简体中文汉化`）与 `@namespace`（`https://aistudio.google.com/`）。直接点击上方安装链接后，Tampermonkey 会提示 **「升级」/「重新安装」**，确认即可覆盖旧版并保留配置，不会产生重复脚本。

## 自动更新机制

- 脚本头部通过 `@updateURL` 指向轻量元数据文件 [`aistudio-zh-cn.meta.js`](https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/aistudio-zh-cn.meta.js)（仅检查 `@version` 是否递增），通过 `@downloadURL` 指向 [`aistudio-zh-cn.user.js`](https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/aistudio-zh-cn.user.js)。
- **自动更新**：Tampermonkey 默认会按周期自动检查 `.meta.js` 的版本号并在检测到更新时自动拉取或弹窗提示。
- **手动立即更新**：打开 Tampermonkey 管理面板 → 选中「Google AI Studio 简体中文汉化」→ 点击 **「检查用户脚本更新」** 即可立刻拉取最新版本。

## 核心特性

- **高质量实时词库**：基于 2026 版 Google AI Studio 实时 DOM 采集，内置 **524 条**精确 UI 词条 + **39 条**动态正则规则（另含 Build 页拆分动画标题作用域规则），覆盖左侧导航栏、顶部操作栏、对话操作条与输入框、媒体/工具菜单、右侧运行设置面板（文本 / 图像 / 视频 / 实时音频 / 决策）、模型选择面板（含说明、定价与发布日期）、安全设置弹窗、用户设置弹窗（通用 / 演练场 / 构建 / 隐私）、命令面板（`Ctrl /`）、Build 构建页、应用广场、历史记录以及信息中心子页面。
- **零内容污染**：严格跳过用户提示词、AI 回复正文（`ms-cmark-node` / `ms-text-chunk`）、思维链摘要细节、代码编辑器（Monaco / CodeMirror）、输入框内容以及自定义对话标题，同时保留模型名称与技术专有名词。
- **图标字体安全保护**：跳过 Material Symbols / Google Symbols / `mat-icon` / `aria-hidden` 图标连字，避免文字替换掉图标。
- **Trusted Types & Angular 安全**：全程零 `innerHTML` / `outerHTML` / `insertAdjacentHTML` / `eval` / `new Function` / `document.write`，仅原地修改 `textNode.nodeValue`，不破坏 Angular Ivy 数据绑定。
- **流畅无卡顿**：`MutationObserver` 在流式输出时快速短路跳过正文节点，并配合 `requestAnimationFrame` 批量调度。

## 快捷键与菜单操作

- **快捷键 `Alt + Shift + L`**：即时开关汉化（基于 `WeakMap` 无损在简体中文与英文原界面之间切换，状态会持久化保存）。
- **Tampermonkey 扩展菜单**：
  1. `🌐 汉化状态：已开启/已关闭` — 点击切换开关。
  2. `🔄 重新扫描并汉化当前页面` — 在页面结构懒加载后手动补扫。
  3. `📋 采集当前页未汉化词条（复制到剪贴板）` — 提取当前页面尚未翻译的可见 UI 文本与属性，并输出到控制台，方便后续扩充词典。

## 维护与发布新版本

1. 编辑 `aistudio-zh-cn.user.js` 补充词条或修复规则，并递增 `@version`（例如 `1.0.1`）。
2. 运行同步与校验脚本，自动同步 `aistudio-zh-cn.meta.js` 并检查零重复 Key、零图标连字、语法、正则与 Trusted Types 安全：
   ```bash
   node --check aistudio-zh-cn.user.js
   node scripts/verify-and-sync.mjs --sync
   ```
3. 提交并推送至 `main` 分支，GitHub Actions CI 会自动验证，已安装脚本的 Tampermonkey 客户端即可收到更新。

## License

[MIT](./LICENSE)
