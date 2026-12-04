/* ==========================================================================
   Motion layer: split-text reveals, scroll-scrubbed text, velocity marquee,
   magnetic buttons, hero parallax. No dependencies.
   Skips itself for reduced-motion; magnetic skips on touch screens. (Cursor lives in cursor.js.)
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  if (reduce) { root.classList.add('fx-off'); return; }

  /* ---------- word splitter (keeps <em>, <span>, <br>) ---------- */
  function splitNode(node, state, cls) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = cls.w;
          var i = document.createElement('span'); i.className = cls.i; i.textContent = part;
          i.style.setProperty('--i', state.n++);
          w.appendChild(i); frag.appendChild(w);
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') {
        splitNode(n, state, cls);
      }
    });
  }

  /* ---------- 1. headline reveals ---------- */
  var heads = $$('h1.display, h2.h2, h2.display');
  var loaderOn = root.classList.contains('show-loader');
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: .1 }) : null;
  heads.forEach(function (h) {
    var st = { n: 0 };
    splitNode(h, st, { w: 'w', i: 'wi' });
    h.classList.add('split');
    if (h.matches('h1')) {
      setTimeout(function () { h.classList.add('in'); }, loaderOn ? 1250 : 120);
    } else if (io) io.observe(h); else h.classList.add('in');
  });

  /* ---------- 2. scroll-scrubbed pull quote ---------- */
  var scrubs = $$('.pull').map(function (q) {
    var st = { n: 0 };
    splitNode(q, st, { w: 'sw', i: 'sw__i' });
    q.classList.add('scrub');
    return { el: q, words: $$('.sw__i', q) };
  });
  function updateScrub() {
    var vh = window.innerHeight;
    scrubs.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      var p = clamp((vh * .88 - r.top) / (vh * .55 + r.height * .4), 0, 1);
      var n = s.words.length;
      s.words.forEach(function (w, i) {
        var t = clamp(p * (n + 3) - i, 0, 1);
        w.style.opacity = (.14 + .86 * t).toFixed(3);
      });
    });
  }

  /* ---------- 3. velocity marquee ---------- */
  var mq = $('.marquee__track');
  var mqx = 0, mqw = 0, mqDir = -1, lastY = window.scrollY, vel = 0;
  function mqMeasure() { if (mq && mq.firstElementChild) mqw = mq.firstElementChild.getBoundingClientRect().width; }
  /* ---------- 5. magnetic buttons ---------- */
  var mags = fine ? $$('.btn, .totop, .brand, .dock button') : [];
  mags.forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) * .28, y = (e.clientY - (r.top + r.height / 2)) * .38;
      b.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
    });
    b.addEventListener('pointerleave', function () { b.style.translate = ''; });
  });

  /* ---------- 6. hero parallax ---------- */
  var hero = $('#hero'), portrait = $('.portrait'), copy = $('.hero__copy');

  /* ---------- frame loop ---------- */
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { mqMeasure(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mqMeasure(); });

  var running = true;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    vel += ((y - lastY) - vel) * .25; lastY = y;
    if (Math.abs(vel) > .5) mqDir = vel > 0 ? -1 : 1;
    updateScrub();
    if (hero && y < vh * 1.2) {
      var k = clamp(y / vh, 0, 1);
      if (portrait) portrait.style.translate = '0 ' + (-k * 70).toFixed(1) + 'px';
      if (copy) { copy.style.translate = '0 ' + (k * 40).toFixed(1) + 'px'; copy.style.opacity = (1 - k * .8).toFixed(3); }
    }
  }
  (function loop() {
    /* marquee + cursor run on rAF so they stay smooth between scroll events */
    if (mq && mqw) {
      mqx += (mqDir * (.6 + Math.min(Math.abs(vel), 60) * .35));
      if (mqx <= -mqw) mqx += mqw; if (mqx > 0) mqx -= mqw;
      mq.style.transform = 'translate3d(' + mqx.toFixed(2) + 'px,0,0)';
      vel *= .94;
    }
    requestAnimationFrame(loop);
  })();
  mqMeasure(); frame();
})();
