/* Hanwen Liu — homepage behaviour: theme toggle, phone menu, page index (section highlighting),
   email tooltip, BibTeX toggles, enlarged figures. Plain script, no dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- theme: system -> light -> dark ---------- */
  var ORDER = ['system', 'light', 'dark'];
  var media = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme(setting) {
    var dark = setting === 'dark' || (setting === 'system' && media && media.matches);
    root.classList.remove('light', 'dark'); root.classList.add(dark ? 'dark' : 'light');
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.setAttribute('data-theme-setting', setting);
    var b = $('#theme-toggle'); if (b) b.setAttribute('aria-label', 'Theme: ' + setting + '. Click to change.');
    var bar = $('meta[name="theme-color"]'); if (bar) bar.setAttribute('content', dark ? '#0f172a' : '#fefffe');   // the browser's own bar (phones)
  }
  function currentSetting() { return root.getAttribute('data-theme-setting') || 'system'; }
  var themeBtn = $('#theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = ORDER[(ORDER.indexOf(currentSetting()) + 1) % ORDER.length];
    try { localStorage.setItem('theme', next); } catch (e) {}
    applyTheme(next);
  });
  if (media && media.addEventListener) media.addEventListener('change', function () { if (currentSetting() === 'system') applyTheme('system'); });
  applyTheme(currentSetting());
  /* paper is white: a page shown in the dark theme is printed in the light one */
  var printed = false;
  window.addEventListener('beforeprint', function () {
    if (!root.classList.contains('dark')) return;
    printed = true; root.classList.remove('dark'); root.classList.add('light'); root.setAttribute('data-theme', 'light');
  });
  window.addEventListener('afterprint', function () { if (printed) { printed = false; applyTheme(currentSetting()); } });

  /* ---------- navigation ---------- */
  var nav = $('#nav'), links = $('#nav-links'), menuBtn = $('#menu-toggle');
  function onScroll() { if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function closeMenu() { if (!links) return; links.classList.remove('is-open'); if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu'); } }
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () {
      var open = !links.classList.contains('is-open');
      links.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    // a tap outside the open menu closes it
    document.addEventListener('click', function (e) { if (links.classList.contains('is-open') && !e.target.closest('#nav')) closeMenu(); });
  }
  /* highlight the section currently in view */
  var navLinks = $$('[data-spy] a[href^="#"]'), seenIds = {};
  var sections = navLinks.map(function (a) { return a.getAttribute('href').slice(1); })
    .filter(function (id) { return seenIds[id] ? false : (seenIds[id] = true); })
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var toc = $('.toc'), tocMark = $('.toc__mark');
  var locked = null;                       // a section the visitor just chose; holds until they scroll by hand
  var settled = false, settleTimer = 0;    // the scroll started by that choice has ended
  var lastScroll = 0;                      // time of the latest scroll event
  var shown = null, spyFrame = 0;
  function spy(force) {
    // The reading line sits just under the nav. Over the last screenful it slides down to the bottom
    // of the window, so the short sections at the end of the page each get their turn.
    var vh = window.innerHeight, top = (nav ? nav.offsetHeight : 0) + 40;
    var max = Math.max(1, document.documentElement.scrollHeight - vh);
    var k = Math.min(1, Math.max(0, (window.scrollY - (max - vh)) / vh));
    var line = window.scrollY + top + k * (vh - top), active = sections[0];
    for (var i = 0; i < sections.length; i++) if (sections[i].getBoundingClientRect().top + window.scrollY <= line) active = sections[i];
    if (locked) active = locked;
    if (active === shown && force !== true) return;          // nothing to change: no writes, no extra layout
    shown = active;
    var y = null;
    navLinks.forEach(function (a) {
      var on = !!active && a.getAttribute('href') === '#' + active.id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      if (on && toc && tocMark && toc.contains(a)) y = a;
    });
    if (y) toc.style.setProperty('--toc-y', (y.offsetTop + (y.offsetHeight - tocMark.offsetHeight) / 2) + 'px');
  }
  function spySoon() { if (!spyFrame) spyFrame = requestAnimationFrame(function () { spyFrame = 0; spy(); }); }
  function spyNow() { spy(true); }
  function unlock() { if (locked) { locked = null; spySoon(); } }
  function lockTo(el) {
    locked = el; settled = false;
    clearTimeout(settleTimer); settleTimer = setTimeout(settle, 1500);
    spyNow();
  }
  // The scroll that the choice started is over ('scrollend', or no scroll event for a while where that event is not
  // known). If the page came to rest somewhere else, with the chosen section out of view, the mark goes by position.
  function settle(now) {
    if (!locked) return;
    if (now !== true && Date.now() - lastScroll < 200) { clearTimeout(settleTimer); settleTimer = setTimeout(settle, 300); return; }
    settled = true;
    var r = locked.getBoundingClientRect();
    if (r.bottom <= (nav ? nav.offsetHeight : 0) || r.top >= window.innerHeight) unlock();
  }
  // The address names a section (the page was opened at …#education, or back / forward led there): mark that one.
  // Any other address (no hash, a paper, …) hands the mark back to the position on the page.
  function lockFromHash() {
    var id = location.hash.slice(1), el = null;
    try { el = id ? document.getElementById(decodeURIComponent(id)) : null; } catch (e) { /* a malformed hash */ }
    if (el && sections.indexOf(el) >= 0) lockTo(el); else unlock();
  }
  navLinks.forEach(function (a) {
    a.addEventListener('click', function () { var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) lockTo(el); });
  });
  // The lock ends when the visitor scrolls by hand: wheel, touch, the keys that scroll; the scrollbar (a scroll that
  // begins after the chosen section has been reached); or another link within the page.
  var SCROLL_KEYS = { ArrowUp: 1, ArrowDown: 1, PageUp: 1, PageDown: 1, Home: 1, End: 1, ' ': 1, Spacebar: 1 };
  ['wheel', 'touchmove'].forEach(function (ev) { window.addEventListener(ev, unlock, { passive: true }); });
  window.addEventListener('keydown', function (e) { if (SCROLL_KEYS[e.key]) unlock(); }, { passive: true });
  window.addEventListener('scrollend', function () { if (locked) { clearTimeout(settleTimer); settle(true); } });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && navLinks.indexOf(a) < 0) unlock();
  });
  if (sections.length) {
    window.addEventListener('scroll', function () { lastScroll = Date.now(); if (locked && settled) locked = null; spySoon(); }, { passive: true });
    window.addEventListener('resize', spyNow); window.addEventListener('load', spyNow);
    window.addEventListener('hashchange', lockFromHash);
    spyNow(); lockFromHash();
  }


  /* ---------- sidebar: stick below the nav, or, when it is taller than the window, stick by its bottom ---------- */
  var side = $('.profile__sticky');
  if (side) {
    var photo = $('.profile__photo', side);
    var fitSide = function () {
      side.style.removeProperty('--photo');                  // back to the size the style sheet works out
      var navH = nav ? nav.offsetHeight : 0, vh = window.innerHeight, h = side.offsetHeight;
      var top = navH + 24;                                   // it fits: sit just under the nav
      var over = h + top + 24 - vh;                         // 24 px stay free under the column
      if (over > 0 && photo && getComputedStyle(side).position === 'sticky') {
        // A little too tall (a line that wrapped, one more link…): the photo gives way first, down to 10rem.
        var size = photo.offsetHeight, least = 10 * parseFloat(getComputedStyle(document.documentElement).fontSize);
        if (size - over >= least) { side.style.setProperty('--photo', Math.floor(size - over) + 'px'); h = side.offsetHeight; }
      }
      if (h + top + 24 > vh) {
        // Taller than the window: let the upper blocks scroll away under the nav and keep the
        // rest in view, cutting between blocks (photo, name, links…) instead of through one.
        var base = side.getBoundingClientRect().top, best = null;
        $$('.profile__name, .links, .side-row', side).some(function (el) {
          var o = el.getBoundingClientRect().top - base;
          if (h - o + navH + 32 <= vh) { best = o; return true; }
          return false;
        });
        top = best == null ? vh - h - 16 : navH + 16 - best;
      }
      side.style.setProperty('--side-top', Math.round(top) + 'px');
    };
    fitSide(); window.addEventListener('resize', fitSide);
    if ('ResizeObserver' in window) new ResizeObserver(fitSide).observe(side);
    window.addEventListener('load', fitSide);

    /* a block that is completely under the nav fades out (see .is-tucked in site.css) */
    if ('IntersectionObserver' in window) {
      var tuckIO = null, tuckNav = -1;
      var watchTuck = function () {
        var n = nav ? nav.offsetHeight : 0;
        if (n === tuckNav) return;
        tuckNav = n; if (tuckIO) tuckIO.disconnect();
        tuckIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            e.target.classList.toggle('is-tucked', !e.isIntersecting && e.boundingClientRect.top < n);
          });
        }, { rootMargin: '-' + n + 'px 0px 0px 0px' });
        Array.prototype.forEach.call(side.children, function (el) { tuckIO.observe(el); });
      };
      watchTuck(); window.addEventListener('resize', watchTuck);
    }
  }

  /* ---------- email: the link is a plain mailto; here a click shows the address and a "Send email" button instead
     (hover to peek, click to pin) ---------- */
  var emailBtn = $('#email-btn'), tip = $('#email-tip');
  if (emailBtn && tip) {
    var pinned = false, wrap = emailBtn.parentElement, timer = 0;
    var show = function (on) { tip.hidden = !on; emailBtn.setAttribute('aria-expanded', String(on)); };
    emailBtn.setAttribute('aria-controls', 'email-tip'); show(false);      // said only once the link really opens something
    wrap.addEventListener('mouseenter', function () { clearTimeout(timer); show(true); });
    wrap.addEventListener('mouseleave', function () { if (!pinned) timer = setTimeout(function () { show(false); }, 150); });
    emailBtn.addEventListener('click', function (e) { e.preventDefault(); pinned = !pinned; show(pinned); });
    document.addEventListener('click', function (e) { if (pinned && !wrap.contains(e.target)) { pinned = false; show(false); } });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (tip.contains(document.activeElement)) emailBtn.focus();        // the focus must not be left on a hidden button
      pinned = false; show(false);
    });
  }

  /* ---------- BibTeX: toggle and copy ---------- */
  $$('[data-bib]').forEach(function (btn) {
    var box = document.getElementById(btn.getAttribute('data-bib'));
    if (!box) return;
    btn.addEventListener('click', function () {
      var open = box.hidden; box.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    });
    var copy = $('.bib__copy', box), pre = $('pre', box);
    if (copy && pre) copy.addEventListener('click', function () {
      var done = function (ok) {
        copy.textContent = ok ? 'Copied' : 'Press Ctrl/Cmd+C';
        if (ok) document.dispatchEvent(new CustomEvent('site:copied-bibtex'));
        setTimeout(function () { copy.textContent = 'Copy'; }, 1600);
      };
      var text = pre.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { selectText(pre); done(false); });
      else { selectText(pre); done(false); }
    });
  });

  /* ---------- enlarged figure / photo: links marked data-zoom open in a dialog ---------- */
  var box = null;
  function lightbox() {
    if (box) return box;
    box = document.createElement('dialog'); box.className = 'lightbox'; box.setAttribute('aria-label', 'Enlarged figure');
    box.innerHTML = '<div class="lightbox__inner"><img alt=""><p class="lightbox__cap"></p></div>' +
      '<button class="lightbox__close" type="button" aria-label="Close">&times;</button>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('.lightbox__close')) box.close(); });
    return box;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-zoom]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var d = lightbox();
    if (!d.showModal) return;                              // very old browsers: just follow the link
    e.preventDefault();
    var img = $('img', d), cap = $('.lightbox__cap', d), thumb = $('img', a), text = a.getAttribute('data-caption') || '';
    img.src = a.getAttribute('href'); img.alt = thumb ? thumb.alt : '';
    cap.textContent = text; cap.hidden = !text;
    d.showModal();
  });

  function selectText(el) { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
})();
