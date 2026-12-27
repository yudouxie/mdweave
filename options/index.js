
var origins = Origins()
var popup = Popup()

m.mount(document.querySelector('main'), {
  view: () => [
    origins.render(),
    popup.options(),
  ]
})

// static text in index.html
document.querySelectorAll('[data-i18n]').forEach((el) => {
  el.textContent = i18n(el.dataset.i18n)
})

// header menu
document.querySelector('.nav').addEventListener('click', (e) => {
  e.preventDefault()
  Array.from(document.querySelectorAll('.nav a')).forEach((link) => {
    link.classList.remove('active')
  })
  if (e.target.dataset.i18n === 'nav_origins') {
    document.querySelector('.m-origins').classList.remove('hidden')
    document.querySelector('.m-settings').classList.add('hidden')
    e.target.classList.add('active')
  }
  else if (e.target.dataset.i18n === 'nav_settings') {
    document.querySelector('.m-origins').classList.add('hidden')
    document.querySelector('.m-settings').classList.remove('hidden')
    e.target.classList.add('active')
  }
  else if (e.target.dataset.i18n === 'nav_help') {
    window.location = 'https://github.com/simov/markdown-viewer#table-of-contents'
  }
})
