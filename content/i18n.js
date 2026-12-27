
// 界面文字，按浏览器语言取自 /_locales；没有对应条目时返回 fallback（默认为 key）
var i18n = (key, subs, fallback) =>
  chrome.i18n.getMessage(key, subs) || (fallback === undefined ? key : fallback)
