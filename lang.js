// English / Hebrew switch shared by all the pages (index.html, a/, join/, links/).
// When you change this file, also change the ?v= number where the pages load it:
// the web host caches .js files for a week.
//
// How the two languages are written in the pages:
//   Text:        <span class="l-en">Hello</span><span class="l-he">שלום</span>   (CSS shows one of them)
//   Attributes:  <img alt="Our shul" data-he-alt="בית הכנסת שלנו">               (swapped below)
//   Title etc.:  <title data-he-text="...">                                       (swapped below)
// When you change an English text, change the Hebrew next to it as well.
//
// Which language opens: ?lang=he or ?lang=en in the link, then the visitor's last choice,
// then the language of their phone or computer. The /he/ links always open in Hebrew.
(function () {
  var root = document.documentElement, KEY = 'ky-lang', listeners = [];
  function ok(l) { return l === 'he' || l === 'en' ? l : null; }
  function stored() { try { return ok(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function remember(l) { try { localStorage.setItem(KEY, l); } catch (e) {} }

  var asked = ok(new URLSearchParams(location.search).get('lang'));
  if (asked) remember(asked);
  var lang = asked || stored() || (/^(he|iw)\b/i.test(navigator.language || '') ? 'he' : 'en');
  root.lang = lang; root.dir = lang === 'he' ? 'rtl' : 'ltr';

  // Swap one attribute (or the text) of an element, keeping the English in data-en-*.
  function swap(el, what) {
    var he = el.getAttribute('data-he-' + what), en = el.getAttribute('data-en-' + what);
    if (en === null) {
      en = (what === 'text' ? el.textContent : el.getAttribute(what)) || '';
      el.setAttribute('data-en-' + what, en);
    }
    var v = lang === 'he' ? he : en;
    if (what === 'text') el.textContent = v; else el.setAttribute(what, v);
  }
  var KINDS = ['text', 'alt', 'placeholder', 'href', 'aria-label'];
  function apply() {
    root.lang = lang; root.dir = lang === 'he' ? 'rtl' : 'ltr';
    KINDS.forEach(function (k) {
      document.querySelectorAll('[data-he-' + k + ']').forEach(function (el) { swap(el, k); });
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
  }
  function set(l) {
    lang = l; remember(l);
    // Keep the choice in the address, so a copied link opens in the same language.
    try {
      var u = new URL(location.href); u.searchParams.set('lang', l);
      history.replaceState(null, '', u.href);
    } catch (e) {}
    apply();
    listeners.forEach(function (f) { f(l); });
  }

  window.KYLang = {
    get: function () { return lang; },
    // Both languages as HTML; the CSS shows the right one. Escape any names you put inside.
    bi: function (en, he) { return '<span class="l-en">' + en + '</span><span class="l-he">' + he + '</span>'; },
    // Set a text (what = 'text') or an attribute in both languages.
    put: function (el, what, en, he) { el.setAttribute('data-en-' + what, en); el.setAttribute('data-he-' + what, he); swap(el, what); },
    onChange: function (f) { listeners.push(f); }
  };
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lang button');
    if (b) set(b.getAttribute('data-lang'));
  });
})();
