# Google AI Studio 简体中文汉化包

为 [Google AI Studio](https://aistudio.google.com/) 提供低开销、兼容 Angular SPA 与 Trusted Types 的简体中文 Tampermonkey（篡改猴）汉化脚本，支持 **词库热更新（不升脚本版本）** 与 **脚本逻辑自动更新** 双层更新机制。

## 一键安装

> 前置条件：浏览器已安装 [Tampermonkey（篡改猴）](https://www.tampermonkey.net/) 或兼容的用户脚本管理器（Violentmonkey / ScriptCat）。

- **GitHub Raw 主安装链接（推荐）**：
  [点击安装 aistudio-zh-cn.user.js](https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/aistudio-zh-cn.user.js)
- **jsDelivr 国内镜像安装链接（备用）**：
  [点击安装（镜像）aistudio-zh-cn.user.js](https://cdn.jsdelivr.net/gh/Timk-ztls/aistudio-zh-cn@main/aistudio-zh-cn.user.js)

> **首次切换到词库热更新版提示**：本版脚本保持 `@version` 为 **`1.0.0`**。若之前安装过旧版脚本，请点击上方链接手动覆盖安装一次，之后所有词条更新都会通过在线词库自动热更新，无需再升脚本版本号。

## 双层自动更新机制

### 1. 词库热更新（日常补词条，不升脚本版本号）
- 完整词库独立托管于 [`dict/zh-CN.json`](https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/dict/zh-CN.json)（备用镜像：[jsDelivr](https://cdn.jsdelivr.net/gh/Timk-ztls/aistudio-zh-cn@main/dict/zh-CN.json)）。
- 仅增删/修正词条或声明式正则规则时，**只需修改 `dict/zh-CN.json` 并推送到 `main`**，`aistudio-zh-cn.user.js` 与 `aistudio-zh-cn.meta.js` 的 `@version` 保持不变。
- 客户端启动时先同步读取本地缓存（零闪烁），并在后台每 **10 分钟**通过 ETag 静默检查在线词库；有更新时会自动无损热替换当前页面文字。也可通过油猴菜单 **「⬇️ 立即更新在线词库」** 手动强制拉取。

### 2. 脚本逻辑更新（仅改核心逻辑/权限时递增 `@version`）
- 仅在修改脚本核心逻辑、`@grant` / `@connect` 权限或内置复杂规则函数时，递增 `aistudio-zh-cn.user.js` 的 `@version` 并运行 `node scripts/verify-and-sync.mjs --sync` 同步 [`aistudio-zh-cn.meta.js`](https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/aistudio-zh-cn.meta.js)。
- Tampermonkey 会通过 `@updateURL` / `@downloadURL` 自动检查并更新脚本本体。

## 核心特性

- **高质量实时词库**：基于 2026 版 Google AI Studio 实时 DOM 采集，当前内置精简兜底词典 + 外置 [`dict/zh-CN.json`](https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/dict/zh-CN.json)（**525 条**精确 UI 词条 + **32 条**声明式正则规则 + **7 条**内置复杂逻辑正则规则 + Build 页拆分动画标题规则）。
- **零内容污染**：严格跳过用户提示词、AI 回复正文（`ms-cmark-node` / `ms-text-chunk`）、思维链摘要细节、代码编辑器（Monaco / CodeMirror）、输入框内容以及自定义对话标题，同时保留模型名称与技术专有名词。
- **图标字体安全保护**：跳过 Material Symbols / Google Symbols / `mat-icon` / `aria-hidden` 图标连字，避免文字替换掉图标。
- **Trusted Types & Angular 安全**：全程零 `innerHTML` / `outerHTML` / `insertAdjacentHTML` / `eval` / `new Function` / `document.write`，仅原地修改 `textNode.nodeValue`，不破坏 Angular Ivy 数据绑定。
- **流畅无卡顿**：`MutationObserver` 在流式输出时快速短路跳过正文节点，并配合 `requestAnimationFrame` 批量调度。

## 快捷键与菜单操作

- **快捷键 `Alt + Shift + L`**：即时开关汉化（基于 `WeakMap` 无损在简体中文与英文原界面之间切换，状态会持久化保存）。
- **Tampermonkey 扩展菜单**：
  1. `🌐 汉化状态：已开启/已关闭` — 点击切换开关。
  2. `🔄 重新扫描并汉化当前页面` — 在页面结构懒加载后手动补扫。
  3. `📋 采集当前页未汉化词条（复制到剪贴板）` — 提取当前页面尚未翻译的可见 UI 文本与属性，并输出到控制台，方便扩充词库。
  4. `⬇️ 立即更新在线词库（当前：N 条）` — 绕过 10 分钟检查间隔与缓存，立即拉取并热应用最新 `dict/zh-CN.json`。

## 维护与发布流程

- **只更新词条（不升 `@version`）**：
  1. 编辑 `dict/zh-CN.json`（可按需更新 `updatedAt` 字段），保持 `aistudio-zh-cn.user.js` 的 `@version` 不变。
  2. 运行校验：`node scripts/verify-and-sync.mjs`。
  3. 提交并推送至 `main`，已安装脚本的浏览器会自动或手动热更新词库。
- **修改脚本逻辑（需升 `@version`）**：
  1. 修改 `aistudio-zh-cn.user.js` 并递增 `@version`。
  2. 运行 `node --check aistudio-zh-cn.user.js` 和 `node scripts/verify-and-sync.mjs --sync`。
  3. 提交并推送至 `main`，GitHub Actions CI 校验通过后 Tampermonkey 客户端即可更新脚本本体。

## License

[MIT](./LICENSE)
