/* Off duty page: sticker animations, the badminton rally counter, and the photo wall
   (a sticker filters the photos of its hobby once there are some). No globals, no storage. */
(function () {
  'use strict';
  var PLAY = { badminton: 1300, games: 1400, food: 1500, anime: 1600 };          // animation length, ms
  var SAY = { badminton: 'Nice shot!', games: 'One more game?', food: "I'm hungry too…", anime: 'Next episode!' };

  function start() {
    var page = document.querySelector('.od');
    if (!page) return;
    var gallery = page.querySelector('.gallery'), empty = page.querySelector('.gallery__empty');
    var shots = gallery ? Array.prototype.slice.call(gallery.querySelectorAll('.shot')) : [];
    if (empty) empty.hidden = shots.length > 0;                                   // for browsers without :has()

    var filter = null, bar = null;
    function applyFilter(key) {
      filter = key;
      shots.forEach(function (f) { f.hidden = !!key && f.getAttribute('data-hobby') !== key; });
      Array.prototype.forEach.call(page.querySelectorAll('.od-card'), function (c) { c.classList.toggle('is-on', !!key && c.getAttribute('data-card') === key); });
      if (!bar && key) {
        bar = document.createElement('p'); bar.className = 'gallery__filter';
        bar.innerHTML = '<span></span> <button type="button">Show all</button>';
        bar.querySelector('button').addEventListener('click', function () { applyFilter(null); });
        gallery.parentNode.insertBefore(bar, gallery);
      }
      if (bar) {
        bar.hidden = !key;
        if (key) bar.firstChild.textContent = 'Showing: ' + ((page.querySelector('.od-card[data-card="' + key + '"] .od-card__title') || {}).textContent || key) + '.';
      }
    }

    var rally = 0, rallyT = 0, rallyEl = page.querySelector('[data-rally]');
    Array.prototype.forEach.call(page.querySelectorAll('.hobby[data-hobby]'), function (btn) {
      var key = btn.getAttribute('data-hobby'), t = 0;
      btn.addEventListener('click', function () {
        clearTimeout(t);
        btn.classList.remove('is-play'); void btn.offsetWidth;                    // restart on a repeat click
        btn.classList.add('is-play');
        t = setTimeout(function () { btn.classList.remove('is-play'); }, PLAY[key] || 1400);
        if (key === 'badminton' && rallyEl) {
          rally++; rallyEl.hidden = false; rallyEl.textContent = 'Rally ×' + rally;
          clearTimeout(rallyT); rallyT = setTimeout(function () { rally = 0; rallyEl.hidden = true; }, 4000);
        }
        if (filter !== key && shots.some(function (f) { return f.getAttribute('data-hobby') === key; })) applyFilter(key);
        try { if (window.SitePet && window.SitePet.say && SAY[key]) window.SitePet.say(SAY[key]); } catch (e) { /* the mascot is optional */ }
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
