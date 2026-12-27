md.inject = ({storage: {state}}) => (id) => {

  // 1️⃣ 先把 args 注入到页面
  chrome.scripting.executeScript({
    target: {tabId: id},
    args: [{
      theme: state.theme,
      raw: state.raw,
      themes: state.themes,
      content: state.content,
      compiler: state.compiler,
      custom: state.custom,
      icon: state.settings.icon,
    }],
    func: (_args) => {
      document.querySelector('pre').style.visibility = 'hidden'
      args = _args
    },
    injectImmediately: true
  })

  // 2️⃣ 注入 CSS（新增 editor.css）
  chrome.scripting.insertCSS({
    target: {tabId: id},
    files: [
      '/content/index.css',
      '/content/themes.css',

      // ⭐ 新增
      '/content/editor.css',
    ]
  })

  // 3️⃣ 注入 JS（editor.js 必须在 index.js 之前）
  chrome.scripting.executeScript({
    target: {tabId: id},
    files: [
      '/vendor/mithril.min.js',

      state.content.syntax && [
        '/vendor/prism.min.js',
        '/vendor/prism-autoloader.min.js',
        '/content/prism.js'
      ],

      state.content.emoji && '/content/emoji.js',

      state.content.mermaid && [
        '/vendor/mermaid.min.js',
        '/vendor/panzoom.min.js',
        '/content/mermaid.js'
      ],

      state.content.mathjax && [
        '/content/mathjax.js',
        '/vendor/mathjax/tex-mml-chtml.js'
      ],

      '/content/i18n.js',

      // ⭐ 新增：编辑模块必须在 index.js 之前
      '/content/editor.js',
      '/content/toc-drag.js',

      // 原有
      '/content/index.js',
      '/content/scroll.js',

      state.content.autoreload && '/content/autoreload.js',
    ].filter(Boolean).flat(),
    injectImmediately: true
  })

}