// Apply the saved theme before React renders, so the page never flashes the wrong theme.
// A separate file (not inline) so the Content-Security-Policy can stay "script-src 'self'".
;(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('mk.theme') || '{}')
    var pref = (saved.state && saved.state.preference) || 'system'
    var dark =
      pref === 'dark' ||
      (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  } catch (e) {
    document.documentElement.dataset.theme = 'light'
  }
})()
