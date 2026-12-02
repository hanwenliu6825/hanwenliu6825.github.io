/* The small whale-girl mascot. She lives in her nest: the <div class="nest" data-pet-nest> that holds #pet,
   a soft pet bed drawn around her feet (under the page index on wide screens). Pick her up and carry her
   anywhere; let go and she hops back.
   Character: a community fan design (not an official DeepSeek character); its authors are
   credited in assets/pet/CREDITS.md and in the page footer. Animations from
   https://github.com/PC2005-cloud/dsh-pet (made with that repo's prompt-to-clip pipeline), here cropped, trimmed
   and re-encoded. CC BY-NC-SA 4.0, non-commercial. See assets/pet/CREDITS.md.

   How it works: each clip is a "stacked alpha" H.264 MP4 (colour premultiplied over black on
   top, alpha matte below). Two <video> elements (A/B) feed one WebGL <canvas>; a new clip is
   started in the back element and cross-faded in on its first presented frame, so clip changes
   never flash. Poster image only for reduced motion, file://, or any WebGL/video failure.
   Rebuild clips + the manifest below with tools/pet/build.py.
   Public API: window.SitePet.say(text, ms) / play(roleOrName).
   Off the screen and at rest (idle or asleep) she is "parked": her video is paused and nothing is drawn. Out of
   view she also starts nothing new (no falling asleep, no waking, no reaction, play() does nothing); only what
   was already under way is finished.
   <div id="pet" data-page="offduty"> picks that page's own lines (see LINES). */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- lines (edit freely) */
  var LINES = {
    hello: ["Hi! Welcome to Hanwen's page~", 'Hello there!'],
    idle: [
      'DAGent was accepted to NeurIPS 2026!',
      'The papers are right over there.',
      "He's seeking a Summer 2027 internship.",
      'You can pick me up.',
      'Research time!'
    ],
    // a page can have lines of its own: "kind@page", where page is the data-page of <div id="pet">
    'idle@offduty': ['Off duty!', 'Poke a sticker~', 'You can pick me up.', 'Break time~'],
    'hello@404': ['Hmm, nothing here…', 'Lost? Me too.'],
    'idle@404': ['Let\'s go back home.', 'Nothing here…'],
    click: ['Hehe~', 'Hi there!', 'That tickles!', 'Oh! You found me.', 'Ehehe~', 'Need something?'],
    pout: ['Hey, no poking!', "Hmph! I'm ignoring you.", "That's enough poking~"],
    drag: ['Whoa, whoa!', 'Up we go~'],
    drop: ['Back to my nest~', 'Home sweet home.'],
    copied: ['BibTeX copied. Thanks for citing!', 'Noted! Thanks for citing~'],
    sleep: 'zzz…',
    wake: ['Mm… I\'m awake!', 'Oh, hi again~', 'All rested!']
  };

  /* ---------------------------------------------------------------- manifest (generated) */
  var MANIFEST = /*MANIFEST-START*/{"canvas":{"w":414,"h":288},"stage":{"x":63,"y":0,"w":288,"h":288},"feetY":269,"poster":"poster.webp","alpha":{"low":0.023529411764705882},"clips":[{"id":"idle","file":"idle.mp4","role":"idle","weight":1,"loop":true,"dur":10.042,"w":288,"h":288,"x":63,"y":0},{"id":"stretch","file":"stretch.mp4","role":"ambient","weight":3,"loop":false,"dur":9.417,"w":288,"h":288,"x":63,"y":0},{"id":"yawn","file":"yawn.mp4","role":"ambient","weight":2,"loop":false,"dur":10.042,"w":288,"h":288,"x":63,"y":0},{"id":"hum","file":"hum.mp4","role":"ambient","weight":3,"loop":false,"dur":9.542,"w":288,"h":288,"x":63,"y":0},{"id":"curtsy","file":"curtsy.mp4","role":"ambient","weight":3,"loop":false,"dur":8.792,"w":288,"h":288,"x":63,"y":0},{"id":"spin","file":"spin.mp4","role":"ambient","weight":2,"loop":false,"dur":9.042,"w":288,"h":288,"x":63,"y":0},{"id":"tail","file":"tail.mp4","role":"ambient","weight":2,"loop":false,"dur":8.667,"w":288,"h":288,"x":63,"y":0},{"id":"bubbles","file":"bubbles.mp4","role":"ambient","weight":2,"loop":false,"dur":8.958,"w":414,"h":288,"x":0,"y":0},{"id":"cube","file":"cube.mp4","role":"ambient","weight":2,"loop":false,"dur":9.583,"w":288,"h":288,"x":63,"y":0},{"id":"code","file":"code.mp4","role":"ambient","weight":2,"loop":false,"dur":10.042,"w":288,"h":288,"x":63,"y":0},{"id":"think","file":"think.mp4","role":"ambient","weight":2,"loop":false,"dur":9.708,"w":288,"h":288,"x":63,"y":0},{"id":"wave","file":"wave.mp4","role":"click","weight":3,"loop":false,"dur":8.917,"w":288,"h":288,"x":63,"y":0},{"id":"shy","file":"shy.mp4","role":"click","weight":3,"loop":false,"dur":9.042,"w":288,"h":288,"x":63,"y":0},{"id":"happy","file":"happy.mp4","role":"click","weight":2,"loop":false,"dur":8.917,"w":288,"h":288,"x":63,"y":0},{"id":"giggle","file":"giggle.mp4","role":"click","weight":2,"loop":false,"dur":9.208,"w":288,"h":288,"x":63,"y":0},{"id":"pout","file":"pout.mp4","role":"click-many","weight":1,"loop":false,"dur":9.583,"w":288,"h":288,"x":63,"y":0},{"id":"drag","file":"drag.mp4","role":"drag","weight":1,"loop":true,"dur":9.667,"w":288,"h":288,"x":63,"y":0},{"id":"sleep-start","file":"sleep-start.mp4","role":"sleep-start","weight":1,"loop":false,"dur":5.333,"w":288,"h":288,"x":63,"y":0},{"id":"sleep-loop","file":"sleep-loop.mp4","role":"sleep-loop","weight":1,"loop":true,"dur":10.042,"w":288,"h":288,"x":63,"y":0},{"id":"sleep-end","file":"sleep-end.mp4","role":"sleep-end","weight":1,"loop":false,"dur":9.208,"w":288,"h":288,"x":63,"y":0},{"id":"note","file":"note.mp4","role":"note","weight":1,"loop":false,"dur":10.042,"w":288,"h":288,"x":63,"y":0},{"id":"celebrate","file":"celebrate.mp4","role":"celebrate","weight":1,"loop":false,"dur":8.208,"w":288,"h":288,"x":63,"y":0}]}/*MANIFEST-END*/;

  /* ---------------------------------------------------------------- public API (safe before ready) */
  var queue = [];
  var impl = null;
  function call(name, args) {
    try {
      if (impl) return impl[name].apply(null, args);
      queue.push([name, args]);
    } catch (e) { /* never throw into the page */ }
  }
  window.SitePet = {
    say: function () { return call('say', arguments); },
    play: function () { return call('play', arguments); }
  };

  function init() {
    var host = document.getElementById('pet');
    if (!host || !MANIFEST.clips) { impl = { say: noop, play: noop }; return; }
    host.innerHTML = '';

    var base = host.getAttribute('data-base') || 'assets/pet/';
    var query = location.search || '';
    var DEBUG = /[?&]petdebug=1/.test(query);
    var FORCE_FAIL = /[?&]petnogl=1/.test(query);
    var FORCE_NIGHT = /[?&]petnight=1/.test(query);
    var QUIET = /[?&]petquiet=1/.test(query);   // debug: no ambient actions
    var sleepParam = /[?&]petsleep=(\d+)/.exec(query);
    var SLEEP_MS = sleepParam ? +sleepParam[1] * 1000 : (DEBUG ? 10000 : 180000);
    var AMBIENT_MIN = DEBUG ? 6000 : 18000, AMBIENT_MAX = DEBUG ? 10000 : 40000;
    var FADE_MS = 200, END_LEAD = 0.25;
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var reduce = !!(mq && mq.matches);

    var clips = {}, roles = {};
    MANIFEST.clips.forEach(function (c) { clips[c.id] = c; (roles[c.role] = roles[c.role] || []).push(c); });
    var C = MANIFEST.canvas, S = MANIFEST.stage;

    /* ---------- DOM: bubble and stage (canvas + videos go in here) */
    host.innerHTML =
      '<div class="pet__bubble" role="status" hidden></div>' +
      '<div class="pet__stage" role="button" tabindex="0" aria-label="Mascot, a small whale-girl. Press to poke her; drag to carry her."></div>';
    var stage = host.querySelector('.pet__stage'), bubble = host.querySelector('.pet__bubble');
    stage.style.aspectRatio = S.w + ' / ' + S.h;
    var posterUrl = base + MANIFEST.poster;
    stage.style.backgroundImage = 'url("' + posterUrl + '")';
    stage.style.backgroundSize = '100% 100%';

    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function lineOf(v) { return typeof v === 'string' ? v : pick(v); }
    function weighted(list, avoid) {
      var pool = list.filter(function (c) { return c.id !== avoid; });
      if (!pool.length) pool = list;
      var total = 0, i;
      for (i = 0; i < pool.length; i++) total += pool[i].weight;
      var t = Math.random() * total;
      for (i = 0; i < pool.length; i++) { t -= pool[i].weight; if (t <= 0) return pool[i]; }
      return pool[pool.length - 1];
    }
    function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

    /* ---------- state */
    var state = 'boot';          // boot | idle | action | drag | sleep-start | sleep | wake | still
    var onScreen = true, failed = false, started = false;
    var lastAmbient = null, lastClick = null, clickTimes = [];
    var bubbleTimer = 0, ambientTimer = 0, prefetchTimer = 0, greeted = false, lastActivity = now(), wokeAt = 0, actionStart = 0;
    var dbg = { frames: [], events: [] };
    function log(ev) { if (DEBUG) dbg.events.push([Math.round(now()), ev, state]); }

    /* ---------- speech bubble */
    /* unasked: a line she says on her own (greeting, idle chatter, zzz). Screen readers announce only her replies. */
    function say(text, ms, unasked) {
      if (text == null) return;
      text = String(text);
      if (state === 'sleep' || state === 'sleep-start') { text = LINES.sleep; unasked = true; }   // asleep: only a soft zzz, not read out
      greeted = true;
      bubble.hidden = true; void bubble.offsetWidth;
      bubble.setAttribute('aria-live', unasked ? 'off' : 'polite');
      bubble.textContent = text; bubble.hidden = false;
      fitBubble();
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { bubble.hidden = true; }, ms || Math.min(6000, 1800 + text.length * 70));
    }
    /* Keep the bubble readable wherever she is carried. It opens above her (or beside her, on her right, on small
       screens); when there is no room for that it goes under her (or on her left), and a last shift keeps it
       inside the window and below the top bar. */
    function fitBubble() {
      if (bubble.hidden) return;
      bubble.classList.remove('is-under', 'is-left');
      bubble.style.removeProperty('--bubble-dx'); bubble.style.removeProperty('--bubble-dy');
      var de = document.documentElement, vw = de.clientWidth || window.innerWidth, vh = de.clientHeight || window.innerHeight;
      var nav = document.getElementById('nav'), top = (nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0) + 4;
      var h = host.getBoundingClientRect();
      if (h.bottom <= top || h.top >= vh) return;                        // she is out of sight: leave the bubble with her
      // offsetLeft / offsetTop / offsetWidth: unaffected by the pop-in scale. --bubble-c is the share of its own width
      // by which the style sheet moves the bubble to centre it over her; --bubble-beside is 1 where it opens beside her.
      var cs = getComputedStyle(bubble), c = parseFloat(cs.getPropertyValue('--bubble-c')) || 0;
      var beside = parseFloat(cs.getPropertyValue('--bubble-beside')) || 0;
      var box = function () {
        var l = h.left + bubble.offsetLeft + c * bubble.offsetWidth, t = h.top + bubble.offsetTop;
        return { l: l, r: l + bubble.offsetWidth, t: t, b: t + bubble.offsetHeight };
      };
      var b = box(), dx = 0, dy = 0;
      if (!beside) { if (b.t < top) { bubble.classList.add('is-under'); b = box(); } }
      else if (b.r > vw - 8 && h.left - (b.l - h.right) - bubble.offsetWidth >= 8) { bubble.classList.add('is-left'); b = box(); }
      if (b.r > vw - 8) dx = vw - 8 - b.r;
      if (b.l + dx < 8) dx = 8 - b.l;
      // A bubble that reaches below the window is pulled up, except one that opens beside her while she is at home:
      // on a small phone that would lay it over the links above her, so there it stays with her and scrolls into view.
      if (b.b > vh - 4 && (!beside || host.classList.contains('is-dragging'))) dy = vh - 4 - b.b;
      if (b.t + dy < top) dy = top - b.t;
      if (dx) bubble.style.setProperty('--bubble-dx', Math.round(dx) + 'px');
      if (dy) bubble.style.setProperty('--bubble-dy', Math.round(dy) + 'px');
    }
    window.addEventListener('resize', fitBubble);

    /* ---------- rendering */
    var canvas = null, gl = null, prog = null, buf = null, loc = {}, slots = [], front = 0, fade = null, raf = 0;
    var canFetch = !!window.fetch && /^https?:$/.test(location.protocol);
    var blobs = {};

    function load(id) {
      if (blobs[id]) return blobs[id];
      var url = base + clips[id].file;
      blobs[id] = !canFetch ? Promise.resolve(url) :
        fetch(url).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.blob(); })
          .then(function (b) { return URL.createObjectURL(b); }, function () { return url; });
      return blobs[id];
    }

    function fallback(reason) {
      if (failed) return;
      failed = true; log('fallback:' + reason);
      cancelAnimationFrame(raf); raf = 0;
      slots.forEach(function (s) { try { s.v.pause(); s.v.removeAttribute('src'); s.v.load(); } catch (e) { /* ignore */ } });
      if (canvas) canvas.style.display = 'none';
      stage.style.backgroundImage = 'url("' + posterUrl + '")';
      if (state !== 'boot') state = 'still';
    }

    var VS = 'attribute vec2 p;uniform vec4 r;varying vec2 uv;void main(){uv=p;gl_Position=vec4(r.x+p.x*r.z,r.y-p.y*r.w,0.,1.);}';
    var FS = 'precision mediump float;varying vec2 uv;uniform sampler2D t;uniform float w,lo,ht;' +
      'void main(){vec3 c=texture2D(t,vec2(uv.x,clamp(uv.y*.5,ht,.5-ht))).rgb;' +
      'vec3 mm=texture2D(t,vec2(uv.x,clamp(.5+uv.y*.5,.5+ht,1.-ht))).rgb;float m=(mm.r+mm.g+mm.b)/3.;' +
      'float a=clamp((m-lo)/(1.-lo),0.,1.);c=min(c*(a/max(m,.001)),vec3(a));gl_FragColor=vec4(c,a)*w;}';

    function setupGL() {
      canvas = document.createElement('canvas');
      canvas.width = C.w; canvas.height = C.h;
      canvas.setAttribute('aria-hidden', 'true');
      var cs = canvas.style;
      cs.position = 'absolute'; cs.top = (-S.y / S.h * 100) + '%'; cs.left = (-S.x / S.w * 100) + '%';
      cs.width = (C.w / S.w * 100) + '%'; cs.height = (C.h / S.h * 100) + '%';
      cs.pointerEvents = 'none'; cs.opacity = '0';
      var opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: DEBUG };
      if (!FORCE_FAIL) {
        try { gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts); } catch (e) { gl = null; }
      }
      if (!gl) return false;
      function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
      var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
      if (!vs || !fs) return false;
      prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      var lp = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      ['r', 't', 'w', 'lo', 'ht'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
      gl.uniform1f(loc.lo, MANIFEST.alpha.low); gl.uniform1i(loc.t, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);   // premultiplied, weights sum to 1 during a cross-fade
      gl.clearColor(0, 0, 0, 0);
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fallback('context-lost'); });
      stage.appendChild(canvas);
      for (var i = 0; i < 2; i++) slots.push(makeSlot(i));
      return true;
    }

    function makeSlot(i) {
      var v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true;
      var vs = v.style;   // kept in the DOM (iOS decodes reliably then) but invisible; inline beats the site.css video rule
      vs.position = 'absolute'; vs.left = '0'; vs.top = '0'; vs.width = '1px'; vs.height = '1px'; vs.opacity = '0'; vs.pointerEvents = 'none';
      stage.appendChild(v);
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var s = { i: i, v: v, tex: tex, clip: null, url: null, dirty: false, has: false, nearEnd: null, fired: false };
      if (v.requestVideoFrameCallback) {
        var onFrame = function () { s.dirty = true; try { v.requestVideoFrameCallback(onFrame); } catch (e) { /* ignore */ } };
        v.requestVideoFrameCallback(onFrame);
      }
      v.addEventListener('error', function () { if (s.url) fallback('video-error'); });
      v.addEventListener('ended', function () { if (slots[front] === s && !fade) checkEnd(s, true); });
      return s;
    }

    function upload(s) {
      var v = s.v;
      if (v.readyState < 2 || !v.videoWidth) return;
      if (v.requestVideoFrameCallback && !s.dirty && s.has) return;
      s.dirty = false;
      gl.bindTexture(gl.TEXTURE_2D, s.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
      s.has = true;
    }

    function drawSlot(s, weight) {
      if (!s.clip || !s.has || weight <= 0) return;
      var c = s.clip;
      gl.bindTexture(gl.TEXTURE_2D, s.tex);
      gl.uniform4f(loc.r, c.x / C.w * 2 - 1, 1 - c.y / C.h * 2, c.w / C.w * 2, c.h / C.h * 2);
      gl.uniform1f(loc.w, weight);
      gl.uniform1f(loc.ht, 0.5 / (c.h * 2));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function frame() {
      raf = 0;
      if (failed || !active() || parked) return;
      try {
        var f = slots[front], t = 1;
        if (fade) {
          t = Math.min(1, (now() - fade.t0) / FADE_MS);
          upload(slots[fade.to]); upload(f);
        } else upload(f);
        gl.viewport(0, 0, C.w, C.h);
        gl.clear(gl.COLOR_BUFFER_BIT);
        if (fade) { drawSlot(f, 1 - t); drawSlot(slots[fade.to], t); } else drawSlot(f, 1);
        if (fade && t >= 1) { finishFade(); if (!onScreen) { park(); if (parked) return; } }
        if (f.has && canvas.style.opacity !== '1') { canvas.style.opacity = '1'; stage.style.backgroundImage = 'none'; }
        if (DEBUG) sample();
        if (!fade) checkEnd(slots[front], false);
      } catch (e) { fallback('draw'); return; }
      raf = requestAnimationFrame(frame);
    }

    var px = null;
    function sample() {   // debug only: count visible pixels each frame to prove there is never a blank frame
      if (!px) px = new Uint8Array(C.w * C.h * 4);
      gl.readPixels(0, 0, C.w, C.h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      var n = 0;
      for (var i = 3; i < px.length; i += 16) if (px[i] > 128) n++;
      dbg.frames.push([Math.round(now()), n, slots[front].clip ? slots[front].clip.id : null, fade ? slots[fade.to].clip.id : null]);
      if (dbg.frames.length > 4000) dbg.frames.shift();
    }

    function finishFade() {
      var old = slots[front];
      front = fade.to; fade = null;
      try { old.v.pause(); } catch (e) { /* ignore */ }
    }

    function active() { return started && !failed && !document.hidden; }
    function kick() { if (!raf && active() && !parked) raf = requestAnimationFrame(frame); }

    /* Parked: she is off the screen and at rest (idle or asleep; no clip change asked for or under way), so her video
       is paused and the drawing loop stops; nothing is decoded or drawn for a visitor who has scrolled past her. She
       is un-parked the moment she comes into view, or when a clip has to change (sleep, wake, play). After such a
       change she is parked again at the end of its cross-fade (see frame() and, for the first clip, reveal()).
       A change that has been asked for but is not on screen yet (pending) must finish first: pausing the videos in
       the middle of it would leave the new clip waiting for a frame that never comes. */
    var parked = false;
    function park() {
      if (parked || failed || !started || onScreen || fade || pending || drag || !(state === 'idle' || state === 'sleep')) return;
      parked = true; log('park');
      slots.forEach(function (s) { try { s.v.pause(); } catch (e) { /* ignore */ } });
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    function unpark() { if (parked) { parked = false; log('unpark'); resume(); } }

    /* swap to a clip: load into the back <video>, start it, cross-fade on its first presented frame */
    var swapToken = 0, pending = 0;      // pending: the swap that has been asked for but is not on screen yet
    var pendingSince = 0, lastSwap = null;
    function swapTo(id, onNearEnd) {
      if (failed || !clips[id]) return;
      var token = ++swapToken, clip = clips[id];
      pending = token; pendingSince = now(); lastSwap = [id, onNearEnd];
      log('swap:' + id);
      unpark();
      load(id).then(function (url) {
        if (token !== swapToken || failed) return;
        if (fade) finishFade();
        var s = slots[1 - front];
        s.clip = clip; s.has = false; s.dirty = false; s.fired = false; s.nearEnd = onNearEnd || null;
        var v = s.v;
        v.loop = !!clip.loop && clip.role !== 'idle';   // idle loops by cross-fading into itself (its ends differ slightly)
        var go = function () {
          if (token !== swapToken || failed) return;
          var p;
          try { p = v.play(); } catch (e) { fallback('play'); return; }
          var reveal = function () {
            if (token !== swapToken || failed) return;
            pending = 0;
            s.dirty = true;
            if (!slots[front].clip) {              // very first clip: nothing to fade from
              front = s.i; fade = null;
              if (!onScreen) { park(); if (parked) return; }       // the page was opened with her out of view
            } else fade = { to: s.i, t0: now() };
            kick();
          };
          var whenPlaying = function () {
            if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(function () { reveal(); });
            else setTimeout(reveal, 60);
          };
          // A play() cut short by a pause (the tab was hidden at that moment) is not a failure: the change stays
          // pending and is asked for again when the tab is back (see redo()). Anything else means video cannot play.
          if (p && p.then) p.then(whenPlaying, function (e) { if (token === swapToken && !(e && e.name === 'AbortError')) fallback('play'); });
          else whenPlaying();
        };
        if (s.url !== url) {
          s.url = url; v.src = url;
          v.addEventListener('loadeddata', function once() { v.removeEventListener('loadeddata', once); go(); });
          try { v.load(); } catch (e) { /* ignore */ }
        } else {
          // The same clip again (idle after idle; idle after an action that played in the other <video>): rewind it.
          // A seek takes a moment, readyState drops meanwhile, and 'loadeddata' is not fired a second time for the
          // same source, so the wait is for the end of the seek ('seeked'; 'canplay' and a timer as a safety net).
          var poll = 0, ready = function () {
            if (token === swapToken && !failed && (v.seeking || v.readyState < 2)) return;      // not yet
            v.removeEventListener('seeked', ready); v.removeEventListener('canplay', ready); clearInterval(poll);
            go();                                    // go() drops a swap that has been overtaken meanwhile
          };
          try { v.currentTime = 0; } catch (e) { /* ignore */ }
          if (v.seeking || v.readyState < 2) {
            v.addEventListener('seeked', ready); v.addEventListener('canplay', ready); poll = setInterval(ready, 150);
          } else go();
        }
      });
    }

    /* A change of clip that has not reached the screen is asked for again: when the tab comes back (it may have been
       hidden at the very moment the new clip started, and a paused or finished video presents no frame to wait for),
       and, as a safety net, when it has been outstanding for several seconds. Asking again is harmless: a download
       under way is reused, and the earlier request is dropped by its token. */
    function redo() {
      if (!pending || !lastSwap || failed) return;
      log('redo:' + lastSwap[0]);
      swapTo(lastSwap[0], lastSwap[1]);
    }

    function checkEnd(s, ended) {
      if (!s.clip || s.fired || s.v.loop) return;
      var v = s.v;
      if (ended || v.ended || (v.currentTime && v.currentTime >= s.clip.dur - END_LEAD)) {
        s.fired = true;
        var cb = s.nearEnd || toIdle;
        cb();
      }
    }

    /* ---------- behaviour */
    function toIdle() { state = 'idle'; swapTo('idle', toIdle); }   // idle "loops" by cross-fading into itself
    function playAction(id, after) {
      if (!clips[id]) return;
      state = 'action'; actionStart = now();
      swapTo(id, after || toIdle);
    }
    function asleep() { return state === 'sleep' || state === 'sleep-start'; }
    function linesFor(kind) { return LINES[kind + '@' + (host.getAttribute('data-page') || '')] || LINES[kind]; }

    function scheduleAmbient(delay, keep) {
      clearTimeout(ambientTimer);
      if (reduce || failed || QUIET) return;
      var next = keep || weighted(roles.ambient || [], lastAmbient);
      var wait = delay || (AMBIENT_MIN + Math.random() * (AMBIENT_MAX - AMBIENT_MIN));
      // Fetch the next action a few seconds ahead: one clip at a time, never at page load, and only while she is in
      // view and awake, so that nothing is downloaded for a visitor who never sees it.
      clearTimeout(prefetchTimer);
      prefetchTimer = setTimeout(function () { if (active() && onScreen && !asleep()) load(next.id); }, Math.max(0, wait - 5000));
      ambientTimer = setTimeout(function () {
        if (state === 'idle' && active() && onScreen) {
          lastAmbient = next.id; playAction(next.id);
          if (Math.random() < 0.3) setTimeout(function () { if (state === 'action') say(lineOf(linesFor('idle')), 0, true); }, 1200);
          scheduleAmbient();
        } else scheduleAmbient(5000, next);        // not now (busy, asleep, out of view): the same clip, a little later
      }, wait);
    }

    function goSleep(direct) {
      if (failed || reduce || asleep() || state === 'wake' || state === 'drag') return;
      bubble.hidden = true;
      if (direct) { state = 'sleep'; swapTo('sleep-loop'); }
      else { state = 'sleep-start'; swapTo('sleep-start', function () { state = 'sleep'; swapTo('sleep-loop'); }); }
      setTimeout(function () { if (asleep()) say(LINES.sleep, 2500, true); }, direct ? 800 : 3500);
    }
    function wake() {
      if (!asleep()) return;
      wokeAt = now(); lastActivity = now();
      if (state === 'sleep-start') { toIdle(); return; }
      state = 'wake';
      swapTo('sleep-end', function () { toIdle(); say(lineOf(LINES.wake)); });
    }

    function react() {
      if (now() - wokeAt < 700) return;
      if (reduce || failed) { say(lineOf(LINES.click)); return; }
      if (asleep()) { wake(); return; }
      if (state === 'wake' || state === 'drag') return;
      var t = now();
      clickTimes = clickTimes.filter(function (x) { return t - x < 6000; }); clickTimes.push(t);
      var cur = slots[front] && slots[front].clip;
      if (state === 'action' && cur && cur.role === 'click-many') { say(lineOf(LINES.pout)); return; }      // let the pout finish
      if (state === 'action' && cur && cur.role === 'click' && t - actionStart < 2500) { say(lineOf(LINES.click)); return; }
      if (clickTimes.length >= 4 && roles['click-many']) {
        clickTimes = []; lastClick = roles['click-many'][0].id; playAction(lastClick); say(lineOf(LINES.pout)); return;
      }
      var c = weighted(roles.click || [], lastClick);
      lastClick = c.id; playAction(c.id); say(lineOf(LINES.click));
    }

    function playByName(name) {
      if (reduce || failed || !onScreen) return;       // out of view nothing is fetched or played for nobody
      if (name === 'wake') { wake(); return; }
      if (asleep()) { say(LINES.sleep); return; }
      if (name === 'sleep') { goSleep(false); return; }
      if (name === 'idle') { toIdle(); return; }
      if (clips[name]) { if (clips[name].role === 'drag' || clips[name].role.indexOf('sleep') === 0) return; playAction(name); return; }
      var list = roles[name] || (name === 'click' ? roles.click : null);
      if (list && list.length) playAction(weighted(list, null).id);
    }

    function resume() {
      if (!active() || parked) return;
      (fade ? [slots[front], slots[fade.to]] : [slots[front]]).forEach(function (f) {     // mid-fade: both clips run
        if (f && f.clip) { var p = f.v.play(); if (p && p.catch) p.catch(function () { /* ignore */ }); }
      });
      kick();
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) slots.forEach(function (s) { try { s.v.pause(); } catch (e) { /* ignore */ } });
      else { lastActivity = now(); resume(); redo(); }
    });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        onScreen = es[es.length - 1].isIntersecting;
        if (onScreen) unpark(); else park();
      }).observe(host);
    }

    /* ---------- pointer: click = reaction, drag = hang + carry anywhere in the window, release = hop back to the nest */
    var drag = null, pos = { x: 0, y: 0 }, homeTimer = 0, dropTimer = 0;
    function place() { host.style.setProperty('--pet-x', pos.x + 'px'); host.style.setProperty('--pet-y', pos.y + 'px'); fitBubble(); }
    function goHome() {
      if (!pos.x && !pos.y) return;
      host.style.transition = 'transform .55s cubic-bezier(.3,1.4,.5,1)'; pos.x = 0; pos.y = 0; place();
      clearTimeout(homeTimer);
      homeTimer = setTimeout(function () { if (!drag) { host.style.transition = ''; fitBubble(); } }, 580);
    }
    /* She follows the pointer in window coordinates, so she stays under it even if the page scrolls meanwhile,
       and she stays inside the window and below the top bar. */
    function carry() {
      var r = host.getBoundingClientRect(), hx = r.left - pos.x, hy = r.top - pos.y;      // her place in the nest, on screen now
      var de = document.documentElement, vw = de.clientWidth || window.innerWidth, vh = de.clientHeight || window.innerHeight;
      var nav = document.getElementById('nav'), top = nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0;
      pos.x = Math.min(vw - r.width, Math.max(0, drag.px - drag.gx)) - hx;
      pos.y = Math.min(vh - r.height, Math.max(top, drag.py - drag.gy)) - hy;
      place();
    }
    stage.addEventListener('pointerenter', function () { if (!reduce && !failed && started) { load('drag'); } });
    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || drag || e.isPrimary === false) return;       // one pointer at a time
      clearTimeout(dropTimer);
      // caught on her way home: carry on from where she is now
      try { var m = new DOMMatrixReadOnly(getComputedStyle(host).transform); pos.x = m.m41; pos.y = m.m42; } catch (err) { /* keep pos */ }
      host.style.transition = ''; place();
      var r = host.getBoundingClientRect();
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, gx: e.clientX - r.left, gy: e.clientY - r.top,
               moved: false, skip: false, touch: e.pointerType !== 'mouse' };
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id || drag.skip) return;
      drag.px = e.clientX; drag.py = e.clientY;
      if (!drag.moved) {
        var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (Math.sqrt(dx * dx + dy * dy) < 6) return;
        // a finger or pen moving up or down is scrolling the page (touch-action: pan-y), not picking her up
        if (drag.touch && Math.abs(dy) > Math.abs(dx)) { drag.skip = true; return; }
        drag.moved = true; host.classList.add('is-dragging');
        if (!asleep() && state !== 'wake' && !reduce && !failed) { state = 'drag'; swapTo('drag'); }
        clearTimeout(bubbleTimer); bubble.hidden = true;                 // an earlier line does not ride along
        if (Math.random() < 0.5) say(lineOf(LINES.drag), 1500);
      }
      carry();
    });
    window.addEventListener('scroll', function () { if (drag && drag.moved) carry(); }, { passive: true });
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var wasDrag = drag.moved, skipped = drag.skip; drag = null; host.classList.remove('is-dragging');
      if (state === 'drag') toIdle();
      goHome();                                   // also after a click that caught her on her way home
      if (wasDrag) {
        // her line comes once she has landed (the bubble is fitted to where she is)
        clearTimeout(dropTimer); dropTimer = setTimeout(function () { if (!drag) say(lineOf(LINES.drop), 2200); }, 450);
        return;
      }
      if (e.type === 'pointerup' && !skipped) react();
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('lostpointercapture', up);     // e.g. the node was moved while she was carried
    stage.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); react(); } });

    /* ---------- activity: sleep after inactivity, a click anywhere wakes her (both only while she is in view:
       out of view she stays as she is, so that no clip is fetched and played where nobody sees it) */
    function activity() { lastActivity = now(); }
    ['pointermove', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { document.addEventListener(t, activity, { passive: true, capture: true }); });
    document.addEventListener('pointerdown', function () { activity(); if (asleep() && onScreen) wake(); }, { passive: true, capture: true });
    setInterval(function () {
      if (state === 'idle' && active() && onScreen && now() - lastActivity > SLEEP_MS) goSleep(false);
      else if (pending && active() && now() - pendingSince > 4000) redo();                       // see redo()
    }, DEBUG ? 1000 : 5000);

    document.addEventListener('site:copied-bibtex', function () {
      if (asleep() || state === 'wake' || state === 'drag' || reduce || failed || !onScreen) { say(lineOf(LINES.copied)); return; }
      playAction(Math.random() < 0.6 ? 'note' : 'celebrate');
      say(lineOf(LINES.copied), 3200);
    });

    /* ---------- start */
    function isNight() {
      if (FORCE_NIGHT) return true;
      var d = new Date(), m = d.getHours() * 60 + d.getMinutes();
      return m >= 23 * 60 + 30 || m < 6 * 60;
    }
    function start() {
      if (started) return;
      started = true;
      if (reduce || location.protocol === 'file:' || !setupGL()) {
        fallback(reduce ? 'reduced-motion' : (location.protocol === 'file:' ? 'file' : 'webgl'));
        state = 'still';
      } else if (isNight()) {
        goSleep(true);
      } else {
        toIdle();
        setTimeout(function () { if (!greeted && state === 'idle') say(lineOf(linesFor('hello')), 4200, true); }, 1800);
      }
      if (state === 'still') setTimeout(function () { if (!greeted) say(lineOf(linesFor('hello')), 4200, true); }, 1800);
      scheduleAmbient();
    }
    if (mq && mq.addEventListener) mq.addEventListener('change', function (e) { if (e.matches) { reduce = true; fallback('reduced-motion'); } });

    impl = {
      say: function (text, ms) { say(text, ms); },
      play: function (name) { playByName(String(name || '')); }
    };
    if (DEBUG) {
      window.__pet = {
        dbg: dbg,
        state: function () { return state; },
        front: function () { var f = slots[front]; return f && f.clip ? { id: f.clip.id, t: f.v.currentTime, fading: !!fade } : null; },
        failed: function () { return failed; },
        parked: function () { return parked; },
        sleepNow: function () { lastActivity = -1e9; }
      };
    }

    start();

    queue.forEach(function (q) { try { impl[q[0]].apply(null, q[1]); } catch (e) { /* ignore */ } });
    queue = [];
  }
  function noop() {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
