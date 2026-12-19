// ==UserScript==
// @name         Google AI Studio 简体中文汉化
// @namespace    https://aistudio.google.com/
// @version      1.0.0
// @description  为 Google AI Studio 提供全面、低开销、兼容 Angular SPA 与 Trusted Types 的简体中文界面汉化，支持词库热更新（不升脚本版本）、一键切换原语言及未翻译词条采集。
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
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @connect      cdn.jsdelivr.net
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  const STORAGE_KEY_ENABLED = 'aistudio_zh_cn_enabled';
  const STORAGE_KEY_DICT_CACHE = 'aistudio_zh_cn_dict_cache_v1';
  const DICT_CHECK_INTERVAL_MS = 10 * 60 * 1000; // 10 分钟静默检查一次
  const DICT_URLS = [
    {
      label: 'GitHub Raw',
      url: 'https://raw.githubusercontent.com/Timk-ztls/aistudio-zh-cn/main/dict/zh-CN.json',
    },
    {
      label: 'jsDelivr',
      url: 'https://cdn.jsdelivr.net/gh/Timk-ztls/aistudio-zh-cn@main/dict/zh-CN.json',
    },
  ];

  const TOAST_ID = 'aistudio-zh-cn-toast';
  const TRANSLATABLE_ATTRS = ['placeholder', 'aria-label', 'title', 'mattooltip'];

  // =========================================================================
  // 1. 内置精简兜底词典（首次启动在在线词库拉取完成前提供核心界面汉化）
  //    完整词库托管于 dict/zh-CN.json，词条更新无需递增脚本 @version
  // =========================================================================
  const CORE_FALLBACK_DICT = {
    updatedAt: 'builtin-core',
    exact: {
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
      'User settings': '用户设置',
      'Get API key': '获取 API 密钥',
      'Share prompt': '分享提示',
      'Compare mode': '对比模式',
      'New chat': '新建对话',
      'Run': '运行',
      'Stop': '停止',
      'Run settings': '运行设置',
      'Get code': '获取代码',
      'Reset default settings': '重置为默认设置',
      'Close run settings panel': '关闭运行设置面板',
      'System instructions': '系统指令',
      'Thinking level': '思考深度',
      'Thinking Level': '思考深度',
      'Structured outputs': '结构化输出',
      'Code execution': '代码执行',
      'Function calling': '函数调用',
      'Grounding with Google Search': 'Google 搜索联网',
      'URL context': '网页链接上下文',
      'Media resolution': '媒体分辨率',
      'Safety settings': '安全设置',
      'Add stop sequence': '添加停止序列',
      'Output length': '输出长度',
      'Model selection': '选择模型',
      'Enter a prompt': '输入提示词',
      'Start typing a prompt to see what our models can do': '输入提示词，探索模型的强大能力',
      'Drop files here': '将文件拖放到此处',
      'Thought': '思考过程',
      'Edit': '编辑',
      'Save': '保存',
      'Saved': '已保存',
      'Delete': '删除',
      'Learn more': '了解详情',
      'OK, got it': '知道了',
      'Created by you': '由您创建',
    },
    titles: {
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
    },
    staticHeadings: ['Playground', 'History', 'Build', 'Untitled prompt', 'Created by you'],
    heroWords: {
      Build: '构建',
      your: '您的',
      ideas: '创意，',
      with: '借助',
    },
  };

  // 运行时可变词库状态（由缓存或在线 dict/zh-CN.json 热替换）
  let EXACT_MAP = Object.assign(Object.create(null), CORE_FALLBACK_DICT.exact);
  let TITLE_MAP = Object.assign(Object.create(null), CORE_FALLBACK_DICT.titles);
  let STATIC_HEADINGS = new Set(CORE_FALLBACK_DICT.staticHeadings);
  let HERO_WORD_MAP = Object.assign(Object.create(null), CORE_FALLBACK_DICT.heroWords);
  let DICT_REGEX_RULES = [];
  let dictStats = {
    exactCount: Object.keys(EXACT_MAP).length,
    dictRegexCount: 0,
    updatedAt: CORE_FALLBACK_DICT.updatedAt,
    source: 'builtin',
  };

  // 时间单位与月份映射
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

  // =========================================================================
  // 2. 复杂逻辑正则规则（依赖函数/实时词典查询，保留在脚本本体）
  // =========================================================================
  const CODE_REGEX_RULES = [
    // 模型卡片多模态 / 分档 / 限时定价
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

    // 图像输出定价 Tooltip
    [
      /^Image output is priced at (\$[\d,]+) per 1,000,000 tokens\.\s*(.*)$/,
      (_, price, rest) => {
        if (!rest) return `图像输出定价为每百万 Token ${price}。`;
        const translatedRest = rest
          .replace(
            /Output images up to ([\d]+x[\d]+px) consume (\d+) tokens and are equivalent to (\$[\d.]+) per image\./g,
            '分辨率最高 $1 的输出图像消耗 $2 个 Token，约合每张 $3。'
          )
          .replace(
            /Output images at ([\d.]+K \([\d]+x[\d]+px\)) consume (\d+) tokens and are equivalent to (\$[\d.]+) per image\./g,
            '$1 输出图像消耗 $2 个 Token，约合每张 $3。'
          );
        return `图像输出定价为每百万 Token ${price}。\n${translatedRest}`;
      },
    ],

    // 相对时间（带复数单位映射）
    [
      /^(\d+)\s+(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\s+ago$/i,
      (_, n, u) => `${n} ${REL_UNIT_MAP[u.toLowerCase()] || u}前`,
    ],

    // 移除工具按钮 aria-label（实时查最新 EXACT_MAP）
    [
      /^Remove (.+)$/,
      (_, tool) => `移除 ${EXACT_MAP[tool] || tool}`,
    ],

    // 命令面板指令 aria-label（实时查最新 EXACT_MAP）
    [
      /^(\/[a-z-]+)\.\s+(.+?)\.\s+Opens sub-menu$/,
      (_, cmd, desc) => `${cmd}：${EXACT_MAP[desc] || desc}（打开子菜单）`,
    ],
  ];

  // =========================================================================
  // 3. 在线词库缓存与热更新（ETag + Raw/jsDelivr 双源 + 无损热替换）
  // =========================================================================
  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function applyDictPayload(data, source) {
    if (!isPlainObject(data) || !isPlainObject(data.exact)) return false;

    const nextExact = Object.assign(Object.create(null), CORE_FALLBACK_DICT.exact, data.exact);
    const nextTitles = Object.assign(
      Object.create(null),
      CORE_FALLBACK_DICT.titles,
      isPlainObject(data.titles) ? data.titles : null
    );
    const nextStaticHeadings = new Set(
      Array.isArray(data.staticHeadings)
        ? data.staticHeadings.filter((s) => typeof s === 'string')
        : CORE_FALLBACK_DICT.staticHeadings
    );
    const nextHeroWords = Object.assign(
      Object.create(null),
      CORE_FALLBACK_DICT.heroWords,
      isPlainObject(data.heroWords) ? data.heroWords : null
    );

    const nextRegexRules = [];
    if (Array.isArray(data.regexRules)) {
      for (let i = 0; i < data.regexRules.length; i++) {
        const entry = data.regexRules[i];
        if (!Array.isArray(entry) || typeof entry[0] !== 'string' || typeof entry[1] !== 'string') {
          continue;
        }
        try {
          const flags = typeof entry[2] === 'string' ? entry[2] : '';
          nextRegexRules.push([new RegExp(entry[0], flags), entry[1]]);
        } catch {
          // 跳过异常正则，避免影响整体词库
        }
      }
    }

    EXACT_MAP = nextExact;
    TITLE_MAP = nextTitles;
    STATIC_HEADINGS = nextStaticHeadings;
    HERO_WORD_MAP = nextHeroWords;
    DICT_REGEX_RULES = nextRegexRules;
    dictStats = {
      exactCount: Object.keys(data.exact).length,
      dictRegexCount: nextRegexRules.length,
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
      source: source || 'remote',
    };
    return true;
  }

  function getCachedDict() {
    try {
      if (typeof GM_getValue !== 'function') return null;
      const raw = GM_getValue(STORAGE_KEY_DICT_CACHE, null);
      if (!raw) return null;
      return typeof raw === 'string' ? JSON.parse(raw) : isPlainObject(raw) ? raw : null;
    } catch {
      return null;
    }
  }

  function saveCachedDict(cacheObj) {
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(STORAGE_KEY_DICT_CACHE, cacheObj);
      }
    } catch {
      // ignore
    }
  }

  function loadCachedDict() {
    const cached = getCachedDict();
    if (!cached || typeof cached.rawText !== 'string') return false;
    try {
      const data = JSON.parse(cached.rawText);
      return applyDictPayload(data, 'cache');
    } catch {
      return false;
    }
  }

  function extractHeader(rawHeaders, name) {
    if (!rawHeaders || typeof rawHeaders !== 'string') return '';
    const target = name.toLowerCase();
    const lines = rawHeaders.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const idx = lines[i].indexOf(':');
      if (idx === -1) continue;
      if (lines[i].slice(0, idx).trim().toLowerCase() === target) {
        return lines[i].slice(idx + 1).trim();
      }
    }
    return '';
  }

  function requestUrl(url, headers) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest !== 'function') {
        reject(new Error('GM_xmlhttpRequest unavailable'));
        return;
      }
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        headers: headers || {},
        timeout: 12000,
        onload(resp) {
          resolve({
            status: resp.status,
            responseText: resp.responseText || '',
            responseHeaders: resp.responseHeaders || '',
          });
        },
        onerror(err) {
          reject(err || new Error('Network error'));
        },
        ontimeout() {
          reject(new Error('Request timeout'));
        },
      });
    });
  }

  let dictUpdating = false;

  async function checkRemoteDict(force = false) {
    if (dictUpdating || typeof GM_xmlhttpRequest !== 'function') return false;

    const cached = getCachedDict();
    if (
      !force &&
      cached &&
      typeof cached.fetchedAt === 'number' &&
      Date.now() - cached.fetchedAt < DICT_CHECK_INTERVAL_MS
    ) {
      return false;
    }

    dictUpdating = true;
    try {
      for (let i = 0; i < DICT_URLS.length; i++) {
        const source = DICT_URLS[i];
        const reqUrl = force ? `${source.url}?t=${Date.now()}` : source.url;
        const headers = {};
        if (force) {
          headers['Cache-Control'] = 'no-cache';
        } else if (i === 0 && cached && cached.etag && cached.url === source.url) {
          headers['If-None-Match'] = cached.etag;
        }

        let resp;
        try {
          resp = await requestUrl(reqUrl, headers);
        } catch {
          continue;
        }

        if (resp.status === 304 && cached) {
          saveCachedDict(Object.assign({}, cached, { fetchedAt: Date.now() }));
          if (force) {
            showToast(`在线词库已是最新（共 ${dictStats.exactCount} 条词条）`);
          }
          return true;
        }

        if (resp.status !== 200 || !resp.responseText) continue;

        let data;
        try {
          data = JSON.parse(resp.responseText);
        } catch {
          continue;
        }
        if (!isPlainObject(data) || !isPlainObject(data.exact)) continue;

        const etag = extractHeader(resp.responseHeaders, 'etag');
        const changed = !cached || cached.rawText !== resp.responseText;

        saveCachedDict({
          url: source.url,
          rawText: resp.responseText,
          etag: etag || (cached && cached.url === source.url ? cached.etag : ''),
          fetchedAt: Date.now(),
        });

        if (changed) {
          if (enabled && document.body) {
            walkAndRestore(document.body);
            restoreTitle();
            applyDictPayload(data, source.label);
            walkAndTranslate(document.body);
            translateTitle();
          } else {
            applyDictPayload(data, source.label);
          }
          registerMenus();
          if (force) {
            showToast(`词库已更新：共 ${dictStats.exactCount} 条词条`);
          }
        } else if (force) {
          showToast(`在线词库已是最新（共 ${dictStats.exactCount} 条词条）`);
        }
        return true;
      }

      if (force) {
        showToast('在线词库拉取失败，继续使用本地缓存');
      }
      return false;
    } finally {
      dictUpdating = false;
    }
  }

  // =========================================================================
  // 4. 保护与跳过规则（严禁破坏图标字体、用户/模型正文、代码与编辑器）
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
  // 5. 翻译引擎与无损切换状态管理（WeakMap 零内存泄漏）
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

    // 3) 内置复杂正则规则
    for (let i = 0; i < CODE_REGEX_RULES.length; i++) {
      const [re, replacer] = CODE_REGEX_RULES[i];
      const match = trimmed.match(re);
      if (match) {
        return replacer(...match);
      }
    }

    // 4) 在线词库声明式正则规则
    for (let i = 0; i < DICT_REGEX_RULES.length; i++) {
      const [re, rep] = DICT_REGEX_RULES[i];
      if (re.test(trimmed)) {
        return trimmed.replace(re, rep);
      }
    }

    return null;
  }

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
  // 6. MutationObserver + rAF 批处理（零卡顿）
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
  // 7. Trusted Types 安全 Toast 提示（仅使用 DOM API 与 textContent）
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
  // 8. 未汉化词条采集器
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
  // 9. 开关切换、快捷键 (Alt+Shift+L) 与油猴菜单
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
    menuIds.push(
      GM_registerMenuCommand(`⬇️ 立即更新在线词库（当前：${dictStats.exactCount} 条）`, () => {
        checkRemoteDict(true);
      })
    );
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
  // 10. 初始化入口
  // =========================================================================
  function init() {
    // 1) 同步加载本地缓存词库（零闪烁）
    loadCachedDict();
    registerMenus();
    bindHotkeys();
    hookHistory();
    startObserver();
    if (enabled) {
      walkAndTranslate(document.body);
      translateTitle();
      setTimeout(() => {
        if (enabled) {
          walkAndTranslate(document.body);
          translateTitle();
        }
      }, 800);
    }
    // 2) 异步检查在线词库热更新（ETag 静默校验，词库更新不升脚本版本号）
    checkRemoteDict(false);
  }

  if (document.body) {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  }
})();
