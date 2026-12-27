(function () {
  const MVTocDrag = (window.MVTocDrag = window.MVTocDrag || {})

  let cfg = {
    getTocElement: () => null,
    getMarkdown: () => '',
    setMarkdown: () => {},
    setDirty: () => {},
    render: () => {},
    onHistoryChange: () => {},  // 每次历史栈变化后调用，用于更新撤销/重做按钮状态
  }

  // ===== 撤销/重做历史管理 =====
  const MAX_HISTORY = 5
  const historyState = {
    undoStack: [],   // 最多5个历史快照
    redoStack: [],   // 重做栈
  }

  // 保存快照到历史
  function saveSnapshot(md) {
    historyState.undoStack.push(md)
    if (historyState.undoStack.length > MAX_HISTORY) {
      historyState.undoStack.shift()  // 移除最旧的
    }
    historyState.redoStack = []  // 新操作清除重做历史
    cfg.onHistoryChange()         // 通知UI更新按钮状态
  }

  // 撤销
  function undo() {
    if (historyState.undoStack.length === 0) return null
    const currentMd = cfg.getMarkdown()
    historyState.redoStack.push(currentMd)
    const previousMd = historyState.undoStack.pop()
    return previousMd
  }

  // 重做
  function redo() {
    if (historyState.redoStack.length === 0) return null
    const currentMd = cfg.getMarkdown()
    historyState.undoStack.push(currentMd)
    const nextMd = historyState.redoStack.pop()
    return nextMd
  }

  // 检查是否可以撤销/重做
  function canUndo() {
    return historyState.undoStack.length > 0
  }

  function canRedo() {
    return historyState.redoStack.length > 0
  }

  const dragState = {
    tocEl: null,
    draggedItem: null,
    draggedBlock: [],
    isDragging: false,
    hasMoved: false,  // 是否发生过有效拖动（防止按下不动也触发drop）
    initialClientX: 0,
    initialClientY: 0,
    currentTargetDepth: 0,
    currentTargetEl: null,
    currentTargetPosition: null,
    bound: false,
    // 拖动开始时保存的MD内容（用于计算移动）
    originalMd: null,
    // 拖动块的原始信息
    draggedBlockInfo: null,
  }

  // ===== 块识别和层级计算 =====

  // 获取某个标题的整个内容块（包括所有子标题）
  function getHeadingBlock(headingEl) {
    if (!dragState.tocEl) return [headingEl]

    var items = Array.from(dragState.tocEl.querySelectorAll('.mv-toc-draggable'))
    var startIndex = items.indexOf(headingEl)
    if (startIndex === -1) return [headingEl]

    var startLevelAttr = headingEl.getAttribute('data-original-level') || headingEl.getAttribute('data-level')
    var startLevel = parseInt(startLevelAttr, 10)
    var block = [headingEl]

    for (var i = startIndex + 1; i < items.length; i++) {
      var itemLevelAttr = items[i].getAttribute('data-original-level') || items[i].getAttribute('data-level')
      var itemLevel = parseInt(itemLevelAttr, 10)
      if (itemLevel <= startLevel) break
      block.push(items[i])
    }

    return block
  }

  // 获取块的最大层级深度
  function getBlockMaxDepth(block) {
    var maxLevel = 0
    for (var i = 0; i < block.length; i++) {
      var level = parseInt(block[i].getAttribute('data-level'), 10)
      if (level > maxLevel) maxLevel = level
    }
    return maxLevel
  }

  // 计算目标位置的深度
  function getTargetDepth(targetEl, position, mouseX) {
    if (!dragState.tocEl) return 1

    var targetLevel = parseInt(targetEl.getAttribute('data-level'), 10)

    if (typeof mouseX === 'number') {
      // 使用“水平位移增量”而非绝对X坐标，避免在手柄处按下导致意外升/降级
      // 规则：不水平移动则保持拖动块原始层级；水平每16px调整一级
      var baseLevel = 1
      if (dragState.draggedItem) {
        baseLevel = parseInt(dragState.draggedItem.getAttribute('data-original-level') || dragState.draggedItem.getAttribute('data-level'), 10) || 1
      }
      var dx = mouseX - dragState.initialClientX
      var delta = Math.round(dx / 16)
      var calculatedLevel = baseLevel + delta
      calculatedLevel = Math.max(1, Math.min(6, calculatedLevel))
      return calculatedLevel
    }

    if (position === 'before') {
      return targetLevel
    } else {
      var items = Array.from(dragState.tocEl.querySelectorAll('.mv-toc-draggable'))
      var targetIndex = items.indexOf(targetEl)

      if (targetIndex + 1 < items.length) {
        var nextLevel = parseInt(items[targetIndex + 1].getAttribute('data-level'), 10)
        if (nextLevel > targetLevel) {
          return nextLevel
        }
      }

      return targetLevel
    }
  }

  // 检查是否可以放置
  function canDrop(targetEl, position, targetDepth) {
    if (!dragState.draggedBlock || dragState.draggedBlock.length === 0) return false

    if (typeof targetDepth !== 'number') {
      targetDepth = getTargetDepth(targetEl, position)
    }

    var blockMaxLevel = getBlockMaxDepth(dragState.draggedBlock)
    var blockMinLevel = parseInt(dragState.draggedBlock[0].getAttribute('data-level'), 10)

    var depthIncrease = targetDepth - blockMinLevel
    var newMaxLevel = blockMaxLevel + depthIncrease

    return newMaxLevel <= 6
  }

  // ===== 样式控制 =====

  function clearDropStyles() {
    if (!dragState.tocEl) return

    var items = dragState.tocEl.querySelectorAll('.mv-toc-draggable')
    for (var i = 0; i < items.length; i++) {
      items[i].classList.remove('mv-drop-before', 'mv-drop-after', 'mv-drop-forbidden', 'mv-dragging', 'mv-drag-block')
      items[i].style.removeProperty('--drop-line-indent')
      items[i].removeAttribute('data-drop-level')
      items[i].removeAttribute('data-forbidden-reason')
    }
  }

  // ===== 统一指示线显示 =====

  // 显示拖放位置指示线（onDragStart初始化 和 onDragMove更新 都调用此函数）
  // 同时更新 dragState 缓存，确保 onDragEnd 直接取用，无需重算
  function showDropIndicator(targetEl, position, targetDepth, forbidden, forbiddenReason) {
    clearDropStyles()

    // 标记整个拖动块高亮
    for (var i = 0; i < dragState.draggedBlock.length; i++) {
      dragState.draggedBlock[i].classList.add('mv-drag-block')
    }
    dragState.draggedItem.classList.add('mv-dragging')

    // 设置指示线位置和级别标注
    targetEl.classList.add(position === 'before' ? 'mv-drop-before' : 'mv-drop-after')
    targetEl.style.setProperty('--drop-line-indent', ((targetDepth - 1) * 16) + 'px')
    targetEl.setAttribute('data-drop-level', 'H' + targetDepth)

    if (forbidden) {
      targetEl.classList.add('mv-drop-forbidden')
      targetEl.setAttribute('data-forbidden-reason', forbiddenReason || '不可放置')
      document.body.style.cursor = 'not-allowed'
    } else {
      document.body.style.cursor = 'grabbing'
    }

    // 缓存当前目标信息，onDragEnd 直接取用，保证提示与实际结果一致
    dragState.currentTargetEl = targetEl
    dragState.currentTargetPosition = position
    dragState.currentTargetDepth = targetDepth
  }

  // ===== 拖拽目标定位 =====

  function getDropTarget(y, allowSnap) {
    if (!dragState.tocEl) return null
    if (allowSnap !== true) allowSnap = false

    var items = Array.from(dragState.tocEl.querySelectorAll('.mv-toc-draggable'))
    if (items.length === 0) return null

    // 过滤掉被拖动块自身条目
    var candidates = []
    for (var c = 0; c < items.length; c++) {
      if (dragState.draggedBlock.indexOf(items[c]) === -1) candidates.push(items[c])
    }
    if (candidates.length === 0) return null

    // 如果鼠标松开在列表有效范围之外（比如拖到不可drop空白区），则视为取消，不吸附到最近条目
    var firstRect = candidates[0].getBoundingClientRect()
    var lastRect = candidates[candidates.length - 1].getBoundingClientRect()
    var margin = 8
    if (!allowSnap && (y < firstRect.top - margin || y > lastRect.bottom + margin)) {
      return null
    }

    var closestItem = null
    var closestDistance = Infinity

    for (var i = 0; i < candidates.length; i++) {
      var item = candidates[i]
      // candidates 已排除 draggedBlock

      var rect = item.getBoundingClientRect()
      var itemCenterY = rect.top + rect.height / 2
      var distance = Math.abs(y - itemCenterY)
      if (distance < closestDistance) {
        closestDistance = distance
        closestItem = item
      }
    }

    if (!closestItem) return null

    var closestRect = closestItem.getBoundingClientRect()
    var thresholdY = closestRect.top + closestRect.height / 2
    var position = y < thresholdY ? 'before' : 'after'

    return { element: closestItem, position: position }
  }

  // ===== 事件处理 =====

  function onDragMove(e) {
    if (!dragState.isDragging || !dragState.draggedItem) return
    e.preventDefault()
    e.stopPropagation()

    var clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY
    var clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX

    // 移动超过4px才算有效拖动，防止原地点击触发drop
    if (!dragState.hasMoved) {
      var dx = Math.abs(clientX - dragState.initialClientX)
      var dy = Math.abs(clientY - dragState.initialClientY)
      if (dx >= 4 || dy >= 4) dragState.hasMoved = true
    }

    var dropInfo = getDropTarget(clientY)

    if (!dropInfo) {
      var tocRect = dragState.tocEl.getBoundingClientRect()
      var inToc = (clientX >= tocRect.left && clientX <= tocRect.right &&
                   clientY >= tocRect.top  && clientY <= tocRect.bottom)

      if (inToc) {
        // TOC范围内但超出列表边界：红线显示"松开将取消"
        // showDropIndicator会更新currentTarget，之后立刻清零确保onDragEnd不执行drop
        var snapInfo = getDropTarget(clientY, true)
        if (snapInfo) {
          showDropIndicator(snapInfo.element, snapInfo.position,
            getTargetDepth(snapInfo.element, snapInfo.position, clientX),
            true, '松开将取消')
          dragState.currentTargetEl = null
          dragState.currentTargetPosition = null
          dragState.currentTargetDepth = 0
          return
        }
      }
      // 完全在TOC之外：清除所有提示
      clearDropStyles()
      document.body.style.cursor = ''
      dragState.currentTargetEl = null
      dragState.currentTargetPosition = null
      dragState.currentTargetDepth = 0
      return
    }

    // 正常落点：计算深度，判断是否允许，统一交给 showDropIndicator
    var targetDepth = getTargetDepth(dropInfo.element, dropInfo.position, clientX)
    var allowed = canDrop(dropInfo.element, dropInfo.position, targetDepth)
    var blockMaxLevel = getBlockMaxDepth(dragState.draggedBlock)
    var blockMinLevel = parseInt(dragState.draggedBlock[0].getAttribute('data-level'), 10)
    var blockDepth = blockMaxLevel - blockMinLevel
    var forbiddenReason = '最多H' + (6 - blockDepth) + ' (深度+' + blockDepth + ')'

    showDropIndicator(dropInfo.element, dropInfo.position, targetDepth, !allowed, forbiddenReason)
  }


  function onDragStart(e) {
    if (!dragState.tocEl) return

    var target = e.target

    if (target.classList.contains('mv-toc-edit')) return

    if (target.tagName === 'A' && !target.classList.contains('mv-drag-handle')) {
      var handle = null
      var checkTarget = e.target
      while (checkTarget && checkTarget !== dragState.tocEl) {
        if (checkTarget.classList.contains('mv-toc-draggable')) break
        checkTarget = checkTarget.parentNode
      }
      if (checkTarget && checkTarget.classList.contains('mv-toc-draggable')) {
        handle = checkTarget.querySelector('.mv-drag-handle')
        if (handle) {
          var rect = handle.getBoundingClientRect()
          var clickX = e.clientX || (e.touches && e.touches[0].clientX)
          var clickY = e.clientY || (e.touches && e.touches[0].clientY)
          if (clickX >= rect.left - 10 && clickX <= rect.right + 10 &&
              clickY >= rect.top - 10 && clickY <= rect.bottom + 10) {
            target = checkTarget
          } else {
            return
          }
        } else {
          return
        }
      } else {
        return
      }
    }

    while (target && target !== dragState.tocEl && !target.classList.contains('mv-toc-draggable')) {
      target = target.parentNode
    }
    if (!target || target === dragState.tocEl || !target.classList.contains('mv-toc-draggable')) return

    e.preventDefault()
    e.stopPropagation()

    dragState.draggedItem = target

    // 保存当前MD内容（用于后续计算移动）
    dragState.originalMd = cfg.getMarkdown()

    var allItems = Array.from(dragState.tocEl.querySelectorAll('.mv-toc-draggable'))
    for (var i = 0; i < allItems.length; i++) {
      var item = allItems[i]
      if (!item.hasAttribute('data-original-level')) {
        item.setAttribute('data-original-level', item.getAttribute('data-level'))
      }
    }

    dragState.draggedBlock = getHeadingBlock(target)
    dragState.initialClientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY
    dragState.initialClientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX
    dragState.hasMoved = false
    dragState.isDragging = true

    // 保存拖动块的原始信息（用于MD重排）
    dragState.draggedBlockInfo = {
      items: dragState.draggedBlock.map(function (item) {
        var link = item.querySelector('a[href^="#"]')
        return {
          element: item,
          title: link ? link.textContent.trim() : '',
          level: parseInt(item.getAttribute('data-original-level') || item.getAttribute('data-level'), 10)
        }
      })
    }

    // 按下即显示初始指示线：以被拖动元素自身为目标，保持原始级别，无需等待移动
    var initialDepth = parseInt(target.getAttribute('data-level'), 10)
    showDropIndicator(target, 'after', initialDepth, false)

    document.addEventListener('mousemove', onDragMove)
    document.addEventListener('mouseup', onDragEnd)
    document.addEventListener('touchmove', onDragMove, { passive: false })
    document.addEventListener('touchend', onDragEnd)
    document.addEventListener('touchcancel', onDragEnd)
  }

  function onDragEnd(e) {
    if (!dragState.isDragging) return
    e.preventDefault()
    e.stopPropagation()

    var clientY = e.type.startsWith('touch') ? e.changedTouches[0].clientY : e.clientY
    var clientX = e.type.startsWith('touch') ? e.changedTouches[0].clientX : e.clientX
    // 未发生有效拖动：仅结束拖拽态，不触发drop/快照/撤销状态
    if (!dragState.hasMoved) {
      // fall through to cleanup below
      clearDropStyles()
      document.body.style.cursor = ''

      document.removeEventListener('mousemove', onDragMove)
      document.removeEventListener('mouseup', onDragEnd)
      document.removeEventListener('touchmove', onDragMove)
      document.removeEventListener('touchend', onDragEnd)
      document.removeEventListener('touchcancel', onDragEnd)

      dragState.draggedItem = null
      dragState.draggedBlock = []
      dragState.isDragging = false
    dragState.hasMoved = false
      dragState.hasMoved = false
      dragState.currentTargetDepth = 0
      dragState.originalMd = null
      dragState.draggedBlockInfo = null
      return
    }

    // 松开位置不在TOC区域内：视为取消拖放，不就近吸附到最近可drop点
    var tocRect = dragState.tocEl.getBoundingClientRect()
    if (clientX < tocRect.left || clientX > tocRect.right || clientY < tocRect.top || clientY > tocRect.bottom) {
      clearDropStyles()
      document.body.style.cursor = ''

      document.removeEventListener('mousemove', onDragMove)
      document.removeEventListener('mouseup', onDragEnd)
      document.removeEventListener('touchmove', onDragMove)
      document.removeEventListener('touchend', onDragEnd)
      document.removeEventListener('touchcancel', onDragEnd)

      dragState.draggedItem = null
      dragState.draggedBlock = []
      dragState.isDragging = false
      dragState.hasMoved = false
      dragState.currentTargetDepth = 0
      dragState.originalMd = null
      dragState.draggedBlockInfo = null
      return
    }
    var dropInfo = getDropTarget(clientY)

    if (dropInfo && dragState.currentTargetEl === dropInfo.element && dragState.currentTargetDepth > 0) {
      // 直接使用 onDragMove 阶段缓存的深度值，确保与绿线提示完全一致
      var finalTargetDepth = dragState.currentTargetDepth

      if (canDrop(dropInfo.element, dropInfo.position, finalTargetDepth)) {
        try {
          performDrop(dropInfo.element, dropInfo.position, finalTargetDepth)
        } catch (error) {
          console.error('performDrop error:', error)
        }
      }
    }

    clearDropStyles()
    document.body.style.cursor = ''

    document.removeEventListener('mousemove', onDragMove)
    document.removeEventListener('mouseup', onDragEnd)
    document.removeEventListener('touchmove', onDragMove)
    document.removeEventListener('touchend', onDragEnd)
    document.removeEventListener('touchcancel', onDragEnd)

    dragState.draggedItem = null
    dragState.draggedBlock = []
    dragState.isDragging = false
    dragState.currentTargetDepth = 0
    dragState.originalMd = null
    dragState.draggedBlockInfo = null
  }

  // ===== MD文件解析（剪切-粘贴方式）=====

  // 判断一行是否是水平线（--- / *** / ___ 等写法）
  function isHorizontalRule(line) {
    return /^(\-{3,}|\*{3,}|_{3,})$/.test(line.trim())
  }

  // 构建MD索引
  // 关键设计：水平线归属到"下一个标题"的开头
  // 原因：--- 在实际文档中总是出现在两个同级标题之间，视觉上是"下一节"的前导分隔
  // 例：[## 章节A内容] [---] [## 章节B] → --- 归属章节B，随章节B一起移动
  function buildMdIndex(md) {
    var lines = String(md || '').split('\n')
    var headings = []

    // 第一步：找出所有标题的位置
    for (var i = 0; i < lines.length; i++) {
      var match = /^(#{1,6})\s+(.+?)\s*$/.exec(lines[i])
      if (match) {
        headings.push({
          level: match[1].length,
          title: match[2],
          lineIndex: i
        })
      }
    }

    // 第二步：计算每个标题的 section 范围
    // section.start：标题行（含标题前紧邻的水平线）
    // section.end：到下一个同级/上级标题前一行
    var sections = []
    for (var i = 0; i < headings.length; i++) {
      var h = headings[i]
      var headingLine = h.lineIndex

      // 向上扫描：找标题行之前紧邻的水平线
      // 规则：只要上方连续的非空行都是水平线，就归入本section
      // 通常只有一行 ---，但兼容多行的情况
      var start = headingLine
      for (var k = headingLine - 1; k >= 0; k--) {
        var prevLine = lines[k].trim()
        if (isHorizontalRule(prevLine)) {
          start = k  // 水平线归属到本section的开头
        } else if (prevLine === '') {
          continue   // 跳过空行继续向上找
        } else {
          break      // 碰到非水平线非空行，停止
        }
      }

      // 计算结束行：到下一个同级或上级标题的前一行
      var end = lines.length - 1
      for (var j = i + 1; j < headings.length; j++) {
        if (headings[j].level <= h.level) {
          // 结束于下一个标题的start之前
          // 注意：下一个标题的start可能已经包含了它前面的水平线
          // 所以我们结束于下一个标题的headingLine之前再往前找水平线
          var nextStart = headings[j].lineIndex
          // 往前跳过空行和水平线（这些已归属下一个section）
          for (var n = nextStart - 1; n >= headingLine; n--) {
            var nl = lines[n].trim()
            if (isHorizontalRule(nl) || nl === '') {
              nextStart = n
            } else {
              break
            }
          }
          end = nextStart - 1
          break
        }
      }

      sections.push({
        level: h.level,
        title: h.title,
        headingLine: headingLine, // 标题行本身（不含前导水平线）
        start: start,             // section起始（含前导水平线）
        end: end,
        headingIndex: i
      })
    }

    // 第三步：统计文档的分隔符使用风格
    // 用于重排后决定是否补齐缺失的水平线
    var separatorStyle = detectSeparatorStyle(lines, sections)

    return {
      lines: lines,
      headings: headings,
      sections: sections,
      separatorStyle: separatorStyle
    }
  }

  // 检测文档使用水平线的风格
  // 返回：{ used: bool, levels: Set<number>, char: string }
  // levels：哪些标题层级之间使用了水平线
  // char：使用的水平线字符（'---' / '***' / '___'）
  function detectSeparatorStyle(lines, sections) {
    var style = {
      used: false,
      levels: {},   // { 2: true, 3: true } 表示H2和H3之间有水平线
      char: '---'   // 默认使用 ---
    }

    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i]
      // 检查本section开头是否有水平线（start < headingLine说明有前导水平线）
      if (sec.start < sec.headingLine) {
        style.used = true
        style.levels[sec.level] = true

        // 记录使用的水平线字符
        for (var k = sec.start; k < sec.headingLine; k++) {
          if (isHorizontalRule(lines[k])) {
            style.char = lines[k].trim()
            break
          }
        }
      }
    }

    return style
  }

  // 重排后修复水平线
  // 场景：原本没有前导水平线的section（通常是某层级的第一个），
  //       移动到非第一位后，前面缺少水平线
  // 规则：只在"原文该层级使用了水平线"的前提下才补
  function fixSeparators(newLines, separatorStyle) {
    // 如果原文完全没有使用水平线，直接返回
    if (!separatorStyle.used) return newLines

    var result = []
    var i = 0

    while (i < newLines.length) {
      var line = newLines[i]
      var headingMatch = /^(#{1,6})\s+/.exec(line)

      if (headingMatch) {
        var level = headingMatch[1].length

        // 检查这个标题在原文中对应层级是否使用了水平线
        if (separatorStyle.levels[level]) {
          // 检查此标题前面（跳过空行后）是否已经有水平线
          var hasSeparator = false
          for (var k = result.length - 1; k >= 0; k--) {
            var prevLine = result[k].trim()
            if (isHorizontalRule(prevLine)) {
              hasSeparator = true
              break
            } else if (prevLine === '') {
              continue  // 跳过空行继续往前看
            } else {
              break     // 碰到实质内容，停止
            }
          }

          // 如果前面没有水平线，且前面有内容（不是文件开头），就补一个
          var hasContentBefore = result.some(function(l) { return l.trim() !== '' })
          if (!hasSeparator && hasContentBefore) {
            result.push(separatorStyle.char)
          }
        }
      }

      result.push(line)
      i++
    }

    return result
  }

  // 标准化标题用于匹配
  function normalizeTitleForMatch(title) {
    var decoded = String(title || '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')

    return decoded
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_~`]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
  }

  // 根据标题和级别找到对应的section
  function findSectionByTitleAndLevel(sections, title, level) {
    var titleNorm = normalizeTitleForMatch(title)

    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i]
      var secTitleNorm = normalizeTitleForMatch(sec.title)
      if (secTitleNorm === titleNorm && sec.level === level) {
        return sec
      }
    }

    // 宽松匹配
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i]
      var secTitleNorm = normalizeTitleForMatch(sec.title)
      if (secTitleNorm === titleNorm) {
        return sec
      }
    }

    return null
  }

  // 调整章节内所有标题的级别
  function adjustHeadingLevels(contentLines, levelDiff) {
    var result = []
    for (var i = 0; i < contentLines.length; i++) {
      var line = contentLines[i]
      var match = /^(#{1,6})(\s+.+)$/.exec(line)

      if (match) {
        var oldHashCount = match[1].length
        var newHashCount = oldHashCount + levelDiff
        newHashCount = Math.max(1, Math.min(6, newHashCount))
        result.push('#'.repeat(newHashCount) + match[2])
      } else {
        result.push(line)
      }
    }
    return result
  }

  // 核心：剪切-粘贴方式重排MD
  // 思路：找到被拖动块在MD中的位置，目标位置，然后重新连接各部分
  function reorderMarkdownByCutPaste(md, draggedBlockInfo, targetEl, position, targetDepth) {
    if (!md || !draggedBlockInfo || draggedBlockInfo.items.length === 0) return md

    var idx = buildMdIndex(md)
    var lines = idx.lines
    var sections = idx.sections
    var separatorStyle = idx.separatorStyle  // 原文分隔符风格

    // 找到被拖动块在原始MD中的位置
    var draggedSection = null
    var draggedSectionEnd = null

    var firstItem = draggedBlockInfo.items[0]
    draggedSection = findSectionByTitleAndLevel(sections, firstItem.title, firstItem.level)

    if (!draggedSection) {
      console.warn('⚠️ Cannot find dragged section:', firstItem.title)
      return md
    }

    // 找到被拖动块的结束位置（包含所有子标题）
    var maxEnd = draggedSection.end
    for (var i = 0; i < draggedBlockInfo.items.length; i++) {
      var item = draggedBlockInfo.items[i]
      var sec = findSectionByTitleAndLevel(sections, item.title, item.level)
      if (sec && sec.end > maxEnd) {
        maxEnd = sec.end
      }
    }
    draggedSectionEnd = maxEnd

    // 计算被拖动块的原始级别
    var draggedBlockOriginalLevel = firstItem.level

    // 找到目标位置对应的章节
    var targetLink = targetEl.querySelector('a[href^="#"]')
    var targetTitle = targetLink ? targetLink.textContent.trim() : ''
    var targetLevel = parseInt(targetEl.getAttribute('data-level'), 10)
    var targetSection = findSectionByTitleAndLevel(sections, targetTitle, targetLevel)

    if (!targetSection) {
      console.warn('⚠️ Cannot find target section:', targetTitle)
      return md
    }

    // 计算移动后的级别差
    var levelDiff = targetDepth - draggedBlockOriginalLevel

    var draggedStart = draggedSection.start
    var draggedEnd = draggedSectionEnd

    // 被拖动块的内容（调整级别后）
    var draggedContent = adjustHeadingLevels(
      lines.slice(draggedStart, draggedEnd + 1),
      levelDiff
    )

    // 确定插入点（在原始MD坐标中）
    // insertAfterLine = 被拖动块应该插入到此行之后
    var insertAfterLine
    if (position === 'before') {
      insertAfterLine = targetSection.start - 1
    } else {
      insertAfterLine = targetSection.end
    }

    var newLines = []

    if (draggedStart > insertAfterLine) {
      // ===== 向上移动 =====
      // 原始: [partA][目标区域][partB][被拖动块][partC]
      // 结果: [partA][被拖动块][目标区域][partB][partC]
      var partA = lines.slice(0, insertAfterLine + 1)      // 插入点之前
      var partB = lines.slice(insertAfterLine + 1, draggedStart)  // 中间（不含被拖动块）
      var partC = lines.slice(draggedEnd + 1)              // 被拖动块之后

      if (partA.length > 0) newLines = newLines.concat(partA)
      newLines = newLines.concat(draggedContent)
      if (partB.length > 0) newLines = newLines.concat(partB)
      if (partC.length > 0) newLines = newLines.concat(partC)

    } else {
      // ===== 向下移动 =====
      // 原始: [partA][被拖动块][partB][目标区域][partC]
      // 结果: [partA][partB][目标区域][被拖动块][partC]
      var partA = lines.slice(0, draggedStart)              // 被拖动块之前
      var partB = lines.slice(draggedEnd + 1, insertAfterLine + 1) // 中间（不含被拖动块）
      var partC = lines.slice(insertAfterLine + 1)          // 插入点之后

      if (partA.length > 0) newLines = newLines.concat(partA)
      if (partB.length > 0) newLines = newLines.concat(partB)
      newLines = newLines.concat(draggedContent)
      if (partC.length > 0) newLines = newLines.concat(partC)
    }

    // 修复水平线：补全因移动而缺失的分隔符
    // 只在原文该层级使用了水平线的情况下才补，完全尊重用户原始风格
    newLines = fixSeparators(newLines, separatorStyle)

    return newLines.join('\n')
  }

  // ===== DOM移动并更新级别 =====

  function performDrop(targetEl, position, targetDepth) {
    if (!dragState.tocEl || !dragState.originalMd) return

    // 计算级别调整量
    var oldLevel = parseInt(dragState.draggedBlock[0].getAttribute('data-level'), 10)
    var levelDiff = targetDepth - oldLevel

    // 第一步：移动DOM
    var fragment = document.createDocumentFragment()
    for (var i = 0; i < dragState.draggedBlock.length; i++) {
      fragment.appendChild(dragState.draggedBlock[i])
    }

    var referenceNode = null
    if (position === 'before') {
      referenceNode = targetEl
    } else {
      referenceNode = targetEl.nextElementSibling
    }

    dragState.tocEl.insertBefore(fragment, referenceNode)

    // 第二步：更新被拖拽块的级别
    for (var j = 0; j < dragState.draggedBlock.length; j++) {
      var item = dragState.draggedBlock[j]
      var currentLevel = parseInt(item.getAttribute('data-level'), 10)
      var newLevel = currentLevel + levelDiff

      item.setAttribute('data-level', newLevel)
      item.setAttribute('data-original-level', newLevel)

      var newIndent = (newLevel - 1) * 16
      item.style.paddingLeft = newIndent + 'px'

      var oldLines = item.querySelectorAll('.mv-level-line')
      for (var k = 0; k < oldLines.length; k++) {
        oldLines[k].remove()
      }

      for (var m = 1; m < newLevel; m++) {
        var line = document.createElement('span')
        line.className = 'mv-level-line'
        line.style.left = ((m - 1) * 16 + 8) + 'px'
        item.insertBefore(line, item.firstChild)
      }

      var handle = item.querySelector('.mv-drag-handle')
      if (handle) {
        var handleLeft = newIndent > 0 ? (newIndent - 12) : 2
        handle.style.left = handleLeft + 'px'
      }
    }

    // 第三步：重排MD文件（使用剪切-粘贴方式）
    var currentMd = dragState.originalMd
    var newMd = reorderMarkdownByCutPaste(
      currentMd,
      dragState.draggedBlockInfo,
      targetEl,
      position,
      targetDepth
    )

    if (newMd && newMd !== currentMd) {
      // 保存到历史
      saveSnapshot(currentMd)

      // 更新MD
      cfg.setMarkdown(newMd)
      cfg.setDirty(true)

      // 重新渲染
      if (typeof cfg.render === 'function') {
        cfg.render(newMd)
      }
    }
  }

  // ===== 初始化和销毁 =====

  function bindEvents() {
    if (!dragState.tocEl || dragState.bound) return

    dragState.tocEl.addEventListener('mousedown', onDragStart)
    dragState.tocEl.addEventListener('touchstart', onDragStart, { passive: false })
    dragState.tocEl.addEventListener('dragstart', function (e) {
      e.preventDefault()
    })

    dragState.bound = true
  }

  function unbindEvents() {
    if (!dragState.tocEl || !dragState.bound) return

    dragState.tocEl.removeEventListener('mousedown', onDragStart)
    dragState.tocEl.removeEventListener('touchstart', onDragStart)

    dragState.bound = false
  }

  // ===== 公开API =====

  MVTocDrag.init = function (userCfg) {
    cfg = Object.assign(cfg, userCfg || {})

    dragState.tocEl = cfg.getTocElement ? cfg.getTocElement() : null
    if (!dragState.tocEl) {
      console.warn('MVTocDrag: TOC element not found')
      return
    }

    bindEvents()
  }

  MVTocDrag.destroy = function () {
    unbindEvents()
    dragState.tocEl = null
    dragState.draggedItem = null
    dragState.draggedBlock = []
    dragState.isDragging = false
  }

  // 撤销
  MVTocDrag.undo = function () {
    var md = undo()
    if (md) {
      cfg.setMarkdown(md)
      cfg.setDirty(true)
      if (typeof cfg.render === 'function') {
        cfg.render(md)
      }
      cfg.onHistoryChange()
      return true
    }
    return false
  }

  // 重做
  MVTocDrag.redo = function () {
    var md = redo()
    if (md) {
      cfg.setMarkdown(md)
      cfg.setDirty(true)
      if (typeof cfg.render === 'function') {
        cfg.render(md)
      }
      cfg.onHistoryChange()
      return true
    }
    return false
  }

  // 检查状态
  MVTocDrag.canUndo = canUndo
  MVTocDrag.canRedo = canRedo

  // 清除历史（当外部加载新文档时调用）
  MVTocDrag.clearHistory = function () {
    historyState.undoStack = []
    historyState.redoStack = []
  }

  // 内部重排函数（保留兼容性）
  MVTocDrag.reorderMarkdown = function (md, tocOrder) {
    return md  // 暂不使用，通过performDrop内部处理
  }
})()