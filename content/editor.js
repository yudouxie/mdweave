(function () {
  const MVEditor = (window.MVEditor = window.MVEditor || {})

  let cfg = {
    getMarkdown: () => '',
    setMarkdown: () => {},
    render: () => {},
    getSavedMarkdown: () => '',
    setSavedMarkdown: () => {},
    setDirty: () => {},
    isEditEnabled: () => true,
  }

  const editorState = {
    el: null,

    tocEntryIndex: -1,
    tocToSectionMap: null,
    tocMapHash: '',

    sectionIndex: -1,
    section: null,

    headingId: '',

    lastMdHash: '',
    cachedIndex: null,

    liveTimer: null,
    liveDelayMs: 250,
    liveEnabled: true,
    lastPreviewMdHash: '',

    openedMd: '',
    openedTitle: '',
    openedBody: '',
    openedSectionLevel: 0,
    openedSection: null,

    // ✅ PageBreak snapshot at editor open time (分页符永远显示)
    openedPageBreaks: [],
  }

  function mdHash(md) {
    let h = 2166136261 >>> 0
    for (let i = 0; i < md.length; i++) {
      h ^= md.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return (h >>> 0).toString(16)
  }

  function normalizeTitle(s) {
    s = String(s || '')
    s = s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    s = s.replace(/[*_~`]+/g, '')
    s = s.replace(/\s+/g, ' ').trim()
    return s.toLowerCase()
  }

  function pbAPI() {
    return window.MVPageBreak || null
  }

  // 标记处于围栏代码块（``` / ~~~，含列表内的）中的行，这些行里的 # 不是标题
  function codeFenceMask(lines) {
    const mask = new Array(lines.length).fill(false)
    const lists = []   // 当前所在各级列表项的内容缩进
    let fence = null   // { ch, len, base }
    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].replace(/^[ \t]+/, (s) => s.replace(/\t/g, '    '))
      if (!line.trim()) { mask[i] = !!fence; continue }
      let indent = line.length - line.trimStart().length

      if (fence) {
        if (indent >= fence.base) {
          mask[i] = true
          const c = /^(`{3,}|~{3,})\s*$/.exec(line.trimStart())
          if (c && c[1][0] === fence.ch && c[1].length >= fence.len && indent - fence.base <= 3) fence = null
          continue
        }
        fence = null   // 缩进退出了列表项，代码块随之结束
      }

      while (lists.length && lists[lists.length - 1] > indent) lists.pop()
      let m
      while ((m = /^(\s*(?:[-*+]|\d{1,9}[.)])\s+)(?=\S)/.exec(line))) {
        lists.push(m[1].length)
        line = ' '.repeat(m[1].length) + line.slice(m[1].length)
        indent = m[1].length
      }

      const base = lists.length ? lists[lists.length - 1] : 0
      const o = /^(`{3,}(?=[^`]*$)|~{3,})/.exec(line.trimStart())
      if (o && indent - base <= 3) {
        fence = { ch: o[1][0], len: o[1].length, base }
        mask[i] = true
      }
    }
    return mask
  }
  MVEditor.codeFenceMask = codeFenceMask

  function buildIndex(md) {
    const lines = String(md || '').split('\n')
    const headings = []
    const inCode = codeFenceMask(lines)
    for (let i = 0; i < lines.length; i++) {
      if (inCode[i]) continue
      const line = lines[i]
      const m = /^(#{1,6})\s+(.+?)\s*$/.exec(line)
      if (m) headings.push({ level: m[1].length, title: m[2], lineIndex: i })
    }

    const sections = []
    for (let i = 0; i < headings.length; i++) {
      const h = headings[i]
      const start = h.lineIndex
      let end = lines.length - 1
      for (let j = i + 1; j < headings.length; j++) {
        if (headings[j].level <= h.level) { end = headings[j].lineIndex - 1; break }
      }
      sections.push({ level: h.level, title: h.title, start, end, headingIndex: i })
    }
    return { lines, headings, sections }
  }

  function getOrBuildIndex(md) {
    const h = mdHash(md || '')
    if (editorState.cachedIndex && editorState.lastMdHash === h) return editorState.cachedIndex
    editorState.lastMdHash = h
    editorState.cachedIndex = buildIndex(md)
    return editorState.cachedIndex
  }

  // ✅ 新 TOC：每个 heading 只有一个 .mv-toc-line，并有 data-level
  function getTocEntries() {
    const toc = document.getElementById('_toc')
    if (!toc) return []
    const lines = toc.querySelectorAll('.mv-toc-line')
    const entries = []
    lines.forEach((div) => {
      const a = div.querySelector('a[href^="#"]')
      if (!a) return
      const lv = parseInt(div.getAttribute('data-level') || '1', 10) || 1
      const title = (a.textContent || '').trim()
      entries.push({ div, a, level: Math.max(1, Math.min(6, lv)), title })
    })
    return entries
  }

  // 目录第 i 项 -> Markdown 中第几个标题（找不到为 -1）。按顺序对应，同名标题不会混淆
  function mapTocToHeadings(md) {
    const idx = getOrBuildIndex(md)
    const tocEntries = getTocEntries()

    // 数量和级别完全一致时直接一一对应
    if (tocEntries.length === idx.headings.length &&
        tocEntries.every((te, i) => te.level === idx.headings[i].level)) {
      return tocEntries.map((_, i) => i)
    }

    const secHeads = idx.headings.map((h) => ({
      level: h.level,
      titleNorm: normalizeTitle(h.title),
    }))

    const map = new Array(tocEntries.length).fill(-1)

    let secCursor = 0
    for (let ti = 0; ti < tocEntries.length; ti++) {
      const te = tocEntries[ti]
      const teLevel = te.level || 1
      const teNorm = normalizeTitle(te.title || '')

      let found = -1
      for (let si = secCursor; si < secHeads.length; si++) {
        const sh = secHeads[si]
        if (sh.level !== teLevel) continue
        if (sh.titleNorm !== teNorm) continue
        found = si
        secCursor = si + 1
        break
      }

      if (found < 0) {
        for (let si = secCursor; si < secHeads.length; si++) {
          const sh = secHeads[si]
          if (sh.level !== teLevel) continue
          if (sh.titleNorm.includes(teNorm) || teNorm.includes(sh.titleNorm)) {
            found = si
            secCursor = si + 1
            break
          }
        }
      }

      map[ti] = found
    }

    return map
  }
  MVEditor.mapTocToHeadings = mapTocToHeadings

  function buildTocToSectionMap(md) {
    editorState.tocToSectionMap = mapTocToHeadings(md)
    editorState.tocMapHash = mdHash(md || '')
  }

  function ensureTocMap(md) {
    const h = mdHash(md || '')
    if (!editorState.tocToSectionMap || editorState.tocMapHash !== h) buildTocToSectionMap(md)
  }

  function resolveSectionByTocEntryIndex(tocEntryIndex) {
    const md = cfg.getMarkdown() || ''
    ensureTocMap(md)
    const idx = getOrBuildIndex(md)

    const map = editorState.tocToSectionMap || []
    const si = map[tocEntryIndex]
    if (typeof si !== 'number' || si < 0 || si >= idx.sections.length) {
      return { idx, sec: null, sectionIndex: -1 }
    }
    return { idx, sec: idx.sections[si], sectionIndex: si }
  }

  function scrollToHeadingId(headingId) {
    if (!headingId) return
    const el = document.getElementById(headingId)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function extractHeadingTitle(line, level) {
    const m = new RegExp('^' + '#'.repeat(level) + '\\s+(.+?)\\s*$').exec(line || '')
    return m ? m[1] : ''
  }

  function openSectionEditorByTocEntryIndex(tocEntryIndex) {
    if (!cfg.isEditEnabled()) return

    const md = cfg.getMarkdown() || ''
    ensureTocMap(md)
    const tocEntries = getTocEntries()
    if (!tocEntries.length) return

    const { idx, sec, sectionIndex } = resolveSectionByTocEntryIndex(tocEntryIndex)
    if (!sec) {
      alert(i18n('sectionNotFound'))
      return
    }

    editorState.tocEntryIndex = tocEntryIndex
    editorState.sectionIndex = sectionIndex
    editorState.section = sec

    const a = tocEntries[tocEntryIndex] && tocEntries[tocEntryIndex].a
    const href = a ? (a.getAttribute('href') || '') : ''
    editorState.headingId = (href && href.startsWith('#')) ? href.slice(1) : ''

    // snapshot at open time
    editorState.openedMd = cfg.getMarkdown() || ''
    editorState.openedSectionLevel = sec.level
    editorState.openedSection = sec

    // ✅ snapshot PageBreak at open time (分页符永远显示，不需要 visibility)
    const api = pbAPI()
    editorState.openedPageBreaks = api && api.list ? api.list().slice() : []

    const headingLine = idx.lines[sec.start] || ''
    const bodyLines = idx.lines.slice(sec.start + 1, sec.end + 1)
    editorState.openedTitle = extractHeadingTitle(headingLine, sec.level) || sec.title || ''
    editorState.openedBody = bodyLines.join('\n')

    scrollToHeadingId(editorState.headingId)
    openEditorUI()
  }

  function ensureEditorEl() {
    if (editorState.el) return editorState.el
    const el = document.createElement('div')
    el.className = 'mv-editor'
    el.innerHTML = `
      <div class="mv-editor-header">
        <div class="mv-editor-title">${i18n('editSection')}</div>
        <div class="mv-editor-actions">
          <button class="mv-close-x" title="${i18n('close')}">×</button>
        </div>
      </div>
      <div class="mv-editor-body">
        <div class="mv-field">
          <label class="mv-label">${i18n('heading')}</label>
          <textarea class="mv-editor-titletext" rows="1"></textarea>
        </div>

        <div class="mv-field">
          <label class="mv-label">${i18n('sectionBody')}</label>
          <div class="mv-md-toolbar">
            <button class="mv-md-btn" data-md="h1" title="${i18n('h1Tip')}">H1</button>
            <button class="mv-md-btn" data-md="h2" title="${i18n('h2Tip')}">H2</button>
            <button class="mv-md-btn" data-md="h3" title="${i18n('h3Tip')}">H3</button>
            <button class="mv-md-btn" data-md="bold" title="${i18n('boldTip')}">${i18n('bold')}</button>
            <button class="mv-md-btn" data-md="italic" title="${i18n('italicTip')}">${i18n('italic')}</button>
            <button class="mv-md-btn" data-md="code" title="${i18n('codeTip')}">${i18n('code')}</button>
            <button class="mv-md-btn" data-md="link" title="${i18n('linkTip')}">${i18n('link')}</button>
            <button class="mv-md-btn" data-md="image" title="${i18n('imageTip')}">${i18n('image')}</button>
            <button class="mv-md-btn" data-md="list" title="${i18n('listTip')}">${i18n('list')}</button>
            <button class="mv-md-btn" data-md="quote" title="${i18n('quoteTip')}">${i18n('quote')}</button>
            <button class="mv-md-btn" data-md="codeblock" title="${i18n('codeBlock')}">${i18n('codeBlock')}</button>
          </div>
          <textarea class="mv-editor-bodytext" rows="14"></textarea>
        </div>

        <div class="mv-editor-hint">
          ${i18n('editorHint')}
        </div>
      </div>
      <div class="mv-editor-footer">
        <button class="mv-btn mv-btn-pagebreak" title="${i18n('pageBreakTip')}">📄 ${i18n('pageBreak')}</button>
        <button class="mv-btn mv-btn-reset" title="${i18n('resetTip')}">${i18n('reset')}</button>
        <button class="mv-btn mv-btn-close" title="${i18n('close')}">${i18n('close')}</button>
      </div>
    `
    document.body.appendChild(el)
    editorState.el = el
    return el
  }

  function mvGetSavedEditorPos() {
    try {
      const raw = sessionStorage.getItem('mv_editor_pos')
      if (!raw) return null
      const pos = JSON.parse(raw)
      if (!pos || typeof pos.left !== 'number' || typeof pos.top !== 'number') return null
      return pos
    } catch {
      return null
    }
  }

  function mvSaveEditorPos(left, top) {
    try { sessionStorage.setItem('mv_editor_pos', JSON.stringify({ left, top })) } catch {}
  }

  function applySavedPos(el) {
    const pos = mvGetSavedEditorPos()
    if (!pos) { 
      // 默认位置：右下角，TOC 按钮左边
      // TOC 按钮在 right: 20px, bottom: 20px
      // 编辑框宽度 640px，所以 right = 20px(按钮右边距) + 按钮宽度 + 10px(间隙)
      // 简化：让编辑框右边对齐按钮左边，留 10px 间隙
      el.style.right = '80px'  // 大约 TOC 按钮宽度(60px) + 间隙(10px) + 按钮边距(20px) - 10px
      el.style.bottom = '20px'
      el.style.left = 'auto'
      el.style.top = 'auto'
      return 
    }
    el.style.left = pos.left + 'px'
    el.style.top = pos.top + 'px'
    el.style.right = 'auto'
    el.style.bottom = 'auto'
  }

  function enableDrag(el, handle) {
    let down = false
    let sx = 0, sy = 0
    let ox = 0, oy = 0
    handle.style.cursor = 'move'

    handle.addEventListener('mousedown', (e) => {
      down = true
      sx = e.clientX
      sy = e.clientY
      const r = el.getBoundingClientRect()
      ox = r.left
      oy = r.top
      // 拖动时切换到 left/top 定位
      el.style.right = 'auto'
      el.style.bottom = 'auto'
      el.style.left = r.left + 'px'
      el.style.top = r.top + 'px'
      e.preventDefault()
    })

    document.addEventListener('mousemove', (e) => {
      if (!down) return
      const dx = e.clientX - sx
      const dy = e.clientY - sy
      const left = Math.max(0, ox + dx)
      const top = Math.max(0, oy + dy)
      el.style.left = left + 'px'
      el.style.top = top + 'px'
    })

    document.addEventListener('mouseup', () => {
      if (!down) return
      down = false
      const r = el.getBoundingClientRect()
      mvSaveEditorPos(r.left, r.top)
    })
  }

  function openEditorUI() {
    const el = ensureEditorEl()
    applySavedPos(el)

    const titleTa = el.querySelector('.mv-editor-titletext')
    const bodyTa = el.querySelector('.mv-editor-bodytext')
    titleTa.value = editorState.openedTitle || ''
    bodyTa.value = editorState.openedBody || ''

    if (!el.__bound) {
      el.__bound = true

      el.querySelector('.mv-close-x').addEventListener('click', () => closeEditor())
      el.querySelector('.mv-btn-close').addEventListener('click', () => closeEditor())
      el.querySelector('.mv-btn-reset').addEventListener('click', () => resetToOpened())

      const pbBtn = el.querySelector('.mv-btn-pagebreak')
      pbBtn.addEventListener('click', () => togglePageBreakForCurrent())

      const onLive = () => scheduleLivePreview()
      titleTa.addEventListener('input', onLive)
      bodyTa.addEventListener('input', onLive)

      // Markdown工具栏按钮事件
      bindMarkdownToolbar(el, bodyTa)

      enableDrag(el, el.querySelector('.mv-editor-header'))
    }

    el.style.display = 'block'
    refreshPageBreakButton()
  }

  function closeEditor() {
    if (editorState.liveTimer) {
      clearTimeout(editorState.liveTimer)
      editorState.liveTimer = null
    }
    if (editorState.el) editorState.el.style.display = 'none'
  }

  function togglePageBreakForCurrent() {
    const api = pbAPI()
    if (!api || !api.toggle) return
    if (!editorState.headingId) return
    api.toggle(editorState.headingId)
    refreshPageBreakButton()
  }

  function refreshPageBreakButton() {
    if (!editorState.el) return
    const btn = editorState.el.querySelector('.mv-btn-pagebreak')
    if (!btn) return
    const api = pbAPI()
    const on = api && api.has && editorState.headingId ? api.has(editorState.headingId) : false
    btn.textContent = '📄 ' + i18n(on ? 'pageBreakOn' : 'pageBreak')
    if (on) {
      btn.classList.add('mv-on')
    } else {
      btn.classList.remove('mv-on')
    }
  }

  function scheduleLivePreview() {
    if (!editorState.liveEnabled) return
    if (editorState.liveTimer) clearTimeout(editorState.liveTimer)
    editorState.liveTimer = setTimeout(() => {
      editorState.liveTimer = null
      applyEditorToMarkdownAndRender()
    }, editorState.liveDelayMs)
  }

  function applyEditorToMarkdownAndRender() {
    if (!editorState.el) return
    const md = cfg.getMarkdown() || ''
    const idx = getOrBuildIndex(md)
    const sec = editorState.section
    if (!sec) return

    const titleTa = editorState.el.querySelector('.mv-editor-titletext')
    const bodyTa = editorState.el.querySelector('.mv-editor-bodytext')
    const newTitle = (titleTa ? titleTa.value : '').trim()
    const newBody = (bodyTa ? bodyTa.value : '')

    const lines = idx.lines.slice(0)
    const headingLine = '#'.repeat(sec.level) + ' ' + (newTitle || extractHeadingTitle(lines[sec.start], sec.level) || sec.title || '')

    const replacement = [headingLine].concat(newBody ? newBody.split('\n') : [])
    lines.splice(sec.start, sec.end - sec.start + 1, ...replacement)

    const nextMd = lines.join('\n')
    cfg.setMarkdown(nextMd)
    cfg.render(nextMd)
    cfg.setDirty(nextMd !== cfg.getSavedMarkdown())

    editorState.cachedIndex = null
    editorState.lastMdHash = ''
    editorState.tocToSectionMap = null
    editorState.tocMapHash = ''
    editorState.lastPreviewMdHash = mdHash(nextMd)

    // 直接按写入的行数更新范围，不重新解析：
    // 否则输入到一半的 ``` 会把后面的章节算进来，下次输入就会覆盖掉它们
    const written = replacement.join('\n').split('\n').length
    editorState.section = Object.assign({}, sec, { end: sec.start + written - 1 })
  }

  function resetToOpened() {
    if (!editorState.el) return
    if (!editorState.openedMd) return

    if (editorState.liveTimer) {
      clearTimeout(editorState.liveTimer)
      editorState.liveTimer = null
    }

    editorState.section = editorState.openedSection
    cfg.setMarkdown(editorState.openedMd)
    cfg.render(editorState.openedMd)
    cfg.setDirty(editorState.openedMd !== cfg.getSavedMarkdown())

    editorState.cachedIndex = null
    editorState.lastMdHash = ''
    editorState.tocToSectionMap = null
    editorState.tocMapHash = ''
    editorState.lastPreviewMdHash = mdHash(editorState.openedMd)

    const titleTa = editorState.el.querySelector('.mv-editor-titletext')
    const bodyTa = editorState.el.querySelector('.mv-editor-bodytext')
    if (titleTa) titleTa.value = editorState.openedTitle || ''
    if (bodyTa) bodyTa.value = editorState.openedBody || ''

    // ✅ reset also restores page breaks (分页符永远显示，不需要 visibility 控制)
    const api = pbAPI()
    if (api) {
      if (api.clear && api.toggle) {
        api.clear()
        const list = editorState.openedPageBreaks || []
        for (let i = 0; i < list.length; i++) api.toggle(list[i])
      }
    }

    refreshPageBreakButton()
  }

  // ===== Markdown工具栏：快捷插入语法 =====

  function bindMarkdownToolbar(editorEl, textarea) {
    const toolbar = editorEl.querySelector('.mv-md-toolbar')
    if (!toolbar) return

    toolbar.addEventListener('click', (e) => {
      const btn = e.target.closest('.mv-md-btn')
      if (!btn) return
      e.preventDefault()

      const action = btn.getAttribute('data-md')
      insertMarkdown(textarea, action)
    })
  }

  function insertMarkdown(textarea, action) {
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = textarea.value
    const selectedText = text.substring(start, end)
    const hasSelection = start !== end

    let before = ''
    let after = ''
    let cursorOffset = 0  // 插入后光标偏移量

    switch (action) {
      case 'h1':
        before = '# '
        after = ''
        cursorOffset = hasSelection ? 0 : before.length
        break
      case 'h2':
        before = '## '
        after = ''
        cursorOffset = hasSelection ? 0 : before.length
        break
      case 'h3':
        before = '### '
        after = ''
        cursorOffset = hasSelection ? 0 : before.length
        break
      case 'bold':
        before = '**'
        after = '**'
        cursorOffset = hasSelection ? 0 : before.length
        break
      case 'italic':
        before = '*'
        after = '*'
        cursorOffset = hasSelection ? 0 : before.length
        break
      case 'code':
        before = '`'
        after = '`'
        cursorOffset = hasSelection ? 0 : before.length
        break
      case 'link':
        before = '['
        after = '](url)'
        cursorOffset = hasSelection ? after.length - 4 : before.length  // 光标停在url位置
        break
      case 'image':
        before = '!['
        after = '](url)'
        cursorOffset = hasSelection ? after.length - 4 : before.length
        break
      case 'list':
        before = '- '
        after = ''
        cursorOffset = hasSelection ? 0 : before.length
        break
      case 'quote':
        before = '> '
        after = ''
        cursorOffset = hasSelection ? 0 : before.length
        break
      case 'codeblock':
        before = '```\n'
        after = '\n```'
        cursorOffset = hasSelection ? 0 : before.length
        break
      default:
        return
    }

    const placeholder = hasSelection ? selectedText : ''
    const newText = text.substring(0, start) + before + placeholder + after + text.substring(end)
    textarea.value = newText

    // 设置光标位置
    const newCursorPos = start + before.length + (hasSelection ? selectedText.length + after.length : cursorOffset)
    textarea.setSelectionRange(newCursorPos, newCursorPos)
    textarea.focus()

    // 触发input事件以启动实时预览
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
  }

  // ---- public ----

  MVEditor.init = function (userCfg) {
    cfg = Object.assign(cfg, userCfg || {})
  }

  MVEditor.bind = function () {
    if (window.__mv_toc_edit_bound) return
    window.__mv_toc_edit_bound = true

    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('.mv-toc-edit') : null
      if (!btn) return
      e.preventDefault()
      e.stopPropagation()

      // ✅ 以“按钮列表索引”为准，与 tocEntries 一一对应（每个 heading 一个按钮/一条 mv-toc-line）
      const allBtns = Array.from(document.querySelectorAll('#_toc .mv-toc-edit'))
      const tocEntryIndex = allBtns.indexOf(btn)
      if (tocEntryIndex < 0) return

      openSectionEditorByTocEntryIndex(tocEntryIndex)
    }, true)
  }
})()