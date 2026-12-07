// Light/dark theme for every page. Load it in <head> so the theme is set
// before the page paints. It follows the system setting until you press the
// ☾/☀ button in the top-right corner; that choice is then remembered.
(function () {
  var KEY = 'drill-theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function current() {
    return saved() || (media && media.matches ? 'dark' : 'light');
  }
  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀' : '☾';
      btn.title = btn.ariaLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    }
  }

  apply(current());
  if (media && media.addEventListener) {
    media.addEventListener('change', function () { if (!saved()) apply(current()); });
  }

  var D = 'html[data-theme=dark]';
  var css = [
    D + ' {',
    '  color-scheme: dark;',
    '  --bg: #16171a; --card: #1f2126; --ink: #e6e6e6; --muted: #9ca3af;',
    '  --line: #34373e; --accent: #e8836f;',
    '  --ok: #6fcf9c; --ok-bg: #173325; --bad: #f2867b; --bad-bg: #3b1d1a;',
    '}',
    D + ' .card { box-shadow: none; }',
    D + ' input[type=text] { background: var(--card); color: var(--ink); }',
    D + ' input[type=text]:read-only { background: #272a30; }',
    D + ' .set-card.selected { background: rgba(232,131,111,.10); }',
    D + ' button.primary, ' + D + ' .seg label:has(input:checked), ' + D + ' .mic-btn.listening {',
    '  background: #c4523d; border-color: #c4523d; color: #fff;',
    '}',
    D + ' .gw { border-bottom-color: #6b625a; }',
    D + ' .gw:hover { border-bottom-color: var(--accent); }',
    D + ' .gw:hover::after { color: #16171a; }',
    D + ' .tag, ' + D + ' .tag.polite { background: #3a2f14; color: #f3c97a; }',
    D + ' .tag.casual { background: #23274a; color: #b8c0ff; }',
    D + ' mark.adv { background: #5a4712; }',
    D + ' input[type=checkbox], ' + D + ' input[type=radio] { accent-color: #c4523d; }',
    '#theme-toggle {',
    '  position: absolute; top: 12px; right: 12px; z-index: 20;',
    '  width: 36px; height: 36px; border-radius: 50%; cursor: pointer;',
    '  font-size: 17px; line-height: 1; padding: 0;',
    '  background: var(--card, #fff); color: var(--ink, #222);',
    '  border: 1px solid var(--line, #ddd);',
    '}',
    '#theme-toggle:hover { border-color: var(--accent, #b4432f); }',
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function addButton() {
    var btn = document.createElement('button');
    btn.id = 'theme-toggle';
    btn.type = 'button';
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch (e) {}
      apply(next);
    });
    document.body.appendChild(btn);
    apply(current());
  }
  if (document.body) addButton();
  else document.addEventListener('DOMContentLoaded', addButton);
})();
