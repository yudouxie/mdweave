var $ = document.querySelector.bind(document)

// ===== Page Break storage keys =====
var MV_PB_KEY = 'mv_page_breaks'
var MV_PB_VISIBLE_KEY = 'mv_pagebreak_visible'

// ✅ 刷新检测：同标签页第二次 load 视为 reload → 清空分页（可靠）
;(function clearPageBreaksOnReload () {
  try {
    var loadedOnce = sessionStorage.getItem('mv_loaded_once')
    if (loadedOnce === '1') {
      sessionStorage.removeItem(MV_PB_KEY)
      sessionStorage.removeItem(MV_PB_VISIBLE_KEY)
    }
    sessionStorage.setItem('mv_loaded_once', '1')
  } catch (e) {}
})()

// ===== TOC 展开状态（仅 UI，默认关闭；本标签页会话记忆）=====
function getTocOpenState () {
  try {
    var v = sessionStorage.getItem('mv_toc_open')
    if (v === null) return false
    return v === '1'
  } catch (e) {
    return false
  }
}

function setTocOpenState (open) {
  try { sessionStorage.setItem('mv_toc_open', open ? '1' : '0') } catch (e) {}
}

// ===== TOC 宽度管理（localStorage持久化）=====
var TOC_WIDTH_MIN = 200
var TOC_WIDTH_MAX = 600
var TOC_WIDTH_DEFAULT = 300

function getTocWidth () {
  try {
    var saved = localStorage.getItem('mv-toc-width')
    if (saved) {
      var w = parseInt(saved, 10)
      if (w >= TOC_WIDTH_MIN && w <= TOC_WIDTH_MAX) return w
    }
  } catch (e) {}
  return TOC_WIDTH_DEFAULT
}

function setTocWidth (width) {
  width = Math.max(TOC_WIDTH_MIN, Math.min(TOC_WIDTH_MAX, width))
  try { localStorage.setItem('mv-toc-width', String(width)) } catch (e) {}
  document.documentElement.style.setProperty('--toc-width', width + 'px')
  return width
}

function initTocWidth () {
  setTocWidth(getTocWidth())
}

// ===== Page Break state =====
function getPageBreaks () {
  try {
    var raw = sessionStorage.getItem(MV_PB_KEY)
    if (!raw) return []
    var arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return []
    return arr.map(String)
  } catch (e) {
    return []
  }
}

function setPageBreaks (arr) {
  try { sessionStorage.setItem(MV_PB_KEY, JSON.stringify((arr || []).map(String))) } catch (e) {}
}

function getPageBreakVisible () {
  try {
    var v = sessionStorage.getItem(MV_PB_VISIBLE_KEY)
    if (v === null) return true
    return v === '1'
  } catch (e) {
    return true
  }
}

function setPageBreakVisible (v) {
  try { sessionStorage.setItem(MV_PB_VISIBLE_KEY, v ? '1' : '0') } catch (e) {}
}

function uniqStrings (arr) {
  var s = new Set()
  ;(arr || []).forEach(x => s.add(String(x)))
  return Array.from(s)
}

function applyPageBreaks () {
  if (state.raw) return

  var old = document.querySelectorAll('.mv-page-break')
  for (var i = 0; i < old.length; i++) old[i].remove()

  var items = state.pageBreaks.items || []
  if (!items.length) return

  // 永远显示分页符（移除 visible 判断）
  for (var j = 0; j < items.length; j++) {
    var id = items[j]
    var h = document.getElementById(id)
    if (!h || !h.parentNode) continue

    var div = document.createElement('div')
    div.className = 'mv-page-break mv-visible'  // 永远添加 mv-visible 类
    div.setAttribute('data-break', id)
    div.setAttribute('data-label', '📄 ' + i18n('pageBreakMark'))
    h.parentNode.insertBefore(div, h)
  }
}

function refreshPageBreakUI () {
  // 不再需要，但保留函数避免其他代码引用报错
}

// ===== TOC：统一用 body class 控制（CSS 负责 padding/margin/display）=====
function applyTocStateToDom () {
  if (!state.content.toc) return
  var open = getTocOpenState()
  document.body.classList.toggle('_toc-open', open)

  var btn = document.getElementById('mv-toc-toggle')
  if (btn) {
    btn.textContent = (open ? '✕ ' : '☰ ') + i18n('toc')
    btn.style.background = open ? '#555' : '#333'
  }
}

// ===== TOC drag history UI (undo/redo buttons inside TOC panel) =====
var mvTocHistoryUI = { visible: false }

function buildTocHtmlWithToolbar (tocHtml) {
  if (tocHtml && tocHtml.indexOf('mv-toc-toolbar') !== -1) return tocHtml
  var toolbar = ''
  toolbar += '<div id="mv-toc-toolbar" class="mv-toc-toolbar" style="display:none">'
  toolbar +=   '<div class="mv-toc-toolbar-inner">'
  toolbar +=     '<button id="mv-toc-undo" class="mv-toc-btn" type="button" disabled>' + i18n('undo') + '</button>'
  toolbar +=     '<button id="mv-toc-redo" class="mv-toc-btn" type="button" disabled>' + i18n('redo') + '</button>'
  toolbar +=   '</div>'
  toolbar += '</div>'
  return toolbar + (tocHtml || '')
}

function updateTocHistoryUI (forceHide) {
  if (forceHide) mvTocHistoryUI.visible = false
  var toolbar = document.getElementById('mv-toc-toolbar')
  var undoBtn = document.getElementById('mv-toc-undo')
  var redoBtn = document.getElementById('mv-toc-redo')
  if (!toolbar || !undoBtn || !redoBtn) return
  if (!mvTocHistoryUI.visible) {
    toolbar.style.display = 'none'
    undoBtn.disabled = true
    redoBtn.disabled = true
    return
  }
  toolbar.style.display = 'block'
  var canUndo = !!(window.MVTocDrag && window.MVTocDrag.canUndo && window.MVTocDrag.canUndo())
  var canRedo = !!(window.MVTocDrag && window.MVTocDrag.canRedo && window.MVTocDrag.canRedo())
  undoBtn.disabled = !canUndo
  redoBtn.disabled = !canRedo
}

function ensureTocHistoryClickDelegation () {
  var tocEl = document.getElementById('_toc')
  if (!tocEl || tocEl.dataset.mvTocHistoryBound === '1') return
  tocEl.addEventListener('click', function (e) {
    var t = e.target
    var undoHit = t && t.closest ? t.closest('#mv-toc-undo') : null
    var redoHit = t && t.closest ? t.closest('#mv-toc-redo') : null
    if (undoHit) {
      if (window.MVTocDrag && window.MVTocDrag.canUndo && window.MVTocDrag.canUndo()) {
        window.MVTocDrag.undo()
      }
      e.preventDefault()
      return
    }
    if (redoHit) {
      if (window.MVTocDrag && window.MVTocDrag.canRedo && window.MVTocDrag.canRedo()) {
        window.MVTocDrag.redo()
      }
      e.preventDefault()
      return
    }
  }, true)
  tocEl.dataset.mvTocHistoryBound = '1'
}

function clearTocDragHistoryUI () {
  mvTocHistoryUI.visible = false
  updateTocHistoryUI(true)
}

var state = {
  theme: args.theme,
  raw: args.raw,
  themes: args.themes,
  content: args.content,
  compiler: args.compiler,
  custom: args.custom,
  icon: args.icon,
  html: '',
  markdown: '',
  toc: '',

  savedMarkdown: '',
  diskMarkdown: '',   // 磁盘上原文件的内容，写回前用于核对
  fileHandle: null,
  dirty: false,

  editEnabled: true,

  pageBreaks: {
    items: getPageBreaks(),
    visible: getPageBreakVisible(),
  },

  reload: {
    interval: null,
    ms: 1000,
    md: false,
  },

  _themes: {
    'github': 'light',
    'github-dark': 'dark',
    'almond': 'light',
    'awsm': 'light',
    'axist': 'light',
    'bamboo': 'auto',
    'bullframe': 'light',
    'holiday': 'auto',
    'kacit': 'light',
    'latex': 'light',
    'marx': 'light',
    'mini': 'light',
    'modest': 'light',
    'new': 'auto',
    'no-class': 'auto',
    'pico': 'auto',
    'retro': 'dark',
    'sakura': 'light',
    'sakura-vader': 'dark',
    'semantic': 'light',
    'simple': 'auto',
    'style-sans': 'light',
    'style-serif': 'light',
    'stylize': 'light',
    'superstylin': 'auto',
    'tacit': 'light',
    'vanilla': 'auto',
    'water': 'light',
    'water-dark': 'dark',
    'writ': 'light',
    'custom': 'auto',
  }
}

// ===== 导出/dirty =====
function sanitizeFilename (name) {
  return (name || 'edited')
    .replace(/[\\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim() || 'edited'
}

function downloadMarkdown (content) {
  var blob = new Blob([content], { type: 'text/markdown' })
  var a = document.createElement('a')
  a.href = URL.createObjectURL(blob)

  var base = sanitizeFilename(document.title)
  a.download = base + '.md'

  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 0)
}

// ===== 写回原文件（File System Access API；不可用时只保留“另存为”）=====
function canSaveInPlace () {
  return location.protocol === 'file:' && typeof window.showOpenFilePicker === 'function'
}

function toLF (s) {
  return String(s || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
}

async function saveInPlace () {
  var md = state.markdown || ''
  try {
    var handle = state.fileHandle
    if (!handle) {
      // 用“打开”而不是“保存”对话框：后者会先清空所选文件
      handle = (await window.showOpenFilePicker({ id: 'mv-save' }))[0]
    }
    if (await handle.requestPermission({ mode: 'readwrite' }) !== 'granted') return

    var original = new TextDecoder('utf-8', { ignoreBOM: true })
      .decode(await (await handle.getFile()).arrayBuffer())
    if (toLF(original) !== toLF(state.diskMarkdown) &&
        !confirm(i18n('saveMismatch', [handle.name]))) return

    // 保留原文件的 BOM 和换行符
    var out = toLF(md)
    if (/\r\n/.test(original)) out = out.replace(/\n/g, '\r\n')
    if (original.charCodeAt(0) === 0xFEFF) out = '\uFEFF' + out

    var writable = await handle.createWritable()
    await writable.write(out)
    await writable.close()

    state.fileHandle = handle
    state.diskMarkdown = md
    state.savedMarkdown = md
    setDirty(state.markdown !== md)
  } catch (err) {
    if (err && err.name === 'AbortError') return   // 用户取消
    console.error(err)
    alert(i18n('saveFailed', [String(err && err.message || err)]))
  }
}

function setDirty (isDirty) {
  state.dirty = !!isDirty
  updateSaveButtonUI()
}

function updateSaveButtonUI () {
  ;['mv-saveas', 'mv-save'].forEach(function (id) {
    var btn = document.getElementById(id)
    if (!btn) return
    btn.disabled = false
    btn.style.background = state.dirty ? '#2ecc71' : '#444'
    btn.style.opacity = state.dirty ? '1' : '0.85'
  })
}

// 更新撤销/重做按钮的可用状态
// 没有历史时隐藏，有历史时显示并按canUndo/canRedo控制禁用
function updateUndoRedoUI () {
  var undoBtn = document.getElementById('mv-undo')
  var redoBtn = document.getElementById('mv-redo')
  if (!undoBtn || !redoBtn) return

  var canUndo = window.MVTocDrag && window.MVTocDrag.canUndo && window.MVTocDrag.canUndo()
  var canRedo = window.MVTocDrag && window.MVTocDrag.canRedo && window.MVTocDrag.canRedo()
  var hasHistory = canUndo || canRedo

  // 有历史才显示按钮（拖拽前不占界面空间）
  undoBtn.style.display = hasHistory ? 'flex' : 'none'
  redoBtn.style.display = hasHistory ? 'flex' : 'none'

  undoBtn.disabled = !canUndo
  redoBtn.disabled = !canRedo

  // 禁用状态视觉：灰色半透明
  undoBtn.style.opacity = canUndo ? '0.95' : '0.35'
  redoBtn.style.opacity = canRedo ? '0.95' : '0.35'
  undoBtn.style.cursor = canUndo ? 'pointer' : 'default'
  redoBtn.style.cursor = canRedo ? 'pointer' : 'default'
}

// ✅ 同宽（用 offsetWidth，不受 transform 影响）
function syncFloatingButtonWidths () {
  var ids = ['mv-toc-toggle', 'mv-saveas', 'mv-save']  // 撤销/重做在TOC内部，不参与右下角同步
  var els = ids.map(function (id) { return document.getElementById(id) }).filter(Boolean)
  if (!els.length) return

  var maxW = 0
  for (var i = 0; i < els.length; i++) {
    var w = els[i].offsetWidth || 0
    if (w > maxW) maxW = w
  }
  if (maxW <= 0) return

  for (var j = 0; j < els.length; j++) {
    var el = els[j]
    el.style.boxSizing = 'border-box'
    el.style.width = maxW + 'px'
    el.style.display = 'flex'
    el.style.alignItems = 'center'
    el.style.justifyContent = 'center'
    el.style.textAlign = 'center'
  }
}

// ===== Editor glue =====
function initEditorFromPopup () {
  chrome.runtime.sendMessage({ message: 'popup' }, function (res) {
    if (res && res.content && typeof res.content.edit === 'boolean') state.editEnabled = res.content.edit
    else state.editEnabled = true

    window.MVPageBreak = {
      toggle: function (headingId) {
        var id = String(headingId || '').trim()
        if (!id) return false
        var items = getPageBreaks()
        var k = items.indexOf(id)
        if (k >= 0) items.splice(k, 1)
        else items.push(id)
        items = uniqStrings(items)
        setPageBreaks(items)
        state.pageBreaks.items = items
        applyPageBreaks()
        return items.includes(id)
      },
      has: function (headingId) {
        var id = String(headingId || '').trim()
        if (!id) return false
        return (state.pageBreaks.items || []).includes(id)
      },
      list: function () { return (state.pageBreaks.items || []).slice() },
      clear: function () {
        state.pageBreaks.items = []
        setPageBreaks([])
        applyPageBreaks()
      },
      getVisible: function () { return !!state.pageBreaks.visible },
      setVisible: function (v) {
        state.pageBreaks.visible = !!v
        setPageBreakVisible(!!v)
        refreshPageBreakUI()
        applyPageBreaks()
      }
    }

    if (window.MVEditor && window.MVEditor.init) {
      window.MVEditor.init({
        getMarkdown: function () { return state.markdown || '' },
        setMarkdown: function (md) { state.markdown = md },
        render: function (md) { render(md) },
        getSavedMarkdown: function () { return state.savedMarkdown || '' },
        setSavedMarkdown: function (md) { state.savedMarkdown = md },
        setDirty: function (d) { setDirty(d) },
        isEditEnabled: function () { return !!state.editEnabled }
      })
      window.MVEditor.bind()
    }
  })
}

// ===== Chrome 消息 =====
chrome.runtime.onMessage.addListener(function (req) {
  if (req.message === 'reload') location.reload(true)
  else if (req.message === 'theme') { state.theme = req.theme; m.redraw() }
  else if (req.message === 'themes') { state.themes = req.themes; m.redraw() }
  else if (req.message === 'raw') { state.raw = req.raw; state.reload.md = true; m.redraw() }
  else if (req.message === 'autoreload') clearInterval(state.reload.interval)
})

var oncreate = {
  html: function () {
    update()

    // 初始化：先确保 TOC 关闭（防闪）
    document.body.classList.remove('_toc-open')

    // 延迟初始化按钮，确保 DOM 完全就绪
    setTimeout(function() {
      initFloatingButtons()
      applyTocStateToDom()
      syncFloatingButtonWidths()
    }, 100)
  }
}

// 统一的浮动按钮初始化函数
function initFloatingButtons() {
    // 右下角：TOC
    if (!document.getElementById('mv-toc-toggle')) {
      var btn = document.createElement('button')
      btn.id = 'mv-toc-toggle'
      btn.textContent = '☰ ' + i18n('toc')
      btn.title = i18n('tocTip')
      Object.assign(btn.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: '9999',
        padding: '6px 14px',  // 增加左右 padding
        minWidth: '70px',     // 设置最小宽度
        background: '#333',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '13px',
        cursor: 'pointer',
        opacity: '0.85',
        transition: 'opacity 0.2s, background 0.2s',
        whiteSpace: 'nowrap'  // 防止文字换行
      })
      btn.onmouseenter = function () { btn.style.opacity = '1' }
      btn.onmouseleave = function () { btn.style.opacity = '0.85' }

      btn.onclick = function (e) {
        e.preventDefault()
        e.stopPropagation()
        
        var tocEl = document.getElementById('_toc')
        if (!tocEl) {
          console.error('TOC element not found')
          alert(i18n('tocMissing'))
          return
        }
        
        var currentOpen = getTocOpenState()
        var newOpen = !currentOpen
        setTocOpenState(newOpen)
        applyTocStateToDom()
        syncFloatingButtonWidths()
        
        console.log('TOC toggled:', currentOpen, '->', newOpen)
      }

      document.body.appendChild(btn)
    }

    // 右下角：另存为
    if (!document.getElementById('mv-saveas')) {
      var saveBtn = document.createElement('button')
      saveBtn.id = 'mv-saveas'
      saveBtn.textContent = i18n('saveAs')
      saveBtn.title = i18n('saveAsTip')
      Object.assign(saveBtn.style, {
        position: 'fixed',
        bottom: '60px',
        right: '20px',
        zIndex: '9999',
        padding: '6px 10px',
        background: '#444',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '13px',
        cursor: 'pointer',
        opacity: '0.95',
        transition: 'opacity 0.2s, background 0.2s, transform 0.2s'
      })
      saveBtn.onmouseenter = function () { saveBtn.style.transform = 'scale(1.03)' }
      saveBtn.onmouseleave = function () { saveBtn.style.transform = 'scale(1)' }

      saveBtn.onclick = function () {
        var mdToSave = state.markdown || ''
        console.log('💾 Saving markdown, length:', mdToSave.length)
        console.log('First 200 chars:', mdToSave.substring(0, 200))
        
        downloadMarkdown(mdToSave)
        state.savedMarkdown = mdToSave
        setDirty(false)
        syncFloatingButtonWidths()
      }

      document.body.appendChild(saveBtn)
    }

    // 右下角：保存（写回原文件）
    if (canSaveInPlace() && !document.getElementById('mv-save')) {
      var writeBtn = document.createElement('button')
      writeBtn.id = 'mv-save'
      writeBtn.textContent = i18n('save')
      writeBtn.title = i18n('saveTip')
      writeBtn.style.cssText = document.getElementById('mv-saveas').style.cssText
      writeBtn.style.bottom = '100px'
      writeBtn.onclick = saveInPlace
      document.body.appendChild(writeBtn)
    }

    // 右下角：撤销按钮（初始隐藏，有拖拽历史后才显示）
    if (!document.getElementById('mv-undo')) {
      var undoBtn = document.createElement('button')
      undoBtn.id = 'mv-undo'
      undoBtn.textContent = '↩ ' + i18n('undo')
      undoBtn.title = i18n('undoTip')
      Object.assign(undoBtn.style, {
        position: 'fixed',
        bottom: canSaveInPlace() ? '140px' : '100px',
        right: '20px',
        zIndex: '9999',
        padding: '6px 10px',
        background: '#444',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '13px',
        cursor: 'pointer',
        opacity: '0.95',
        display: 'none',      // 初始隐藏
        transition: 'opacity 0.2s, background 0.2s, transform 0.2s'
      })
      undoBtn.onmouseenter = function () {
        if (!undoBtn.disabled) undoBtn.style.transform = 'scale(1.03)'
      }
      undoBtn.onmouseleave = function () { undoBtn.style.transform = 'scale(1)' }
      undoBtn.onclick = function () {
        if (window.MVTocDrag && window.MVTocDrag.undo) {
          window.MVTocDrag.undo()
          updateUndoRedoUI()
          syncFloatingButtonWidths()
        }
      }
      document.body.appendChild(undoBtn)
    }

    // 右下角：重做按钮（初始隐藏，撤销后才可用）
    if (!document.getElementById('mv-redo')) {
      var redoBtn = document.createElement('button')
      redoBtn.id = 'mv-redo'
      redoBtn.textContent = '↪ ' + i18n('redo')
      redoBtn.title = i18n('redoTip')
      Object.assign(redoBtn.style, {
        position: 'fixed',
        bottom: canSaveInPlace() ? '180px' : '140px',
        right: '20px',
        zIndex: '9999',
        padding: '6px 10px',
        background: '#444',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '13px',
        cursor: 'pointer',
        opacity: '0.95',
        display: 'none',      // 初始隐藏
        transition: 'opacity 0.2s, background 0.2s, transform 0.2s'
      })
      redoBtn.onmouseenter = function () {
        if (!redoBtn.disabled) redoBtn.style.transform = 'scale(1.03)'
      }
      redoBtn.onmouseleave = function () { redoBtn.style.transform = 'scale(1)' }
      redoBtn.onclick = function () {
        if (window.MVTocDrag && window.MVTocDrag.redo) {
          window.MVTocDrag.redo()
          updateUndoRedoUI()
          syncFloatingButtonWidths()
        }
      }
      document.body.appendChild(redoBtn)
    }

    // 快捷键：Ctrl+Z 撤销，Ctrl+Shift+Z 重做
    if (!window.__mv_undo_redo_keys_bound) {
      window.__mv_undo_redo_keys_bound = true
      document.addEventListener('keydown', function (e) {
        // 如果焦点在输入框/编辑器内，不拦截（让原生撤销生效）
        var tag = document.activeElement && document.activeElement.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
        if (document.activeElement && document.activeElement.isContentEditable) return

        var isCtrl = e.ctrlKey || e.metaKey  // 兼容 Mac Cmd 键
        if (!isCtrl) return

        if (e.key === 'z' || e.key === 'Z') {
          if (e.shiftKey) {
            // Ctrl+Shift+Z → 重做
            if (window.MVTocDrag && window.MVTocDrag.canRedo && window.MVTocDrag.canRedo()) {
              e.preventDefault()
              window.MVTocDrag.redo()
              updateUndoRedoUI()
              syncFloatingButtonWidths()
            }
          } else {
            // Ctrl+Z → 撤销
            if (window.MVTocDrag && window.MVTocDrag.canUndo && window.MVTocDrag.canUndo()) {
              e.preventDefault()
              window.MVTocDrag.undo()
              updateUndoRedoUI()
              syncFloatingButtonWidths()
            }
          }
        }
      })
    }

    updateSaveButtonUI()
    syncFloatingButtonWidths()
  }


var onupdate = {
  html: function () {
    if (state.reload.md) {
      state.reload.md = false
      update(true)
    }
  },
  theme: function () {
    if (state.content.mermaid) setTimeout(function () { mmd.render() }, 0)
  }
}

var update = function (update) {
  scroll(update)
  if (state.content.syntax) setTimeout(function () { Prism.highlightAll() }, 20)
  if (state.content.mermaid) setTimeout(function () { mmd.render() }, 40)
  if (state.content.mathjax) setTimeout(function () { mj.render() }, 60)
}

var render = function (md) {
  state.markdown = md

  chrome.runtime.sendMessage({
    message: 'markdown',
    compiler: state.compiler,
    markdown: frontmatter(state.markdown)
  }, function (res) {
    state.html = res.html
    if (state.content.emoji) state.html = emojinator(state.html)
    if (state.content.mermaid) state.html = state.html.replace(/<code class="language-(?:mermaid|mmd)">/gi, '<code class="mermaid">')

    if (state.content.toc) state.toc = buildTocHtmlWithToolbar(toc.render(state.html))

    state.html = anchors(state.html)
    m.redraw()

    // 渲染完成后再应用 TOC 状态与分页
    requestAnimationFrame(function () {
      initTocWidth()
      applyTocStateToDom()
      ensureTocHistoryClickDelegation()
      updateTocHistoryUI(false)
      applyPageBreaks()
      refreshPageBreakUI()
      syncFloatingButtonWidths()
      createTocResizeBar()
      // 初始化TOC拖拽排序
      if (state.content.toc && window.MVTocDrag) {
        setTimeout(function () {
          window.MVTocDrag.init({
            getTocElement: function () { return document.getElementById('_toc') },
            getMarkdown: function () { return state.markdown || '' },
            setMarkdown: function (md) { state.markdown = md },
            setDirty: function (isDirty) { setDirty(isDirty) },
            render: function (md) { render(md) },
            onHistoryChange: function () {
              // 首次拖拽成功后显示按钮
              if (!mvTocHistoryUI.visible) mvTocHistoryUI.visible = true
              updateTocHistoryUI(false)
            }
          })
          ensureTocHistoryClickDelegation()
          updateTocHistoryUI(false)
        }, 100)
      }
    })

    updateSaveButtonUI()
    syncFloatingButtonWidths()
  })
}

function mount () {
  $('pre').style.display = 'none'
  var md = $('pre').innerText
  favicon()

  state.savedMarkdown = md
  state.diskMarkdown = md
  setDirty(false)

  initEditorFromPopup()

  m.mount($('body'), {
    oninit: function () { render(md) },
    view: function () {
      var dom = []

      if (state.html) {
        state._themes.custom = state.custom.color

        var color =
          state._themes[state.theme] === 'dark' ||
          (state._themes[state.theme] === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)
          ? 'dark' : 'light'

        $('body').classList.remove.apply($('body').classList, Array.from($('body').classList).filter(function (name) { return /^_theme|_color/.test(name) }))
        dom.push(m('link#_theme', {
          onupdate: onupdate.theme,
          rel: 'stylesheet', type: 'text/css',
          href: state.theme !== 'custom' ? chrome.runtime.getURL('/themes/' + state.theme + '.css') : ''
        }))
        $('body').classList.add('_theme-' + state.theme, '_color-' + color)

        if (state.content.syntax) {
          dom.push(m('link#_prism', {
            rel: 'stylesheet', type: 'text/css',
            href: chrome.runtime.getURL('/vendor/' + (color === 'dark' ? 'prism-okaidia' : 'prism') + '.min.css')
          }))
        }

        var theme =
          (/github(-dark)?/.test(state.theme) ? 'markdown-body' : 'markdown-theme') +
          (state.themes.width !== 'auto' ? ' _width-' + state.themes.width : '')

        if (state.raw) {
          if (state.content.syntax) {
            dom.push(m('#_markdown', { oncreate: oncreate.html, onupdate: onupdate.html, class: theme },
              m.trust('<pre class="language-md"><code class="language-md">' + _escape(state.markdown) + '</code></pre>')
            ))
          } else {
            dom.push(m('pre#_markdown', { oncreate: oncreate.html, onupdate: onupdate.html }, state.markdown))
          }
        } else {
          dom.push(m('#_html', { oncreate: oncreate.html, onupdate: onupdate.html, class: theme }, m.trust(state.html)))
        }

        if (state.content.toc) dom.push(m('#_toc.tex2jax-ignore', m.trust(state.toc)))
        if (state.theme === 'custom') dom.push(m('style', { type: 'text/css' }, state.custom.theme))
      }

      return dom
    }
  })
}

var anchors = function (html) {
  return html.replace(/(<h[1-6] id="(.*?)">)/g, function (header, _, id) {
    return header +
      '<a class="anchor" name="' + id + '" href="#' + id + '">' +
      '<span class="octicon octicon-link"></span></a>'
  })
}

// TOC：扁平结构（每 heading 一行），缩进用 padding-left
var toc = (function () {
  var walk = function (regex, string, group, result, match) {
    result = result || []
    match = regex.exec(string)
    if (!match) return result
    return walk(regex, string, group, result.concat(!group ? match[1] :
      group.reduce(function (all, name, index) { all[name] = match[index + 1]; return all }, {})))
  }

  function stripAnchors (titleHtml) {
    return (titleHtml || '').replace(/<a[^>]+>/g, '').replace(/<\/a>/g, '')
  }

  function escapeHtmlAttr (s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  return {
    render: function (html) {
      return walk(/<h([1-6])[^>]*\sid="([^"]+)"[^>]*>(.*?)<\/h[1-6]>/gs, html, ['level', 'id', 'title'])
        .reduce(function (tocHtml, item) {
          var id = item.id
          var title = item.title
          var level = item.level

          var lv = Math.max(1, Math.min(6, parseInt(level, 10) || 1))
          var plainTitle = stripAnchors(title)
          var indentPx = (lv - 1) * 16
          
          // H1也需要一些左边距，为拖拽手柄留空间
          var minIndent = 20  // 最小20px左边距
          var actualIndent = Math.max(indentPx, minIndent)

          var editBtn = (state.editEnabled && window.MVEditor)
            ? '<button class="mv-toc-edit" title="' + i18n('editHeading') + '" data-heading-id="' + escapeHtmlAttr(id) +
              '" data-heading-level="' + lv + '" data-heading-title="' + escapeHtmlAttr(plainTitle) + '">✏️</button>'
            : ''

          // 生成层级竖线（从level 2开始，每级一条线）
          var levelLines = ''
          for (var i = 1; i < lv; i++) {
            var lineLeft = (i - 1) * 16 + 8  // 每条线在对应级别的中间位置
            levelLines += '<span class="mv-level-line" style="left:' + lineLeft + 'px;"></span>'
          }

          return tocHtml +
            '<div class="_ul mv-toc-line mv-toc-draggable" data-level="' + lv + '" data-toc-id="' + escapeHtmlAttr(id) + '" style="padding-left:' + actualIndent + 'px; cursor: grab; position: relative;">' +
              levelLines +
              '<span class="mv-drag-handle" style="position: absolute; left: ' + (actualIndent - 12) + 'px; color: #7f9ab3; font-size: 14px; user-select: none;">⋮⋮</span>' +
              editBtn +
              '<a href="#' + id + '">' + plainTitle + '</a>' +
            '</div>'
        }, '')
    }
  }
})()

// ===== TOC Resize Bar =====
function createTocResizeBar () {
  if (document.getElementById('mv-toc-resizer')) return  // 已存在，不重复创建
  if (!state.content.toc) return

  var tocEl = document.getElementById('_toc')
  if (!tocEl) return

  var resizer = document.createElement('div')
  resizer.id = 'mv-toc-resizer'
  resizer.title = i18n('resizeToc')
  tocEl.appendChild(resizer)

  var startX = 0
  var startWidth = 0
  var isDragging = false

  function onMouseDown (e) {
    e.preventDefault()
    isDragging = true
    startX = e.clientX
    startWidth = getTocWidth()
    document.body.classList.add('_resizing-toc')
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  function onMouseMove (e) {
    if (!isDragging) return
    var delta = e.clientX - startX
    var newWidth = startWidth + delta
    setTocWidth(newWidth)
  }

  function onMouseUp (e) {
    if (!isDragging) return
    isDragging = false
    document.body.classList.remove('_resizing-toc')
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  }

  resizer.addEventListener('mousedown', onMouseDown)
}

var frontmatter = function (md) {
  if (/^-{3}[\s\S]+?-{3}/.test(md)) {
    var m = /^-{3}([\s\S]+?)-{3}/.exec(md)
    if (m) {
      var yaml = m[1]
      var t = /title: (?:'|")*(.*)(?:'|")*/.exec(yaml)
      if (t) document.title = t[1]
    }
  }
  else if (/^\+{3}[\s\S]+?\+{3}/.test(md)) {
    var n = /^\+{3}([\s\S]+?)\+{3}/.exec(md)
    if (n) {
      var toml = n[1]
      var tt = /title = (?:'|"|`)*(.*)(?:'|"|`)*/.exec(toml)
      if (tt) document.title = tt[1]
    }
  }
  return md.replace(/^(?:-|\+){3}[\s\S]+?(?:-|\+){3}/, '')
}

var favicon = function () {
  var link = document.createElement('link')
  link.rel = 'icon'
  link.href = chrome.runtime.getURL('/icons/' + state.icon + '/16x16.png')
  $('head').appendChild(link)
}

var _escape = function (str) {
  return str.replace(/[&<>]/g, function (tag) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[tag] || tag)
  })
}

if (document.readyState === 'complete') mount()
else {
  var timeout = setInterval(function () {
    if (document.readyState === 'complete') {
      clearInterval(timeout)
      mount()
    }
  }, 0)
}