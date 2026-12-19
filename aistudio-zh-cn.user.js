// ==UserScript==
// @name         Google AI Studio 简体中文汉化
// @namespace    https://aistudio.google.com/
// @version      1.0.1
// @description  为 Google AI Studio 提供全面、低开销、兼容 Angular SPA 与 Trusted Types 的简体中文界面汉化，支持一键切换原语言、未翻译词条采集与 GitHub 自动更新。
// @author       Timk-ztls
// @license      MIT
// @homepageURL  https://github.com/Timk-ztls/aistudio-zh-cn
// @supportURL   https://github.com/Timk-ztls/aistudio-zh-cn/issues
// @updateURL    https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/aistudio-zh-cn.meta.js
// @downloadURL  https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/aistudio-zh-cn.user.js
// @match        https://aistudio.google.com/*
// @icon         https://www.gstatic.com/aistudio/ai_studio_favicon_2_32x32.png
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_setClipboard
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  const STORAGE_KEY_ENABLED = 'aistudio_zh_cn_enabled';
  const TOAST_ID = 'aistudio-zh-cn-toast';
  const TRANSLATABLE_ATTRS = ['placeholder', 'aria-label', 'title', 'mattooltip'];

  // =========================================================================
  // 1. 精确匹配词典（基于 2026 实时 Google AI Studio DOM 采集）
  //    保留专有名词与模型名（Gemini Neon/Helium/Carbon/Hydrogen 等）
  // =========================================================================
  const EXACT_MAP = Object.assign(Object.create(null), {
    // --- 全局 / 导航栏 / Cookie 横幅 ---
    'Skip to main content': '跳转到主要内容',
    'Explore': '探索',
    'EXPLORE': '探索',
    'Playground': '演练场',
    'Images': '图像',
    'Video': '视频',
    'Audio': '音频',
    'Decisions': '决策',
    'History': '历史记录',
    'Build': '构建',
    'BUILD': '构建',
    'New app': '新建应用',
    'My apps': '我的应用',
    'Gallery': '应用广场',
    'Manage': '管理',
    'MANAGE': '管理',
    'Dashboard': '信息中心',
    'Documentation': '开发文档',
    "What's new": '最新动态',
    'Updates': '更新动态',
    'Settings': '设置',
    'Get API key': '获取 API 密钥',
    'Speed and efficiency in everyday workflows.': '兼顾日常工作流的速度与效率。',
    'Speed & efficiency': '速度与效率',
    'Google AI Studio uses cookies from Google to deliver and enhance the quality of its services and to analyze traffic.':
      'Google AI Studio 使用来自 Google 的 Cookie 来提供和提升服务质量并分析流量。',
    'Learn more': '了解详情',
    'OK, got it': '知道了',
    'Learn more about how Google uses cookies. Opens in a new tab.':
      '了解 Google 如何使用 Cookie（在新标签页中打开）。',

    // --- 顶部栏 / 更多操作菜单 ---
    'Make this an app': '转为应用',
    'Share prompt': '分享提示',
    'Compare mode': '对比模式',
    'New chat': '新建对话',
    'Edit title and description': '编辑标题和描述',
    'Edit prompt title and description': '编辑标题和描述',
    'Already in a new chat': '当前已在新对话中',
    'You need to create and run a prompt in order to share it':
      '需要先创建并运行提示词才能分享',
    'Temporary chat': '临时对话',
    'Temporary chat is not available for Omni': 'Omni 模型暂不支持临时对话',
    'No changes to save': '无更改可保存',
    'Save': '保存',
    'Saved': '已保存',
    'Saving...': '保存中...',
    'Unsaved changes': '有未保存的更改',
    'Make a copy': '创建副本',
    'Copy as Markdown': '复制为 Markdown',
    'Raw Mode': '纯文本模式',
    'Show conversation without markdown formatting':
      '以不含 Markdown 格式的纯文本显示对话',
    'Delete': '删除',
    'Moves to Google Drive Trash (Permanently deleted after 30 days)':
      '移至 Google 云端硬盘回收站（30 天后永久删除）',

    // --- 对话区 / 提示词输入框 / 媒体与工具菜单 / API 密钥弹窗 ---
    'Start typing a prompt to see what our models can do':
      '输入提示词，探索模型的强大能力',
    'Enter a prompt': '输入提示词',
    'Drop files here': '将文件拖放到此处',
    'Run': '运行',
    'Stop': '停止',
    'Send prompt (Ctrl + Enter)\nAppend to prompt (Alt + Enter)':
      '发送提示词 (Ctrl + Enter)\n追加到提示词 (Alt + Enter)',
    'Thought': '思考过程',
    'Thinking...': '思考中...',
    'Model': '模型',
    'User': '用户',
    'Prompt actions': '提示词操作',
    'Response actions': '回复操作',
    'Edit': '编辑',
    'Rerun this turn': '重新生成此轮回复',
    'Open options': '打开选项',
    'Good response': '赞',
    'Bad response': '踩',
    'Branch from here': '从此创建分支',
    'Copy rendered': '复制渲染内容',
    'Copy markdown': '复制 Markdown',
    'Response ready.': '回复已生成。',
    'Sources are provided when a significant portion of the model response comes from a particular source.':
      '当模型回复的主要内容源自特定来源时，会提供对应参考链接。',
    'Display of Search Suggestions is required when using Grounding with Google Search.':
      '使用 Google 搜索联网功能时，必须显示搜索建议。',
    'Conversation turn navigation': '对话轮次导航',
    'Use Arrow Up and Arrow Down to select a turn, Enter to jump to it, and Escape to return to the chat.':
      '使用上下方向键选择对话轮次，按 Enter 跳转，按 Esc 返回对话。',
    'Hide frozen lake': '隐藏动态背景',
    'Show frozen lake': '显示动态背景',
    'Insert images、videos、audio或files': '插入图片、视频、音频或文件',
    'Insert images、videos或files': '插入图片、视频或文件',
    'Insert images, videos, audio, or files': '插入图片、视频、音频或文件',
    'Insert images, videos, or files': '插入图片、视频或文件',
    'Add attachment': '添加附件',
    'Drive': 'Google 云端硬盘',
    'Upload files': '上传文件',
    'Record Audio': '录制音频',
    'Camera': '摄像头',
    'YouTube Video': 'YouTube 视频',
    'Sample Media': '示例媒体',
    'API key selected': '已选择 API 密钥',
    'Open tools menu': '打开工具菜单',
    'Tools menu': '工具菜单',
    'Tools not available for this model': '当前模型不支持工具',
    'Speech to text': '语音转文字',
    'Voice input': '语音输入',
    'Scroll left': '向左滚动',
    'Scroll right': '向右滚动',
    'Unlink': '取消关联',
    'Next': '下一步',
    'Using key': '当前使用密钥',
    'Switch to your subscription': '切换为订阅方案',
    'Balance updates may be delayed. Visit the Google Developer Program page in order to manage your benefits':
      '余额更新可能存在延迟，请访问 Google Developer Program 页面管理您的权益。',

    // --- 右侧运行设置面板（通用 / 文本 / 图像 / 视频 / 实时 / 决策） ---
    'Run settings': '运行设置',
    'Get code': '获取代码',
    'Get SDK code to chat with Gemini': '获取与 Gemini 对话的 SDK 代码',
    'SDK code is not yet available for this model': '该模型暂未提供 SDK 代码',
    'Reset default settings': '重置为默认设置',
    'Close run settings panel': '关闭运行设置面板',
    'Model used to generate response': '用于生成回复的模型',
    'System instructions': '系统指令',
    'Optional tone and style instructions for the model':
      '可选：为模型设置语气和风格指令',
    'Not supported for this model': '当前模型不支持',
    'System instructions are not supported for this model':
      '当前模型不支持系统指令',
    '+ Create new instruction': '+ 新建指令',
    'Instructions are saved in local storage.': '指令保存在本地浏览器存储中。',
    'Delete system instruction': '删除系统指令',
    'Thinking level': '思考深度',
    'Thinking Level': '思考深度',
    'Set the thinking level': '设置思考深度',
    'Thinking mode': '思考模式',
    'Thinking budget': '思考预算',
    'Set thinking budget': '设置思考预算',
    'Minimal': '极简',
    'Low': '低',
    'Medium': '中',
    'High': '高',
    'Extra High': '极高',
    'Default': '默认',
    'Auto': '自动',
    'Off': '关闭',
    'None': '无',
    'Unspecified': '未指定',
    'Optimizes for latency': '优先优化响应速度',
    'Optimized for fastest response and lowest cost':
      '优化以获得最快响应和最低成本',
    'A balanced choice for general purpose use and solid quality':
      '兼顾通用场景与稳定质量的均衡选择',
    '(Recommended) Maximizes reasoning depth': '（推荐）最大化推理深度',
    'Even more reasoning depth for complex tasks': '为复杂任务提供更深度的推理',
    'Temperature': '温度 (Temperature)',
    'Top P': '核采样 (Top P)',
    'Structured outputs': '结构化输出',
    'Generate structured outputs': '生成结构化输出',
    'Edit JSON schema': '编辑 JSON Schema',
    'Code execution': '代码执行',
    'Lets Gemini use code to solve complex tasks':
      '允许 Gemini 通过运行代码解决复杂任务',
    'Function calling': '函数调用',
    'Edit function declarations': '编辑函数声明',
    'Lets you define functions that Gemini can call':
      '允许自定义可供 Gemini 调用的函数',
    'Lets you define functions that Gemini can call\n\n This tool is not compatible with the current active tools.':
      '允许自定义可供 Gemini 调用的函数\n\n此工具与当前已启用的工具不兼容。',
    'Automatic Function Response': '自动函数响应',
    'Enable function calling to get automatically generated responses for your function calls.':
      '启用函数调用后可自动生成函数调用响应。',
    'Grounding with Google Search': 'Google 搜索联网',
    'Remove Grounding with Google Search': '移除 Google 搜索联网',
    'Use Google Search': '使用 Google 搜索',
    'Ground responses with Google Search.': '基于 Google 搜索结果生成回复。',
    'Source:': '来源：',
    'Image search': '图片搜索',
    'Use Image Search': '使用图片搜索',
    'URL context': '网页链接上下文',
    'Browse the url context': '读取网页链接上下文',
    'Expand or collapse tools': '展开或收起工具',
    'Media resolution': '媒体分辨率',
    'Higher resolutions may provide better understanding but use more tokens.':
      '更高分辨率有助于更准确地理解内容，但会消耗更多 Token。',
    'Safety settings': '安全设置',
    'Edit safety settings': '编辑安全设置',
    'Adjust harmful response settings': '调整有害内容过滤设置',
    'Add stop sequence': '添加停止序列',
    'Add stop...': '添加停止词...',
    'End Tokens': '停止序列',
    'Truncate response including and after string':
      '在匹配字符串处（含该字符串）截断回复',
    'Output length': '输出长度',
    'Maximum output tokens': '最大输出 Token 数',
    'Maximum number of tokens in response': '单次回复允许生成的最大 Token 数量',

    // --- 安全设置弹窗 ---
    'Run safety settings': '运行安全设置',
    'Close Run Safety Settings': '关闭运行安全设置',
    'Adjust how likely you are to see responses that could be harmful. Content is blocked based on the probability that it is harmful. This only applies to text outputs.':
      '调整看到潜在有害回复的概率阈值。系统会基于内容有害的可能性进行拦截（仅适用于文本输出）。',
    'You are responsible for ensuring that safety settings for your intended use case comply with the':
      '您有责任确保所选安全设置符合您的使用场景并遵守',
    'Terms': '服务条款',
    'and': '和',
    'Use Policy': '使用政策',
    'Harassment': '骚扰内容',
    'Hate': '仇恨言论',
    'Sexually Explicit': '色情露骨内容',
    'Dangerous Content': '危险内容',
    'Civic Integrity': '公民诚信',
    'Block none': '不拦截',
    'Block few': '少量拦截',
    'Block some': '中度拦截',
    'Block most': '严格拦截',
    'Reset defaults': '恢复默认',

    // --- 图像 / 视频 / 实时音频控件 ---
    'Output format': '输出格式',
    'Output format that the model should generate': '模型应生成的输出格式',
    'Images & text': '图像与文本',
    'Images only': '仅图像',
    'Aspect ratio': '宽高比',
    'Aspect ratio of the generated output': '生成输出的宽高比',
    'Resolution': '分辨率',
    'Video Resolution': '视频分辨率',
    'Resolution of the generated images': '生成图像的分辨率',
    'Resolution of the generated video': '生成视频的分辨率',
    'Background': '背景',
    'Background transparency mode for generated images':
      '生成图像的背景透明模式',
    'Opaque': '不透明',
    'Transparent': '透明',
    'Video duration': '视频时长',
    'Video duration in seconds': '视频时长（秒）',
    'Duration of the generated video in seconds': '生成视频的时长（秒）',
    'Frame rate': '帧率',
    'Video Frame Rate': '视频帧率',
    'Frame rate of the generated video is currently limited to 24fps on Gemini Omni 1.2 Flash':
      'Gemini Omni 1.2 Flash 当前仅支持 24fps 视频帧率',
    'Video task': '视频任务',
    'Video Task': '视频任务',
    'Task for video generation': '视频生成任务类型',
    'Voice': '音色',
    'Select the model voice from Voice Library': '从音色库中选择模型音色',
    'Select the model voice': '选择模型音色',
    'Start talking live': '开始实时对话',
    'Share my screen': '共享屏幕',
    'Stream my webcam': '开启摄像头',
    'Select camera source': '选择摄像头',
    'Start screen sharing': '开始共享屏幕',
    'Screen': '屏幕',

    // --- 模型选择面板 ---
    'Model selection': '选择模型',
    'Model carousel': '模型列表',
    'Search for a model or agent': '搜索模型或智能体',
    'Clear search query': '清空搜索词',
    'Periodic table of Gemini': 'Gemini 模型元素周期表',
    'Starred': '已收藏',
    'All': '全部',
    'Featured': '精选',
    'Live': '实时',
    'Music': '音乐',
    'Agents': '智能体',
    'New': '新',
    'Star model': '收藏模型',
    'Unstar model': '取消收藏',
    'Copy to clipboard': '复制到剪贴板',
    'Developer docs': '开发者文档',
    'developer guide docs': '开发者文档',
    'API pricing per 1M tokens.': '每百万 Token 的 API 定价。',
    'API pricing per 1M tokens.\nUsage in AI Studio UI is free of charge when no API key is selected':
      '每百万 Token 的 API 定价。\n未选择 API 密钥时，在 AI Studio 网页界面中使用免费。',
    'API pricing per 1M tokens. Audio tokens correspond to 25 tokens per second of audio. Estimated blended rate is ~$0.0032 per minute (assuming ~175 output text tokens per minute).\nUsage in AI Studio UI is free of charge when no API key is selected':
      '每百万 Token 的 API 定价。音频按每秒 25 个 Token 计算，综合估算费率约每分钟 $0.0032（按每分钟约 175 个输出文本 Token 计）。\n未选择 API 密钥时，在 AI Studio 网页界面中使用免费。',

    // 模型卡片说明
    'Frontier-level intelligence with fast end-to-end task completion across complex software engineering, analytical, and science workflows.':
      '具备前沿级智能水平，在复杂软件工程、分析与科研工作流中实现快速端到端任务交付。',
    'Best-in-class intelligence with speed and efficiency for high-volume workloads, parallel subagents, and complex everyday tasks.':
      '兼顾顶尖智能、速度与效率，适合高并发工作负载、并行子智能体及复杂日常任务。',
    'An efficient model with cutting-edge intelligence for fast, dependable execution across coding, agentic workflows, and multimodal knowledge work.':
      '高效且具备前沿智能的模型，可在编程、智能体工作流及多模态知识工作中快速可靠地执行任务。',
    'Our most intelligent frontier model built for sustained long-horizon agentic tasks across coding, knowledge work, and science.':
      '我们最智能的前沿模型，专为编程、知识工作及科研领域的长周期智能体任务打造。',
    'Our most intelligent Flash model, engineered for long-horizon software engineering, autonomous agents, and complex enterprise workflows.':
      '我们最智能的 Flash 模型，面向长周期软件工程、自主智能体和复杂企业工作流优化。',
    'Frontier model for calibrated yes/no, choice, and rubric decisions across text, images, audio, video, and PDFs.':
      '前沿决策模型，可在文本、图像、音频、视频和 PDF 上完成校准的是/否、选择及评分规则判断。',
    'Fast, calibrated yes/no, choice, and rubric decisions across text, images, audio, video, and PDFs.':
      '快速且经过校准的是/否、选择及评分规则决策模型，支持文本、图像、音频、视频和 PDF。',
    'Our fastest, most cost-effective 3.5 model for high-throughput execution.':
      '我们速度最快、性价比最高的 3.5 系列模型，适合高吞吐任务执行。',
    'Our previous-generation Pro model for complex reasoning, multimodal understanding, and general coding tasks.':
      '上一代 Pro 模型，适用于复杂推理、多模态理解和通用编程任务。',
    'Our previous generation Flash model, balancing speed and multimodal capabilities across general agentic and everyday tasks.':
      '上一代 Flash 模型，在通用智能体与日常任务中兼顾速度与多模态能力。',
    'Our most cost-efficient model, optimized for high-volume agentic tasks, translation, and simple data processing.':
      '我们最具成本效益的模型，针对高频智能体任务、翻译和轻量数据处理优化。',
    'Our legacy Flash model, providing baseline speed and intelligence.':
      '旧版 Flash 模型，提供基础的速度与智能表现。',
    'Next-generation image generation and precision editing model with native alpha transparency, layer decomposition, object segmentation, and enhanced spatial control.':
      '新一代图像生成与精细编辑模型，支持原生 Alpha 透明通道、图层分解、对象分割及增强空间控制。',
    'High-quality image generation and editing model with enhanced factuality, visual fidelity, and multi-turn consistency at Flash scale.':
      '高质量图像生成与编辑模型，在 Flash 级速度下提供更强的事实性、画面保真度与多轮一致性。',
    'Our smallest and most cost effective image generation and editing model, built for at scale usage.':
      '我们体积最小、成本最低的图像生成与编辑模型，专为规模化使用打造。',
    'Pro-level visual intelligence with Flash-speed efficiency and reality-grounded generation capabilities.':
      '具备 Pro 级视觉智能、Flash 级响应效率以及结合现实信息联网生成能力的图像模型。',
    'State-of-the-art image generation and editing model.':
      '先进的图像生成与编辑模型。',
    'Our state-of-the-art image generation and editing model.':
      '我们先进的图像生成与编辑模型。',
    'High-accuracy speech-to-text model for pre-recorded audio up to 8 hours, with word-level timestamps, speaker diarization, custom vocabulary, and smart transcription.':
      '高精度语音转文字模型，支持最长 8 小时的预录音频，具备词级时间戳、说话人分离、自定义词表和智能转写。',
    'Our specialized, high-accuracy speech-to-text model optimized for processing pre-recorded files and static payloads. Engineered to deliver deep, structured transcripts with rich archival metadata.':
      '专为预录文件和静态音频优化的高精度语音转文字模型，可输出结构化深度转写文本及丰富的归档元数据。',
    'An alias to our latest Pro model which changes over time.':
      '指向我们最新 Pro 模型的别名，会随版本更新自动切换。',
    'An alias to our latest Flash model which changes over time.':
      '指向我们最新 Flash 模型的别名，会随版本更新自动切换。',
    'An alias to our latest Flash-Lite model which changes over time.':
      '指向我们最新 Flash-Lite 模型的别名，会随版本更新自动切换。',
    'Embodied reasoning model delivering advanced video understanding, spatial reasoning, multi-step tool orchestration, and multi-robot collaboration for robotics tasks.':
      '具身推理模型，提供面向机器人任务的高级视频理解、空间推理、多步工具编排和多机器人协同能力。',
    'Embodied reasoning model optimized for real-time text streaming. Delivers advanced video understanding, spatial reasoning, multi-step tool orchestration, and multi-robot collaboration at faster speeds.':
      '针对实时文本流优化的具身推理模型，以更快速度提供高级视频理解、空间推理、多步工具编排和多机器人协同能力。',
    'Full-duplex audio-visual model for real-time voice, camera, and screen conversations with backchanneling, seamless barge-in, and live visual understanding.':
      '全双工音视频模型，支持实时语音、摄像头和屏幕共享对话，具备自然附和、无缝打断和实时视觉理解能力。',

    // --- 设置菜单 & 用户设置弹窗（全部 4 个标签页） ---
    'User settings': '用户设置',
    'Other products': '其他产品',
    'View AI Studio and Gemini status': '查看 AI Studio 与 Gemini 服务状态',
    'View AI Studio and Gemini status page': '查看 AI Studio 与 Gemini 服务状态',
    'Billing Support': '结算支持',
    'Terms of service': '服务条款',
    'Privacy policy': '隐私权政策',
    'General': '通用',
    'Privacy': '隐私',
    'Search settings': '搜索设置',
    'Settings sections': '设置分类',
    'Close settings': '关闭设置',
    'Appearance': '外观',
    'Light': '浅色',
    'Dark': '深色',
    'System': '跟随系统',
    'Input': '输入',
    'Submit prompt with': '提交提示词快捷键',
    'Enter adds a new line': '按 Enter 换行',
    'Submit: Ctrl + Enter\nNewline: Enter': '提交：Ctrl + Enter\n换行：Enter',
    'Submit: Enter\nNewline: Shift + Enter': '提交：Enter\n换行：Shift + Enter',
    'Autocomplete': '自动补全',
    'Show predictive text suggestions as you type': '输入时显示智能补全建议',
    'Enable autocomplete suggestions while typing': '开启输入时自动补全建议',
    'Disable autocomplete suggestions': '关闭自动补全建议',
    'Microphone': '麦克风',
    'Used for voice input and dictation': '用于语音输入与听写',
    'No microphones found.': '未检测到麦克风。',
    'Chat layout': '对话布局',
    'Bubbles': '气泡样式',
    'Classic': '经典样式',
    'Default language': '默认语言',
    'Selected first when opening code snippets': '打开代码片段时默认选中的语言',
    'Include chat history': '包含对话历史',
    'Add earlier turns to generated snippets': '在生成的代码片段中包含历史轮次',
    'Defaults': '默认选项',
    'Default framework': '默认框架',
    'Used when starting a new app': '新建应用时默认使用',
    'Notifications': '通知',
    'Build notifications': '构建通知',
    'Notify you in the browser when a build finishes':
      '构建完成时通过浏览器通知您',
    'Enable Build notifications': '开启构建通知',
    'Disable Build notifications': '关闭构建通知',
    'Code editor': '代码编辑器',
    'Word wrap': '自动换行',
    'Line numbers': '显示行号',
    'Minimap': '代码缩略图',
    'Show a compact overview beside the scrollbar': '在滚动条旁显示代码概览',
    'Font ligatures': '字体连字',
    'Combine multi-character operators like =>':
      '将 => 等多字符运算符合并显示',
    'Code folding': '代码折叠',
    'Collapse and expand code blocks': '支持折叠和展开代码块',
    'Sticky scroll': '粘性滚动',
    'Keep enclosing blocks pinned while scrolling': '滚动时在顶部固定当前作用域',
    'Indentation guides': '缩进参考线',
    'Account': '账号',
    'Signed in as': '当前登录账号',
    'Service terms': '服务条款',
    'Paid services': '付费服务',
    'Legal': '法律信息',

    // --- 命令面板 (Ctrl /) ---
    'Command Palette': '命令面板',
    'Start a chat or vibe code an app': '发起对话或通过氛围编程构建应用',
    'Vibe code an app': '通过氛围编程构建应用',
    'Start a chat with a model': '与模型开始对话',
    'Search the Gemini API documentation': '搜索 Gemini API 文档',
    'Create an API key': '创建 API 密钥',
    'View keyboard shortcuts': '查看键盘快捷键',
    'Recent activity': '最近活动',
    'Chat session': '对话会话',
    'Vibe coding session': '氛围编程会话',

    // --- 欢迎页副标题 / 示例提示词 / Build 构建页 / 应用广场 ---
    'Ask, reason, and build. Start with a prompt or remix an app from the gallery.':
      '提问、推理与构建。输入提示词开始对话，或复刻应用广场中的项目。',
    'Generate and edit images up to 8K with native transparency, layer decomposition, precise cutouts, and grounded design.':
      '生成和编辑最高 8K 的图像，支持原生透明通道、图层分解、精准抠图与联网参考设计。',
    'Generate and edit up to 15 seconds of video with native audio from text, images and video, with stronger character and subject consistency.':
      '通过文本、图像或视频生成和编辑最长 15 秒的带原生音频视频，具备更强的人物与主体一致性。',
    'Talk naturally in real time over voice, camera, or screen share. Interrupt anytime or try an interactive app.':
      '通过语音、摄像头或屏幕共享进行自然的实时对话，随时可打断交流或体验互动应用。',
    'Our fastest, most capable model for the Decisions API. Full native multimodality, zero output tokens.':
      '面向 Decisions API 的最快最强模型，支持原生全模态理解与零输出 Token 决策。',
    'Prompts to try': '推荐尝试',
    // Video (Omni 1.2 Flash) 推荐示例
    'Lock a Snorricam on a charging knight': '用 Snorricam 镜头锁定冲锋骑士',
    'Crash-zoom out from a castaway to his island': '从荒岛求生者急拉镜头至整座孤岛',
    'Tilt down and dolly in to a speaking archivist': '俯摇并推镜头至正在讲述的档案管理员',
    'Ramen bar diorama, first to last frame': '拉面馆微缩景观（首尾帧生成）',
    'Four-character conservatory scene': '四人温室花房对话场景',
    'Hive science explainer with live callouts': '带实时标注的蜂巢科普短片',
    // Playground (Neon) / Images (Nano Banana 3) / Decisions 推荐示例
    'Why blue neon signs are not actually neon': '为什么蓝色霓虹灯里其实装的不是氖气',
    "Tour the world's great vintage neon signs": '探索世界各地经典复古霓虹灯招牌',
    'Spot what goes wrong when apps handle money': '找出应用处理金额时容易出错的地方',
    'Simulate a phantom traffic jam in JavaScript': '用 JavaScript 模拟幽灵堵车现象',
    'Finance Report & Explorer (Template)': '财务报告与分析浏览器（模板）',
    'Narrated Storybook Maker (Template)': '有声绘本生成器（模板）',
    'Chat with your CSV (Template)': '与 CSV 数据对话（模板）',
    'Split a photo into transparent layers': '将照片拆分为多个透明图层',
    'Cut out an object onto transparency': '精准抠出主体并保留透明背景',
    'Generate a transparent die-cut sticker': '生成透明背景模切贴纸',
    'Design a grounded exact-color infographic': '设计基于真实资料与精准配色的信息图',
    'Gemini Decisions API Playground': 'Gemini Decisions API 演练场',
    'Doorstep Parcels QA': '门口包裹质检',
    'Speed Sketch': '极速草图',
    'Previous apps': '上一组应用',
    'Next apps': '下一组应用',
    'App pages': '应用分页',
    'Default mode': '默认模式',
    'Select mode': '选择模式',
    'Suggest an app': '推荐应用创意',
    'Send prompt': '发送提示词',
    'Build an Android app': '构建 Android 应用',
    'Create editable layers': '创建可编辑图层',
    'Sort, score & decide': '分类、评分与决策',
    'Live translation': '实时翻译',
    'Create playable worlds': '创建可玩世界',
    'Create a game': '创建游戏',
    'Analyze docs & files': '分析文档与文件',
    'Run deep research': '深度研究',
    'Smart search & match': '智能搜索与匹配',
    'Three.js 3D scenes': 'Three.js 3D 场景',
    'Build an XR Blocks app': '构建 XR Blocks 应用',
    'Convert text to speech': '文字转语音',
    'Generate music': '生成音乐',
    'Add database and auth': '添加数据库与鉴权',
    'Add a SQL database': '添加 SQL 数据库',
    'Add voice conversations': '添加语音对话',
    'Animate images into video': '图像生成视频',
    'Use Google Search data': '接入 Google 搜索数据',
    'Use Google Maps data': '接入 Google 地图数据',
    'Generate high-quality images': '生成高质量图像',
    'Add Gemini intelligence': '接入 Gemini 智能能力',
    'Add a Gemini chatbot': '添加 Gemini 聊天机器人',
    'Generate video from text': '文生视频',
    'Control image aspect ratios': '控制图像宽高比',
    'Analyze images': '分析图像',
    'Add low-latency responses': '启用低延迟响应',
    'Analyze video content': '分析视频内容',
    'Transcribe audio': '转写音频',
    'Enable high thinking': '启用高深度思考',
    'Create a native app with Kotlin and the Android SDK':
      '使用 Kotlin 和 Android SDK 创建原生应用',
    'Generate editable SVG layers with Nano Banana 3':
      '使用 Nano Banana 3 生成可编辑的 SVG 图层',
    'Fast, free checks, sorting & scoring with Gemini Decisions':
      '使用 Gemini Decisions 进行快速免费的校验、分类与评分',
    'Real-time speech translation in 70+ languages':
      '支持 70 多种语言的实时语音翻译',
    'Interactive real-time video worlds with Genie 4':
      '使用 Genie 4 构建可交互的实时视频世界',
    'Add maps, routes, real-world places, and more':
      '添加地图、路线和真实地点等信息',
    'Interactive games with physics and controls':
      '构建包含物理效果和交互操控的游戏',
    'Read & summarize PDFs, Word, Excel, and slides':
      '读取并总结 PDF、Word、Excel 和演示文稿',
    'In-depth cited web research reports with Gemini':
      '使用 Gemini 生成附带引用来源的深度联网研究报告',
    'Search text, photos & audio by meaning with Gemini':
      '使用 Gemini 按语义搜索文本、图片和音频',
    'Interactive 3D scenes with Three.js': '使用 Three.js 构建交互式 3D 场景',
    'Create a spatial WebXR app with XR Blocks':
      '使用 XR Blocks 创建空间计算 WebXR 应用',
    'Access Drive files and folders': '访问 Google 云端硬盘文件与文件夹',
    'Transform your spreadsheet data': '处理与转换电子表格数据',
    'Manage emails with code': '用代码管理邮件',
    'Create & manage events': '创建与管理日程活动',
    'Build custom Google Docs workflows': '构建自定义 Google 文档工作流',
    'Integrate your slide decks': '集成演示文稿幻灯片',
    'Create and manage tasks': '创建与管理待办任务',
    'Read and summarize Chat spaces': '读取并总结 Google Chat 聊天空间',
    'Collect responses simply & effectively': '简洁高效地收集表单回复',
    'Organize ideas and notes': '整理灵感与笔记',
    'Streamline video meeting workflows': '简化视频会议工作流',
    'Sync & manage your contacts': '同步与管理联系人',
    'Natural-sounding speech & dialogue with Gemini TTS':
      '使用 Gemini TTS 生成自然流畅的语音与对话',
    'AI music generation with Lyria': '使用 Lyria 生成 AI 音乐',
    'Firestore & Auth with Firebase': '集成 Firebase Firestore 数据库与身份认证',
    'PostgreSQL database with Cloud SQL': '集成 Cloud SQL PostgreSQL 数据库',
    'Real-time voice with the Gemini Live API':
      '集成 Gemini Live API 实时语音能力',
    'Turn images into cinematic video with Gemini Omni Flash':
      '使用 Gemini Omni Flash 将图像转换为电影感视频',
    'Access real-time info with Search Grounding':
      '通过搜索联网获取实时信息',
    'Access real-time info with Maps Grounding':
      '通过地图联网获取实时地理信息',
    'Studio-quality 4K images with Nano Banana 3':
      '使用 Nano Banana 3 生成影室级 4K 图像',
    'The best Gemini model is chosen automatically':
      '自动选择最适合的 Gemini 模型',
    'Context-aware chat powered by Gemini': '由 Gemini 驱动的上下文感知对话',
    'Text-to-video generation with Gemini Omni Flash':
      '使用 Gemini Omni Flash 根据文本生成视频',
    'Choose exact image aspect ratios': '自定义精确的图像宽高比',
    'Upload & understand images with Gemini Neon':
      '使用 Gemini Neon 上传并理解图像内容',
    'Lightning-fast responses with Gemini 3.5 Flash-Lite':
      '使用 Gemini 3.5 Flash-Lite 获得极速响应',
    'Summarize & extract info from video with Gemini Neon':
      '使用 Gemini Neon 总结并提取视频信息',
    'Live & file audio transcription with Gemini 3.5 Transcribe':
      '使用 Gemini 3.5 Transcribe 进行实时与文件音频转写',
    'Extended reasoning for complex queries with Gemini Carbon':
      '使用 Gemini Carbon 对复杂问题进行扩展推理',
    'Shared with me': '与我共享',
    'Gallery apps': '广场应用',
    'Browse all': '浏览全部',
    'Filter apps': '筛选应用',
    'Filter your apps': '筛选您的应用',
    'Filter the list of my apps': '筛选我的应用列表',
    'Apps': '应用',
    'By you': '我创建的',
    'Recents': '最近',
    'By others': '他人分享',
    'Loading your apps.': '正在加载您的应用...',
    'Explore gallery': '浏览应用广场',
    'Explore the gallery': '浏览应用广场',
    'Create new app': '新建应用',
    'Create a new app': '新建应用',
    'Search for an app': '搜索应用',
    'Remix this app': '复刻此应用',
    'Start building': '开始构建',
    'All apps': '全部应用',
    'App & Website Templates': '应用与网站模板',
    'Managed Agents': '托管智能体',
    'Games and Visualizations': '游戏与可视化',
    'Multimodal understanding': '多模态理解',
    'Tools and MCP': '工具与 MCP',
    'Code gen': '代码生成',
    'Developer quickstarts': '开发者快速入门',
    'Search across hundreds of apps created using Gemini models on AI Studio...':
      '在 AI Studio 数百个由 Gemini 模型创建的应用中搜索...',
    'Search gallery': '搜索应用广场',
    'Instructions': '指令',

    // --- 历史记录 (/app/library) ---
    'My files': '我的文件',
    'Shared': '已共享',
    'Created by you': '由您创建',
    'Untitled prompt': '未命名提示',
    'Open in Drive': '在 Google 云端硬盘中打开',
    'Loading more...': '正在加载更多...',
    'Do not run safety filters': '不启用安全过滤',
    'Select library view': '选择视图',
    'Click to clear search query': '清空搜索词',
    'More options': '更多选项',
    'Sort': '排序',

    // --- 信息中心子页面 (/app/usage, /app/rate-limit, /app/agent-dashboard, /app/logs) ---
    'Usage data may take up to 15 minutes to update.':
      '用量数据更新可能存在最多 15 分钟延迟。',
    'Usage data may take up to 15 minutes to update. Usage information displayed is for the API and does not reflect AI Studio usage, which is offered free of charge (when no API key is selected). For latency/traffic data & method filtering please visit the':
      '用量数据更新可能存在最多 15 分钟延迟。此处仅显示 API 用量，不包含 AI Studio 网页端免费用量（未选择 API 密钥时）。如需延迟、流量数据及方法筛选，请前往',
    'Peak requests per minute': '每分钟请求数峰值',
    'Peak input tokens per minute': '每分钟输入 Token 数峰值',
    'Peak requests per day': '每日请求数峰值',
    'No agents yet': '暂无智能体',
    'See the quickstart guide to create your first agent with custom instructions, skills, and a sandboxed environment.':
      '参阅快速入门指南，使用自定义指令、技能和沙盒环境创建您的第一个智能体。',
    'View quickstart': '查看快速入门',
    'Agent details': '智能体详情',
    'New! Gemini Interactions API': '全新上线！Gemini Interactions API',
    'All Interactions API requests are stored by default in order to enable stateful features. View a history of your Gemini Interactions API calls, which includes multi-turn conversations, agent, and stateful interactions. All logged data remains private to your project.':
      '为支持有状态功能，所有 Interactions API 请求默认会被保存。您可在此查看多轮对话、智能体及有状态交互的调用历史；所有日志数据仅对您的项目私密可见。',
    'Change settings': '更改设置',
    'Dismiss': '关闭',
    'Gemini API Logs': 'Gemini API 日志',
    'Docs': '文档',
    'Enabled': '已启用',
    'Disabled': '已禁用',
    'Dataset': '数据集',
    'All datasets': '全部数据集',
    'Filter by dataset': '按数据集筛选',
    'Add a filter': '添加筛选条件',
    'Items per page selection': '每页显示条数',
    'Choose visible columns': '选择显示列',
    'Choose columns to show or hide.': '选择要显示或隐藏的列。',
    'Gemini API log settings': 'Gemini API 日志设置',
    'View and manage settings': '查看并管理设置',
    'Logs containing videos or PDFs are currently not supported.':
      '暂不支持包含视频或 PDF 的日志。',
    'Storage is enabled for both GenerateContent API (standard Gemini API) and Interactions API.':
      'GenerateContent API（标准 Gemini API）和 Interactions API 均已开启存储。',

    // --- 最新动态 (What's New) 弹窗 ---
    'Try in Playground': '在演练场体验',
    'Try in Build Mode': '在构建模式体验',
    'Build an AI App': '构建 AI 应用',
    'Build your own AI app in minutes, then share it with a friend or with the world.':
      '几分钟内构建您自己的 AI 应用，并与好友或全世界分享。',
    'Build with Google Maps': '使用 Google Maps 构建',
    'Our low-latency, real-time dialogue model optimized for fluid, uninterrupted conversations with optional thinking and seamless, background async function calling.':
      '低延迟实时对话模型，针对流畅不中断的对话优化，支持可选思考与无缝后台异步函数调用。',
    'Our most advanced music generation and editing model for 48 kHz stereo songs up to 5 minutes, supporting instrumental audio references and iterative song and stem editing.':
      '我们最先进的音乐生成与编辑模型，支持生成最长 5 分钟的 48 kHz 立体声歌曲，支持纯音乐参考以及迭代式歌曲与分轨编辑。',
    'Next-generation image generation and precision editing with native alpha transparency, layer decomposition, object segmentation, and enhanced spatial control.':
      '新一代图像生成与精细编辑能力，支持原生 Alpha 透明通道、图层分解、对象分割及增强空间控制。',
    "Real-time speech-to-speech translation for 70+ languages. Starts translating while the speaker is still talking, keeps the speaker's voice or uses a preset voice, and auto-detects the spoken language for two-way conversations.":
      '支持 70 多种语言的实时语音互译。可在说话人话音未落时就开始翻译，保留原声或选用预设音色，并自动检测双向对话语种。',
    'Our first real-time interactive world model. Generate, explore, and direct dynamic 3D-consistent video and native audio environments on the fly using text prompts, a starting reference image, and live keyboard and mouse controls.':
      '我们首个实时交互式世界模型。通过文本提示、起始参考图以及实时键鼠操控，即时生成、探索并执导具有 3D 一致性的动态视频与原生音频环境。',
    'Build interactive 3D tours, neighborhood guides, or route planners, and more. Try it today with zero setup, or easily link your existing Google Cloud project.':
      '构建交互式 3D 导览、周边指南、路线规划等功能。立即零配置体验，或轻松关联现有 Google Cloud 项目。',
    'Generate and edit videos from 3 to 15 seconds with native audio, stronger character and subject consistency, and 4K upscaling. Available to AI Pro, AI Ultra and paid API key users.':
      '生成和编辑 3 至 15 秒的带原生音频视频，具备更强的人物与主体一致性，并支持 4K 超分放大。面向 AI Pro、AI Ultra 及付费 API 密钥用户开放。',
    'Prompt custom voices from scratch, direct two-speaker dialogue, and trigger natural vocal bursts.':
      '通过提示词从零定制音色，执导双人对话，并触发自然的人声情绪爆发音效。',
    'Our high-precision audio model engineered for complex tasks, capable of in-depth reasoning while speaking with natural verbal cues.':
      '专为复杂任务打造的高精度音频模型，可在语音交流的同时进行深度推理并给出自然口语提示。',
    'Our advanced, full-song generative model offering enhanced audio fidelity and vocal clarity, optimized for precise prompt adherence and rich musical arrangements.':
      '先进的完整歌曲生成模型，提供更高的音频保真度与人声清晰度，针对提示词遵循和丰富编曲深度优化。',
    'Our next-generation Flash model, offering enhanced thinking capabilities, advanced multimodal reasoning, and high performance is now available.':
      '新一代 Flash 模型现已上线，带来更强的思考能力、先进的多模态推理和卓越性能。',
    'Our ultra-low latency, real-time streaming speech-to-text model. Engineered to transcribe live audio inputs on-the-fly with rapid-fire textual updates.':
      '超低延迟实时流式语音转文字模型，专为高速连续输出实时音频转写文本而设计。',
  });

  // 静态页面标题映射（仅替换已知系统标题，不动自定义对话标题）
  const TITLE_MAP = Object.assign(Object.create(null), {
    'History | Google AI Studio': '历史记录 | Google AI Studio',
    'Build | Google AI Studio': '构建 | Google AI Studio',
    'API keys | Google AI Studio': 'API 密钥 | Google AI Studio',
    'Projects | Google AI Studio': '项目 | Google AI Studio',
    'Usage | Google AI Studio': '用量 | Google AI Studio',
    'Rate Limit | Google AI Studio': '速率限制 | Google AI Studio',
    'Spend | Google AI Studio': '支出 | Google AI Studio',
    'Billing | Google AI Studio': '结算 | Google AI Studio',
    'Agents | Google AI Studio': '智能体 | Google AI Studio',
    'Logs | Google AI Studio': '日志 | Google AI Studio',
  });

  // 标题/名称单元格中允许汉化的静态占位词
  const STATIC_HEADINGS = new Set([
    'Playground',
    'History',
    'Build',
    'Untitled prompt',
    'Created by you',
  ]);

  // 时间单位映射
  const REL_UNIT_MAP = {
    second: '秒',
    seconds: '秒',
    minute: '分钟',
    minutes: '分钟',
    hour: '小时',
    hours: '小时',
    day: '天',
    days: '天',
    week: '周',
    weeks: '周',
    month: '个月',
    months: '个月',
    year: '年',
    years: '年',
  };

  // =========================================================================
  // 2. 动态正则规则
  // =========================================================================
  const MONTH_MAP = {
    January: '1',
    February: '2',
    March: '3',
    April: '4',
    May: '5',
    June: '6',
    July: '7',
    August: '8',
    September: '9',
    October: '10',
    November: '11',
    December: '12',
  };

  function translateModalityPrefix(prefix) {
    switch (prefix) {
      case 'Text':
        return '文本';
      case 'Image':
        return '图像';
      case 'Image (*Output per image)':
        return '图像（*按张计费）';
      case 'Audio':
        return '音频';
      case 'Audio in / Text out':
        return '音频输入 / 文本输出';
      case 'Text, image and video':
        return '文本、图像与视频';
      default:
        return prefix;
    }
  }

  function formatThroughDate(monthName, day, year) {
    const m = MONTH_MAP[monthName];
    return m ? `（截至 ${year}年${m}月${day}日）` : `（截至 ${monthName} ${day}, ${year}）`;
  }

  const REGEX_RULES = [
    // 模型卡片日期与别名
    [/^Release date:\s*(.+)$/, (_, d) => `发布日期：${d}`],
    [/^Points to\s+(.+)$/, (_, target) => `指向 ${target}`],

    // 模型卡片定价
    [
      /^(Text, image and video|Audio in \/ Text out|Image \(\*Output per image\)|Text|Image|Audio)\s*•\s*Input:\s*(\$[\d.]+)\s*\/\s*Output:\s*(\$[\d.]+)$/,
      (_, mod, inp, out) => `${translateModalityPrefix(mod)} • 输入：${inp} / 输出：${out}`,
    ],
    [
      /^(<=|> ?)\s*(\d+K tokens)\s*•\s*Input:\s*(\$[\d.]+)\s*\/\s*Output:\s*(\$[\d.]+)$/,
      (_, op, cap, inp, out) => `${op}${cap} • 输入：${inp} / 输出：${out}`,
    ],
    [
      /^Input:\s*(\$[\d.]+)\s*\/\s*Output:\s*(\$[\d.]+)\s+through\s+([A-Z][a-z]+)\s+(\d+),\s*(\d{4})$/,
      (_, inp, out, mon, day, year) => `输入：${inp} / 输出：${out}${formatThroughDate(mon, day, year)}`,
    ],
    [
      /^Input:\s*(\$[\d.]+)\s*\/\s*Output:\s*(\$[\d.]+)$/,
      (_, inp, out) => `输入：${inp} / 输出：${out}`,
    ],
    [/^Input:\s*(\$[\d.]+)$/, (_, inp) => `输入：${inp}`],

    // 图像输出定价 Tooltip
    [
      /^Image output is priced at (\$[\d,]+) per 1,000,000 tokens\.\s*(.*)$/,
      (_, price, rest) => {
        if (!rest) return `图像输出定价为每百万 Token ${price}。`;
        const translatedRest = rest
          .replace(/Output images up to ([\d]+x[\d]+px) consume (\d+) tokens and are equivalent to (\$[\d.]+) per image\./g,
            '分辨率最高 $1 的输出图像消耗 $2 个 Token，约合每张 $3。')
          .replace(/Output images at ([\d.]+K \([\d]+x[\d]+px\)) consume (\d+) tokens and are equivalent to (\$[\d.]+) per image\./g,
            '$1 输出图像消耗 $2 个 Token，约合每张 $3。');
        return `图像输出定价为每百万 Token ${price}。\n${translatedRest}`;
      },
    ],

    // Output length 描述
    [
      /^Up to ([\d,]+)\. Responses beyond ([\d,]+) tokens continue automatically in multiple parts, so they take longer\.$/,
      (_, max, part) => `最高支持 ${max} 个 Token。超过 ${part} 个 Token 的回复将自动分段续写，耗时可能更长。`,
    ],

    // 对话轮次标识 Model •13:36
    [/^Model\s*•\s*(.+)$/, (_, time) => `模型 • ${time}`],
    [/^User\s*•\s*(.+)$/, (_, time) => `用户 • ${time}`],

    // 计数 / 分页 / 工具数量 / 密钥
    [/^(\d+) results? available$/, (_, n) => `有 ${n} 个可用结果`],
    [/^Open tools menu,\s*(\d+) tools? enabled$/, (_, n) => `打开工具菜单（已启用 ${n} 项工具）`],
    [/^Change linked key:\s*(.+)$/, (_, k) => `更换关联密钥：${k}`],
    [/^(\d+)[–-](\d+) of (\d+)$/, (_, a, b, c) => `第 ${a}–${b} 条，共 ${c} 条`],
    [/^\+(\d+) more$/, (_, n) => `另有 ${n} 项`],
    [/^Page (\d+)$/, (_, n) => `第 ${n} 页`],

    // 相对时间
    [/^Just now$/i, () => '刚刚'],
    [/^[Aa] minute ago$/, () => '1 分钟前'],
    [/^[Aa]n hour ago$/, () => '1 小时前'],
    [/^[Aa] day ago$/, () => '1 天前'],
    [/^[Aa] week ago$/, () => '1 周前'],
    [/^[Aa] month ago$/, () => '1 个月前'],
    [/^[Aa] year ago$/, () => '1 年前'],
    [
      /^(\d+)\s+(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\s+ago$/i,
      (_, n, u) => `${n} ${REL_UNIT_MAP[u.toLowerCase()] || u}前`,
    ],

    // 动态模型标题与公告
    [/^Build with (.+)$/, (_, model) => `使用 ${model} 构建`],
    [/^Generate images with (.+)$/, (_, model) => `使用 ${model} 生成图像`],
    [/^Generate videos with (.+)$/, (_, model) => `使用 ${model} 生成视频`],
    [/^Talk with (.+)$/, (_, model) => `与 ${model} 实时对话`],
    [/^Route, score, and verify with (.+)$/, (_, model) => `使用 ${model} 进行路由、评分与验证`],
    [/^Try (.+) today$/, (_, model) => `立即体验 ${model}`],
    [/^Try (.+)$/, (_, model) => `体验 ${model}`],
    [/^Create (\d+) second videos with (.+)$/, (_, s, model) => `使用 ${model} 创建 ${s} 秒视频`],
    [/^Introducing (.+)$/, (_, model) => `全新发布：${model}`],
    [/^(.+) is now available$/, (_, model) => `${model} 现已上线`],
    [/^(.+) is here$/, (_, model) => `${model} 现已推出`],

    // 发布应用链接 aria-label
    [
      /^Open published app (.+) \(opens in a new tab\)$/,
      (_, app) => `打开已发布的应用「${app}」（在新标签页中打开）`,
    ],

    // 移除工具按钮 aria-label（递归翻译工具名）
    [
      /^Remove (.+)$/,
      (_, tool) => `移除 ${EXACT_MAP[tool] || tool}`,
    ],

    // 命令面板指令 aria-label
    [
      /^(\/[a-z-]+)\.\s+(.+?)\.\s+Opens sub-menu$/,
      (_, cmd, desc) => `${cmd}：${EXACT_MAP[desc] || desc}（打开子菜单）`,
    ],
  ];

  // =========================================================================
  // 3. 保护与跳过规则（严禁破坏图标字体、用户/模型正文、代码与编辑器）
  // =========================================================================
  const SKIP_TAGS = new Set([
    'SCRIPT',
    'STYLE',
    'NOSCRIPT',
    'SVG',
    'MAT-ICON',
    'CANVAS',
    'IFRAME',
    'CODE',
    'PRE',
    'KBD',
    'TEXTAREA',
    'INPUT',
    'SELECT',
    'OPTION',
  ]);

  const ICON_SELECTOR = [
    'mat-icon',
    'svg',
    '.material-symbols-outlined',
    '.material-symbols-rounded',
    '.material-symbols-sharp',
    '.material-icons',
    '.material-icons-outlined',
    '.material-icons-round',
    '.google-symbols',
    '.ms-button-icon-symbol',
  ].join(',');

  // 严禁修改其中文本节点的内容容器（含 Streaming 高频区域）
  const CONTENT_SKIP_SELECTOR = [
    'ms-cmark-node',
    'ms-text-chunk',
    '.markdown-wrapper',
    '.v4-prose-markdown',
    'ms-agent-activity-steps .steps-list',
    'ms-agent-activity-steps .tool-primary',
    'ms-agent-activity-steps .step-detail-container',
    'ms-grounding-sources',
    'ms-inline-source-row',
    'ms-items-scrollbar button',
    '[contenteditable="true"]',
    '[contenteditable=""]',
    '.monaco-editor',
    '.cm-editor',
    '.CodeMirror',
    '#immersive-translate-popup',
    '.immersive-translate-target-wrapper',
  ].join(',');

  // MutationObserver 高频流式快速拦截选择器
  const STREAM_FAST_SKIP_SELECTOR = [
    'ms-cmark-node',
    'ms-text-chunk',
    'pre',
    'code',
    '.monaco-editor',
    '.cm-editor',
    'ms-agent-activity-steps .steps-list',
    '#immersive-translate-popup',
  ].join(',');

  const FONT_FAMILY_CACHE = new Map();
  const ICON_FONT_RE = /Material|Symbols|Icons/i;
  const LIGATURE_RE = /^[a-z0-9_]+$/;
  const HAS_ALPHA_RE = /[A-Za-z]/;
  const PURE_SYM_RE = /^[\d\s.,:%/+\-()·•$¥€£!?~#@&*=<>{}[\]|\\'"`]+$/;

  function isIconElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.tagName === 'MAT-ICON' || el.tagName === 'SVG') return true;
    if (el.matches(ICON_SELECTOR) || el.closest(ICON_SELECTOR)) return true;

    // 针对 aria-hidden 图标 span 的连字名兜底检测
    if (el.getAttribute('aria-hidden') === 'true') {
      const txt = el.textContent ? el.textContent.trim() : '';
      if (txt && LIGATURE_RE.test(txt)) return true;
    }

    // 缓存 className 对应的字体族判断，避免频繁 getComputedStyle 触发布局抖动
    const cls = typeof el.className === 'string' ? el.className : '';
    const cacheKey = `${el.tagName}|${cls}`;
    let isIconFont = FONT_FAMILY_CACHE.get(cacheKey);
    if (isIconFont === undefined) {
      if (cls && !ICON_FONT_RE.test(cls)) {
        try {
          const ff = getComputedStyle(el).fontFamily || '';
          isIconFont = ICON_FONT_RE.test(ff);
        } catch {
          isIconFont = false;
        }
      } else {
        isIconFont = ICON_FONT_RE.test(cls);
      }
      if (FONT_FAMILY_CACHE.size < 400) {
        FONT_FAMILY_CACHE.set(cacheKey, isIconFont);
      }
    }
    return isIconFont;
  }

  function shouldSkipTextParent(el, rawText) {
    if (!el || el.nodeType !== 1) return true;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.closest('script,style,noscript,svg,mat-icon,code,pre,kbd,textarea,input,select,option')) {
      return true;
    }
    if (isIconElement(el)) return true;
    if (el.closest(CONTENT_SKIP_SELECTOR)) return true;

    // 对话标题与历史记录名称：仅允许已知静态占位词
    if (el.closest('ms-header h1.mode-title, td.cdk-column-name, td.mat-column-name')) {
      if (!STATIC_HEADINGS.has(rawText.trim())) return true;
    }

    // 双重保险：aria-hidden="true" 元素里的纯小写蛇形词视为图标连字
    if (el.getAttribute('aria-hidden') === 'true' && LIGATURE_RE.test(rawText.trim())) {
      return true;
    }
    return false;
  }

  function shouldSkipAttrElement(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.closest('#immersive-translate-popup, .immersive-translate-target-wrapper')) return true;
    if (el.closest('.monaco-editor, .cm-editor, .CodeMirror')) return true;
    if (el.closest('ms-cmark-node, ms-text-chunk, pre, code')) return true;
    if (el.closest('ms-items-scrollbar button')) return true;
    if (el.tagName === 'TD' && (el.classList.contains('cdk-column-name') || el.classList.contains('mat-column-name'))) {
      return true;
    }
    return false;
  }

  // =========================================================================
  // 4. 翻译引擎与无损切换状态管理（WeakMap 零内存泄漏）
  // =========================================================================
  const textRecordMap = new WeakMap(); // Text -> { en, zh }
  const attrRecordMap = new WeakMap(); // Element -> Map<attr, { en, zh }>

  let enabled = getSavedEnabled();
  let observer = null;
  let rafId = 0;
  const pendingRoots = new Set();
  let fullRescanPending = false;
  let menuIds = [];

  function getSavedEnabled() {
    try {
      if (typeof GM_getValue === 'function') {
        const v = GM_getValue(STORAGE_KEY_ENABLED, true);
        return v !== false;
      }
    } catch {
      // ignore
    }
    return true;
  }

  function saveEnabled(val) {
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(STORAGE_KEY_ENABLED, Boolean(val));
      }
    } catch {
      // ignore
    }
  }

  function translateString(raw) {
    if (!raw || !HAS_ALPHA_RE.test(raw)) return null;
    const trimmed = raw.trim();
    if (!trimmed || PURE_SYM_RE.test(trimmed)) return null;

    // 1) 直接精确匹配
    if (Object.prototype.hasOwnProperty.call(EXACT_MAP, trimmed)) {
      return EXACT_MAP[trimmed];
    }

    // 2) 空白归一化精确匹配（如换行缩进差异）
    if (/\s{2,}|\r/.test(trimmed)) {
      const normalized = trimmed.replace(/\r\n/g, '\n').replace(/[ \t]{2,}/g, ' ');
      if (Object.prototype.hasOwnProperty.call(EXACT_MAP, normalized)) {
        return EXACT_MAP[normalized];
      }
    }

    // 3) 动态正则规则匹配
    for (let i = 0; i < REGEX_RULES.length; i++) {
      const [re, replacer] = REGEX_RULES[i];
      const match = trimmed.match(re);
      if (match) {
        return replacer(...match);
      }
    }

    return null;
  }

  // Build 页拆分动画标题 (h2.hero-text > span.hero-word) 作用域词典
  const HERO_WORD_MAP = Object.assign(Object.create(null), {
    Build: '构建',
    your: '您的',
    ideas: '创意，',
    with: '借助',
  });

  function applyTextNode(node) {
    const val = node.nodeValue;
    if (!val) return;
    const parent = node.parentElement;
    if (!parent || shouldSkipTextParent(parent, val)) return;

    const trimmed = val.trim();
    if (!trimmed) return;

    const rec = textRecordMap.get(node);
    if (rec && val === rec.zh) return; // 已经是当前汉化结果

    let zhTrimmed = null;
    if (
      parent.classList.contains('hero-word') &&
      parent.parentElement &&
      parent.parentElement.classList.contains('hero-text') &&
      Object.prototype.hasOwnProperty.call(HERO_WORD_MAP, trimmed)
    ) {
      zhTrimmed = HERO_WORD_MAP[trimmed];
    } else {
      zhTrimmed = translateString(val);
    }
    if (zhTrimmed === null || zhTrimmed === trimmed) return;

    const lead = val.slice(0, val.indexOf(trimmed));
    const tail = val.slice(val.indexOf(trimmed) + trimmed.length);
    const nextVal = lead + zhTrimmed + tail;
    if (nextVal !== val) {
      textRecordMap.set(node, { en: val, zh: nextVal });
      node.nodeValue = nextVal;
    }
  }

  function restoreTextNode(node) {
    const rec = textRecordMap.get(node);
    if (rec && node.nodeValue === rec.zh) {
      node.nodeValue = rec.en;
    }
  }

  function applyAttrs(el) {
    if (shouldSkipAttrElement(el)) return;
    for (let i = 0; i < TRANSLATABLE_ATTRS.length; i++) {
      const attr = TRANSLATABLE_ATTRS[i];
      if (!el.hasAttribute(attr)) continue;
      const val = el.getAttribute(attr);
      if (!val || !HAS_ALPHA_RE.test(val)) continue;

      let map = attrRecordMap.get(el);
      if (map) {
        const rec = map.get(attr);
        if (rec && val === rec.zh) continue;
      }

      const zh = translateString(val);
      if (zh === null || zh === val.trim()) continue;

      if (!map) {
        map = new Map();
        attrRecordMap.set(el, map);
      }
      map.set(attr, { en: val, zh });
      el.setAttribute(attr, zh);
    }
  }

  function restoreAttrs(el) {
    const map = attrRecordMap.get(el);
    if (!map) return;
    for (const [attr, rec] of map.entries()) {
      if (el.getAttribute(attr) === rec.zh) {
        el.setAttribute(attr, rec.en);
      }
    }
  }

  function translateTitle() {
    if (!enabled) return;
    const t = document.title;
    if (Object.prototype.hasOwnProperty.call(TITLE_MAP, t)) {
      document.title = TITLE_MAP[t];
    }
  }

  function restoreTitle() {
    const cur = document.title;
    for (const [en, zh] of Object.entries(TITLE_MAP)) {
      if (cur === zh) {
        document.title = en;
        return;
      }
    }
  }

  function walkAndTranslate(root) {
    if (!root || !enabled) return;

    if (root.nodeType === 3) {
      applyTextNode(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;

    if (root.nodeType === 1) {
      if (root.closest && root.closest(STREAM_FAST_SKIP_SELECTOR)) return;
      applyAttrs(root);
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode(n) {
          if (n.nodeType === 1) {
            if (n.id === TOAST_ID) return NodeFilter.FILTER_REJECT;
            if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.tagName === 'NOSCRIPT' || n.tagName === 'SVG') {
              return NodeFilter.FILTER_REJECT;
            }
            if (n.id === 'immersive-translate-popup') return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) {
        applyTextNode(node);
      } else {
        applyAttrs(node);
      }
    }
  }

  function walkAndRestore(root) {
    if (!root) return;
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT
    );
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) {
        restoreTextNode(node);
      } else {
        restoreAttrs(node);
      }
    }
  }

  // =========================================================================
  // 5. MutationObserver + rAF 批处理（零卡顿）
  // =========================================================================
  function scheduleFlush() {
    if (rafId || !enabled) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (!enabled) {
        pendingRoots.clear();
        fullRescanPending = false;
        return;
      }
      if (fullRescanPending) {
        fullRescanPending = false;
        pendingRoots.clear();
        walkAndTranslate(document.body);
        translateTitle();
        return;
      }
      const roots = Array.from(pendingRoots);
      pendingRoots.clear();
      for (let i = 0; i < roots.length; i++) {
        const r = roots[i];
        if (!r || !r.isConnected) continue;
        walkAndTranslate(r);
      }
      translateTitle();
    });
  }

  function isFastSkippedTarget(target) {
    if (!target) return true;
    const el = target.nodeType === 1 ? target : target.parentElement;
    if (!el || el.id === TOAST_ID) return true;
    if (el.closest && el.closest(STREAM_FAST_SKIP_SELECTOR)) return true;
    return false;
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver((mutations) => {
      if (!enabled) return;
      let dirty = false;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'childList') {
          if (isFastSkippedTarget(m.target)) continue;
          const added = m.addedNodes;
          for (let j = 0; j < added.length; j++) {
            const n = added[j];
            if (n.nodeType === 1 && n.id === TOAST_ID) continue;
            if (isFastSkippedTarget(n)) continue;
            pendingRoots.add(n);
            dirty = true;
          }
        } else if (m.type === 'characterData') {
          if (isFastSkippedTarget(m.target)) continue;
          pendingRoots.add(m.target);
          dirty = true;
        } else if (m.type === 'attributes') {
          if (m.target.nodeType === 1 && !shouldSkipAttrElement(m.target)) {
            applyAttrs(m.target);
          }
        }
      }
      if (dirty) scheduleFlush();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATABLE_ATTRS,
    });

    // 监听 <title> 变动
    const titleEl = document.querySelector('title');
    if (titleEl) {
      const titleObserver = new MutationObserver(() => {
        if (enabled) translateTitle();
      });
      titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
  }

  function hookHistory() {
    const triggerRescan = () => {
      if (!enabled) return;
      fullRescanPending = true;
      scheduleFlush();
      setTimeout(() => {
        if (enabled) {
          walkAndTranslate(document.body);
          translateTitle();
        }
      }, 300);
    };

    const origPush = history.pushState;
    if (typeof origPush === 'function') {
      history.pushState = function () {
        const res = origPush.apply(this, arguments);
        triggerRescan();
        return res;
      };
    }

    const origReplace = history.replaceState;
    if (typeof origReplace === 'function') {
      history.replaceState = function () {
        const res = origReplace.apply(this, arguments);
        triggerRescan();
        return res;
      };
    }

    window.addEventListener('popstate', triggerRescan, { passive: true });
  }

  // =========================================================================
  // 6. Trusted Types 安全 Toast 提示（严禁 innerHTML）
  // =========================================================================
  let toastTimer = 0;

  function showToast(message) {
    if (!document.body) return;
    let el = document.getElementById(TOAST_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = TOAST_ID;
      Object.assign(el.style, {
        position: 'fixed',
        right: '20px',
        bottom: '20px',
        zIndex: '2147483647',
        padding: '10px 16px',
        borderRadius: '10px',
        background: 'rgba(28, 30, 34, 0.94)',
        color: '#f1f3f4',
        fontSize: '13px',
        lineHeight: '1.4',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
        pointerEvents: 'none',
        opacity: '0',
        transform: 'translateY(8px)',
        transition: 'opacity 0.18s ease, transform 0.18s ease',
      });
      document.body.appendChild(el);
    }
    el.textContent = message;
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
    }, 2400);
  }

  // =========================================================================
  // 7. 未汉化词条采集器
  // =========================================================================
  function collectUntranslated() {
    const texts = new Set();
    const attrs = new Set();

    const isNoise = (s) => {
      if (!s || !HAS_ALPHA_RE.test(s)) return true;
      if (PURE_SYM_RE.test(s)) return true;
      if (/^https?:\/\//i.test(s)) return true;
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return true; // 邮箱
      if (/^(gemini|gemma|lyria|genie|gen-lang-client)[-\w.]*$/i.test(s)) return true; // 模型/项目 ID
      if (/^(\.\.\.|•+)[a-zA-Z0-9]+$/.test(s)) return true; // 脱敏密钥后缀
      if (/^\d+(\.\d+)?(s|ms|m|k|K|M|px|fps|p|kHz)$/i.test(s)) return true; // 单位值
      if (textLooksLikeKnownBrandOnly(s)) return true;
      return false;
    };

    const textLooksLikeKnownBrandOnly = (s) =>
      /^(Google AI Studio|Google|Google Search|Gemini(\s+[\w.-]+){0,4}|Nano Banana(\s+[\w.-]+){0,3}|Gemma|Lyria|Genie|Python|JavaScript|TypeScript|React|Node\.js|Angular|Kotlin|Three\.js|MCP|RPM|TPM|RPD|UTC[-+]\d+|API|SDK|JSON|SQL|CSV|PDF|Ctrl|Enter|Shift|Alt|Esc)$/i.test(
        s
      );

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) {
        const p = node.parentElement;
        if (!p || p.id === TOAST_ID) continue;
        const val = node.nodeValue ? node.nodeValue.trim() : '';
        if (!val || shouldSkipTextParent(p, val) || isNoise(val)) continue;
        const rec = textRecordMap.get(node);
        if (rec && node.nodeValue === rec.zh) continue;
        // 仅采集当前可见节点
        const rect = p.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        texts.add(val);
      } else {
        if (node.id === TOAST_ID || shouldSkipAttrElement(node)) continue;
        for (let i = 0; i < TRANSLATABLE_ATTRS.length; i++) {
          const a = TRANSLATABLE_ATTRS[i];
          const v = node.getAttribute(a);
          if (!v) continue;
          const vt = v.trim();
          if (!vt || isNoise(vt)) continue;
          if (/^Google 账号：/.test(vt) || /[\u4e00-\u9fa5].*[^\s@]+@[^\s@]+\.[^\s@]+/.test(vt)) continue;
          if (/[\u4e00-\u9fa5]/.test(vt) && !/[a-zA-Z]{3,}/.test(vt.replace(/API|SDK|JSON|Google|Gemini|Ctrl|Enter|Shift|Alt|Markdown|Token|Omni|Android|Kotlin|SVG|Three\.js|WebXR|SQL|Firebase|Lyria|Nano|Banana|MCP|PDF|Word|Excel|YouTube|Drive/gi, ''))) {
            continue;
          }
          const map = attrRecordMap.get(node);
          if (map && map.get(a)?.zh === v) continue;
          attrs.add(`${a}::${vt}`);
        }
      }
    }

    const payload = JSON.stringify(
      { url: location.href, title: document.title, texts: Array.from(texts), attrs: Array.from(attrs) },
      null,
      2
    );

    console.log('[AI Studio 汉化] 未汉化词条采集结果：', JSON.parse(payload));

    const total = texts.size + attrs.size;
    let copied = false;
    try {
      if (typeof GM_setClipboard === 'function') {
        GM_setClipboard(payload, 'text');
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).catch(() => {});
      copied = true;
    }

    showToast(`已采集 ${total} 条未汉化词条${copied ? '（已复制到剪贴板并输出到控制台）' : '（已输出到控制台）'}`);
    return { texts: Array.from(texts), attrs: Array.from(attrs) };
  }

  // =========================================================================
  // 8. 开关切换、快捷键 (Alt+Shift+L) 与油猴菜单
  // =========================================================================
  function setEnabled(next, notify = true) {
    enabled = Boolean(next);
    saveEnabled(enabled);
    if (enabled) {
      walkAndTranslate(document.body);
      translateTitle();
      if (notify) showToast('已开启 Google AI Studio 简体中文汉化');
    } else {
      walkAndRestore(document.body);
      restoreTitle();
      if (notify) showToast('已恢复英文原界面');
    }
    registerMenus();
  }

  function toggleEnabled() {
    setEnabled(!enabled, true);
  }

  function rescanNow() {
    if (!enabled) {
      setEnabled(true, false);
    } else {
      walkAndTranslate(document.body);
      translateTitle();
    }
    showToast('已重新扫描并汉化当前页面');
  }

  function registerMenus() {
    if (typeof GM_unregisterMenuCommand === 'function') {
      for (let i = 0; i < menuIds.length; i++) {
        try {
          GM_unregisterMenuCommand(menuIds[i]);
        } catch {
          // ignore
        }
      }
    }
    menuIds = [];
    if (typeof GM_registerMenuCommand !== 'function') return;

    const statusLabel = enabled
      ? '🌐 汉化状态：已开启（点击关闭）'
      : '🌐 汉化状态：已关闭（点击开启）';

    menuIds.push(GM_registerMenuCommand(statusLabel, toggleEnabled));
    menuIds.push(GM_registerMenuCommand('🔄 重新扫描并汉化当前页面', rescanNow));
    menuIds.push(GM_registerMenuCommand('📋 采集当前页未汉化词条（复制到剪贴板）', collectUntranslated));
  }

  function bindHotkeys() {
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyL') {
          e.preventDefault();
          toggleEnabled();
        }
      },
      true
    );
  }

  // =========================================================================
  // 9. 初始化入口
  // =========================================================================
  function init() {
    registerMenus();
    bindHotkeys();
    hookHistory();
    startObserver();
    if (enabled) {
      walkAndTranslate(document.body);
      translateTitle();
      // Angular 延迟挂载节点二次补扫
      setTimeout(() => {
        if (enabled) {
          walkAndTranslate(document.body);
          translateTitle();
        }
      }, 800);
    }
  }

  if (document.body) {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  }
})();
