var Popup = () => {

  var state = {
    compiler: '',
    options: {},
    content: {},
    theme: '',
    themes: {},
    _themes: [
      'github',
      'github-dark',
      // 'air',
      'almond',
      'awsm',
      'axist',
      'bamboo',
      'bullframe',
      'holiday',
      'kacit',
      'latex',
      'marx',
      'mini',
      'modest',
      'new',
      'no-class',
      'pico',
      'retro',
      'sakura',
      'sakura-vader',
      'semantic',
      'simple',
      // 'splendor',
      'style-sans',
      'style-serif',
      'stylize',
      'superstylin',
      'tacit',
      'vanilla',
      'water',
      'water-dark',
      'writ',
      'custom',
    ],
    _width: [
      'auto',
      'full',
      'wide',
      'large',
      'medium',
      'small',
      'tiny',
    ],
    raw: false,
    tab: '',
    tabs: ['theme', 'compiler', 'content'],
    compilers: [],
    description: {
      themes: {},
      compiler: {},
      // 键名即选项名，文字见 _locales 的 content_*
      content: Object.fromEntries(
        ['autoreload', 'emoji', 'toc', 'mathjax', 'mermaid', 'syntax', 'edit']
          .map((key) => [key, i18n('content_' + key + '_tip')])
      ),
    },
    settings: {},

    // NEW: filter per tab (kept in memory + localStorage)
    filter: {
      compiler: '',
      content: '',
    },
  }

  var events = {
    tab: (e) => {
      state.tab = e.target.hash.replace('#tab-', '')
      localStorage.setItem('tab', state.tab)
      return false
    },

    filter: (which) => (e) => {
      state.filter[which] = e.target.value || ''
      localStorage.setItem('filter.' + which, state.filter[which])
    },

    clearFilter: (which) => () => {
      state.filter[which] = ''
      localStorage.setItem('filter.' + which, '')
    },

    compiler: {
      name: (e) => {
        state.compiler = state.compilers[e.target.selectedIndex]
        chrome.runtime.sendMessage({
          message: 'popup.compiler.name',
          compiler: state.compiler,
        }, () => {
          chrome.runtime.sendMessage({message: 'popup'}, init)
        })
      },
      options: (e) => {
        state.options[e.target.name] = !state.options[e.target.name]
        chrome.runtime.sendMessage({
          message: 'popup.compiler.options',
          compiler: state.compiler,
          options: state.options,
        })
      }
    },

    content: (e) => {
      state.content[e.target.name] = !state.content[e.target.name]
      chrome.runtime.sendMessage({
        message: 'popup.content',
        content: state.content,
      })
    },

    themes: (e) => {
      state.themes.width = state._width[e.target.selectedIndex]
      chrome.runtime.sendMessage({
        message: 'popup.themes',
        themes: state.themes,
      })
    },

    theme: (e) => {
      state.theme = state._themes[e.target.selectedIndex]
      chrome.runtime.sendMessage({
        message: 'popup.theme',
        theme: state.theme
      })
    },

    raw: () => {
      state.raw = !state.raw
      chrome.runtime.sendMessage({
        message: 'popup.raw',
        raw: state.raw
      })
    },

    defaults: () => {
      chrome.runtime.sendMessage({
        message: 'popup.defaults'
      }, () => {
        chrome.runtime.sendMessage({message: 'popup'}, init)
        localStorage.removeItem('tab')
        state._tabs.activeTabIndex = 0
      })
    },

    advanced: () => {
      // keep original behavior
      chrome.runtime.sendMessage({message: 'popup.advanced'})
    }
  }

  var init = (res) => {
    state.compiler = res.compiler
    state.options = res.options
    state.content = res.content
    state.theme = res.theme
    state.themes = res.themes

    state.raw = res.raw
    state.tab = localStorage.getItem('tab') || 'theme'
    state.compilers = res.compilers
    state.description.compiler = Object.fromEntries(
      Object.entries(res.description).map(([key, text]) =>
        [key, i18n(`compiler_${res.compiler.replace(/-/g, '_')}_${key}`, [], text)])
    )

    state.settings = res.settings
    document.querySelector('body').classList.add(state.settings.theme)

    // NEW: restore filters
    state.filter.compiler = localStorage.getItem('filter.compiler') || ''
    state.filter.content = localStorage.getItem('filter.content') || ''

    m.redraw()
  }

  chrome.runtime.sendMessage({message: 'popup'}, init)

  var oncreate = {
    ripple: (vnode) => {
      mdc.ripple.MDCRipple.attachTo(vnode.dom)
    },
    tabs: (vnode) => {
      state._tabs = mdc.tabs.MDCTabBar.attachTo(vnode.dom)
      setTimeout(() => {
        state._tabs.activeTabIndex = state.tabs.indexOf(state.tab)
      }, 250)
    }
  }

  var onupdate = (tab, key) => (vnode) => {
    var value = tab === 'compiler' ? state.options[key]
      : tab === 'content' ? state.content[key]
      : null

    if (vnode.dom.classList.contains('is-checked') !== value) {
      vnode.dom.classList.toggle('is-checked')
    }
  }

  function normalize(s) {
    return String(s || '').trim().toLowerCase()
  }

  function matchFilter(key, hint, filter) {
    const f = normalize(filter)
    if (!f) return true
    const k = normalize(key)
    const h = normalize(hint)
    return k.includes(f) || h.includes(f)
  }

  function renderFilter(which, countShown, countAll) {
    return m('.m-filter',
      m('div.m-filter-row',
        m('input.m-filter-input', {
          type: 'text',
          placeholder: i18n('searchOptions'),
          value: state.filter[which],
          oninput: events.filter(which),
        }),
        m('button.m-filter-clear', {
          onclick: events.clearFilter(which),
          disabled: !state.filter[which],
          title: i18n('clear')
        }, '×')
      ),
      m('div.m-filter-meta',
        countShown + ' / ' + countAll
      )
    )
  }

  var render = () =>
    m('#popup',

      // header row: Raw + Defaults
      m('.m-topbar',
        m('button.mdc-button mdc-button--raised m-button', {
          oncreate: oncreate.ripple,
          onclick: events.raw
        }, (state.raw ? 'Html' : 'Markdown')),
        m('button.mdc-button mdc-button--raised m-button', {
          oncreate: oncreate.ripple,
          onclick: events.defaults
        }, i18n('defaults'))
      ),

      // tabs
      m('nav.mdc-tab-bar m-tabs', {
        oncreate: oncreate.tabs,
        onclick: events.tab
      },
        state.tabs.map((tab) =>
          m('a.mdc-tab', { href: '#tab-' + tab }, i18n('tab_' + tab))
        ),
        m('span.mdc-tab-bar__indicator')
      ),

      m('.m-panels',

        // theme
        m('.m-panel', { class: state.tab === 'theme' ? 'is-active' : '' },
          m('select.mdc-elevation--z2 m-select', { onchange: events.theme },
            state._themes.map((theme) => m('option', { selected: state.theme === theme }, theme === 'custom' ? i18n('customThemeOption') : theme))
          ),
          m('select.mdc-elevation--z2 m-select', { onchange: events.themes },
            state._width.map((width) =>
              m('option', { selected: state.themes.width === width }, i18n('width_' + width))
            )
          ),
        ),

        // compiler
        m('.m-panel', { class: state.tab === 'compiler' ? 'is-active' : '' },
          m('select.mdc-elevation--z2 m-select', { onchange: events.compiler.name },
            state.compilers.map((name) => m('option', { selected: state.compiler === name }, name))
          ),

          (() => {
            const keysAll = Object.keys(state.options).filter((k) => typeof state.options[k] === 'boolean')
            const keysShown = keysAll.filter((k) => matchFilter(k, state.description.compiler[k], state.filter.compiler))

            return [
              renderFilter('compiler', keysShown.length, keysAll.length),
              m('.scroll', {
                class: keysShown.length > 8 ? 'max' : ''
              },
                keysShown.map((key) =>
                  m('label.mdc-switch m-switch', {
                    onupdate: onupdate('compiler', key),
                    title: state.description.compiler[key]
                  },
                    m('input.mdc-switch__native-control', {
                      type: 'checkbox',
                      name: key,
                      checked: state.options[key],
                      onchange: events.compiler.options
                    }),
                    m('.mdc-switch__background', m('.mdc-switch__knob')),
                    m('span.mdc-switch-label', key)
                  )
                )
              )
            ]
          })()
        ),

        // content
        m('.m-panel', { class: state.tab === 'content' ? 'is-active' : '' },
          (() => {
            const keysAll = Object.keys(state.content)
            const keysShown = keysAll.filter((k) => matchFilter(k + ' ' + i18n('content_' + k), state.description.content[k], state.filter.content))

            return [
              renderFilter('content', keysShown.length, keysAll.length),
              m('.scroll', { class: keysShown.length > 10 ? 'max' : '' },
                keysShown.map((key) =>
                  m('label.mdc-switch m-switch', {
                    onupdate: onupdate('content', key),
                    title: state.description.content[key]
                  },
                    m('input.mdc-switch__native-control', {
                      type: 'checkbox',
                      name: key,
                      checked: state.content[key],
                      onchange: events.content
                    }),
                    m('.mdc-switch__background', m('.mdc-switch__knob')),
                    m('span.mdc-switch-label', i18n('content_' + key, [], key))
                  )
                )
              )
            ]
          })()
        )
      ),

      // footer (replaces big Advanced button)
      m('.m-footer',
        m('a.m-footer-link', { href: '#', onclick: (e) => { e.preventDefault(); events.advanced() } }, i18n('advancedOptions')),
        m('span.m-footer-dot', '•'),
        m('span.m-footer-hint', i18n('optionsPreserved'))
      )
    )

  var options = () =>
    m('.row m-settings hidden',
      m('.col-xxl-4.col-xl-4.col-lg-6.col-md-6.col-sm-12',
        m('h3', i18n('themeTitle')),
        m('.bs-callout m-theme',
          m('.row',
            m('.col-xxl-6.col-xl-6.col-lg-6.col-md-6.col-sm-12',
              m('span.m-label', i18n('contentTheme'))
            ),
            m('.col-xxl-6.col-xl-6.col-lg-6.col-md-6.col-sm-12',
              m('select.mdc-elevation--z2 m-select', { onchange: events.theme },
                state._themes.map((theme) =>
                  m('option', {selected: state.theme === theme}, theme === 'custom' ? i18n('customThemeOption') : theme)
                )
              )
            ),
          ),
          m('.row',
            m('.col-xxl-6.col-xl-6.col-lg-6.col-md-6.col-sm-12',
              m('span.m-label', i18n('contentWidth'))
            ),
            m('.col-xxl-6.col-xl-6.col-lg-6.col-md-6.col-sm-12',
              m('select.mdc-elevation--z2 m-select', { onchange: events.themes },
                state._width.map((width) =>
                  m('option', { selected: state.themes.width === width }, i18n('width_' + width))
                )
              )
            ),
          ),
          settings.render()
        ),
        state.theme === 'custom' &&
        custom.render()
      ),

      m('.col-xxl-4.col-xl-4.col-lg-6.col-md-6.col-sm-12',
        m('h3', i18n('compilerTitle')),
        m('.bs-callout m-compiler',
          m('select.mdc-elevation--z2 m-select', { onchange: events.compiler.name },
            state.compilers.map((name) =>
              m('option', {selected: state.compiler === name}, name)
            )
          ),
          m('.scroll', {
            class: Object.keys(state.options)
              .filter((key) => typeof state.options[key] === 'boolean')
              .length > 8 ? 'max' : ''
          },
            Object.keys(state.options)
              .filter((key) => typeof state.options[key] === 'boolean')
              .map((key) =>
                m('label.mdc-switch m-switch', {
                  onupdate: onupdate('compiler', key),
                  title: state.description.compiler[key]
                },
                  m('input.mdc-switch__native-control', {
                    type: 'checkbox',
                    name: key,
                    checked: state.options[key],
                    onchange: events.compiler.options
                  }),
                  m('.mdc-switch__background', m('.mdc-switch__knob')),
                  m('span.mdc-switch-label', key)
                )
              )
          )
        ),
      ),

      m('.col-xxl-4.col-xl-4.col-lg-6.col-md-6.col-sm-12',
        m('h3', i18n('contentTitle')),
        m('.bs-callout m-content',
          m('.scroll',
            Object.keys(state.content).map((key) =>
              m('label.mdc-switch m-switch', {
                onupdate: onupdate('content', key),
                title: state.description.content[key]
              },
                m('input.mdc-switch__native-control', {
                  type: 'checkbox',
                  name: key,
                  checked: state.content[key],
                  onchange: events.content
                }),
                m('.mdc-switch__background', m('.mdc-switch__knob')),
                m('span.mdc-switch-label', i18n('content_' + key, [], key))
              )
            )
          )
        ),
      ),
    )

  return {state, render, options}
}

if (document.querySelector('.is-popup')) {
  var popup = Popup()
  m.mount(document.querySelector('body'), {
    view: (vnode) => popup.render()
  })
}
else {
  var settings = Settings()
  var custom = Custom()
}
