// Language toggle (KO / EN) + gallery lightbox. No dependencies.
(function () {
  var root = document.documentElement;

  function readSaved() {
    try { return localStorage.getItem('lang'); } catch (e) { return null; }
  }
  function save(lang) {
    try { localStorage.setItem('lang', lang); } catch (e) { /* private mode */ }
  }
  function pick() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'ko' || q === 'en') return q;
    var s = readSaved();
    if (s === 'ko' || s === 'en') return s;
    return 'ko';
  }
  function apply(lang) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    var t = document.querySelector('meta[name="title-' + lang + '"]');
    if (t) document.title = t.content;
    document.querySelectorAll('[data-alt-' + lang + ']').forEach(function (el) {
      el.alt = el.getAttribute('data-alt-' + lang);
    });
    document.querySelectorAll('.lang-toggle button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
  }

  apply(pick());
  document.querySelectorAll('.lang-toggle button').forEach(function (b) {
    b.addEventListener('click', function () {
      apply(b.dataset.lang);
      save(b.dataset.lang);
      var u = new URL(location.href);
      u.searchParams.delete('lang');
      history.replaceState(null, '', u);
    });
  });

  // ---------- lightbox ----------
  var box = document.getElementById('lightbox');
  if (!box) return;
  var img = box.querySelector('img');
  var cap = box.querySelector('figcaption');
  var items = Array.prototype.slice.call(document.querySelectorAll('.gallery button'));
  var idx = 0;
  var lastFocus = null;

  function captionOf(btn) {
    var lang = root.getAttribute('data-lang');
    var el = btn.querySelector('.cap [lang="' + lang + '"]');
    return el ? el.textContent : '';
  }
  function show(i) {
    idx = (i + items.length) % items.length;
    var b = items[idx];
    img.src = b.dataset.full;
    img.alt = b.querySelector('img').alt;
    cap.textContent = captionOf(b);
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.classList.add('open');
    box.querySelector('.lb-close').focus();
    document.body.style.overflow = 'hidden';
  }
  function close() {
    box.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
  });
})();
