// 页面上的小事：顶栏、深浅色、两处方格水波、复制核对命令、手机上复制这个页面的地址。
'use strict'
;(() => {
  const root = document.documentElement
  const query = new URLSearchParams(location.search)
  document.getElementById('theme').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  })
  const bar = document.getElementById('bar')
  addEventListener('scroll', () => bar.classList.toggle('scrolled', scrollY > 8), { passive: true })

  // 首屏：logo 落进中间的 2×2 格，落下那一刻从那里起第一圈波。
  const hero = mountGrid(document.getElementById('hero'), { icons: true })
  document.getElementById('mark').classList.add('drop')
  if (!query.has('noauto')) setTimeout(() => hero.ripple(2.5, hero.cols / 2 - 0.5), 430)

  // 应用窗口升上来以后，工具光标按顺序把这次运行搭出来（升的时候位置在变，先等它停稳）。
  const app = document.getElementById('app')
  if (root.classList.contains('building')) {
    app.addEventListener('animationend', () => window.buildSection?.(app), { once: true })
  }

  // 下载区第一次滚到时，从当前可见的按钮起波，触屏上是「复制链接」。
  const dl = document.getElementById('download')
  const link = document.getElementById('copy-link')
  const download = document.getElementById('dl-btn')
  const grid = mountGrid(dl)
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return
    io.disconnect()
    setTimeout(() => grid.rippleAt(link.getClientRects().length ? link : download), 250)
  }, { threshold: 0.45 }).observe(dl)

  // 剪贴板不让用（不是 https、浏览器拦了）时说一声，让人自己选。
  const copy = async (button, text, fallback) => {
    try {
      await navigator.clipboard.writeText(text)
      button.textContent = '复制好了'
      if (fallback) fallback.hidden = true
    } catch {
      button.textContent = '复制不了，请手动选'
      if (fallback) {
        fallback.textContent = text
        fallback.hidden = false
      }
    }
  }
  const cmd = document.getElementById('copy')
  cmd.addEventListener('click', () => copy(cmd, cmd.dataset.copy))
  link.addEventListener('click', () => copy(link, location.origin + location.pathname, document.getElementById('copy-address')))
})()

// 示例和实际会话无关。每次打开或切换时恢复初始状态。
;(() => {
  const dialog = document.getElementById('peek')
  const find = (selector) => dialog.querySelector(selector)
  const input = find('input')
  const suggestion = input.placeholder
  const fill = find('#fill')
  const send = find('#simulate')
  const feedback = find('#input-result')
  const memory = find('#memory-result')

  function resetInput() {
    input.value = ''
    input.placeholder = suggestion
    fill.hidden = false
    send.disabled = true
    feedback.textContent = ''
  }

  function selectPlan(id) {
    for (const state of find('[data-example="plan"] .sample').children) state.hidden = state.id !== id
  }

  function showExample(name) {
    for (const panel of dialog.querySelectorAll('[data-example]')) panel.hidden = panel.dataset.example !== name
    for (const button of dialog.querySelectorAll('[data-try]')) {
      button.setAttribute('aria-pressed', button.dataset.try === name)
    }
    selectPlan('proposal')
    memory.textContent = ''
    resetInput()
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    if (name === 'tab') input.focus()
  }
  for (const button of document.querySelectorAll('[data-try]')) {
    button.addEventListener('click', () => showExample(button.dataset.try))
  }
  find('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', resetInput)
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close()
  })

  find('#go').addEventListener('click', () => selectPlan('completed'))
  find('#refine').addEventListener('click', () => selectPlan('revised'))
  find('#same').addEventListener('click', () => {
    memory.textContent = '已带入 1 条记忆。这次的测试写在 tests/feed.rs。'
  })
  find('#other').addEventListener('click', () => {
    memory.textContent = '没有带入 blog 的约定。两个项目分别保存。'
  })

  function updateInput(message = '') {
    input.placeholder = '让 Agent 做点什么'
    fill.hidden = true
    send.disabled = !input.value.trim()
    feedback.textContent = message
  }
  fill.addEventListener('click', () => {
    input.value = suggestion
    updateInput('已填入，尚未发送。')
    input.focus()
  })
  input.addEventListener('input', () => updateInput())
  input.addEventListener('keydown', (e) => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    if (e.key === 'Tab' && !fill.hidden) {
      e.preventDefault()
      fill.click()
    } else if (e.key === 'Escape' && !fill.hidden) {
      // 第一次只忽略建议，之后交给浏览器关闭弹窗。
      e.preventDefault()
      updateInput('已忽略。')
    } else if (e.key === 'Enter') {
      e.preventDefault()
      send.click()
    }
  })
  send.addEventListener('click', () => {
    input.value = ''
    updateInput('模拟发送完成，内容只在本页显示。')
    input.focus()
  })
  find('#again').addEventListener('click', () => {
    resetInput()
    input.focus()
  })
})()
