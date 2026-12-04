/* ==========================================================================
   Scroll film. A pinned section whose animation is scrubbed by scroll, so it
   plays like a video: scroll down = play, scroll up = rewind.
   Default: a drawn sequence (sketch -> structure -> code -> shipped).
   Optional: set PORTFOLIO.film.video in data.js to scrub a real video file.
   ========================================================================== */
(function () {
  'use strict';

  var sec = document.getElementById('film');
  if (!sec) return;
  var stage = sec.querySelector('.film__stage');
  var canvas = sec.querySelector('canvas');
  var fill = sec.querySelector('.film__fill');
  var timeEl = sec.querySelector('.film__time');
  var capNum = sec.querySelector('.film__num');
  var capTitle = sec.querySelector('.film__title');
  var capText = sec.querySelector('.film__text');
  var steps = Array.prototype.slice.call(sec.querySelectorAll('.film__step'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cfg = (window.PORTFOLIO && window.PORTFOLIO.film) || {};
  var DURATION = 16; // seconds shown on the timecode

  var CAPS = [
    ['01', 'Sketch', 'Every project starts as rough lines and a question.'],
    ['02', 'Structure', 'Then layout, hierarchy and real content.'],
    ['03', 'Build', 'Then clean, accessible, readable code.'],
    ['04', 'Ship', 'Then something people can actually use.']
  ];

  /* ---------- helpers ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- progress (0..1) from scroll position ---------- */
  function target() {
    var r = sec.getBoundingClientRect();
    var total = sec.offsetHeight - window.innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 1;
  }

  /* ---------- HUD ---------- */
  var lastStep = -1;
  function hud(p) {
    var t = p * DURATION;
    if (fill) fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (timeEl) timeEl.textContent = '00:' + pad(Math.floor(t)) + ' / 00:' + DURATION;
    var s = Math.min(3, Math.floor(p * 4));
    if (s !== lastStep) {
      lastStep = s;
      capNum.textContent = CAPS[s][0];
      capTitle.textContent = CAPS[s][1];
      capText.textContent = CAPS[s][2];
      steps.forEach(function (n, i) { n.classList.toggle('is-on', i <= s); });
    }
  }

  /* ======================================================================
     Real video mode
     ====================================================================== */
  if (cfg.video) {
    var v = document.createElement('video');
    v.src = cfg.video;
    if (cfg.poster) v.poster = cfg.poster;
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('aria-hidden', 'true');
    canvas.replaceWith(v);
    sec.classList.add('film--video');
    var vcur = 0;
    (function vloop() {
      var tg = target();
      vcur += (tg - vcur) * (reduce ? 1 : .15);
      if (v.duration && Math.abs(v.currentTime - vcur * v.duration) > .03) v.currentTime = vcur * v.duration;
      hud(vcur);
      requestAnimationFrame(vloop);
    })();
    return;
  }

  /* ======================================================================
     Drawn sequence (canvas)
     ====================================================================== */
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  var C = {};

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    var g = function (n) { return cs.getPropertyValue(n).trim(); };
    C.paper = g('--paper'); C.paper2 = g('--paper-2'); C.ink = g('--ink');
    C.ink2 = g('--ink-2'); C.accent = g('--accent'); C.line = g('--line');
    C.mono = g('--font-mono'); C.serif = g('--font-display');
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }

  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* draw a rounded rect outline progressively (dash trick) */
  function outline(x, y, w, h, r, prog, color, width, dash) {
    if (prog <= 0) return;
    var per = 2 * (w + h);
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = width || 1.5; ctx.lineCap = 'round';
    if (dash) {
      ctx.setLineDash([6, 5]);
      ctx.globalAlpha = prog;
    } else {
      ctx.setLineDash([per, per]);
      ctx.lineDashOffset = per * (1 - prog);
    }
    rr(x, y, w, h, r); ctx.stroke();
    ctx.restore();
  }

  var CODE = [
    ['<', 'section', ' class=', '"hero"', '>'],
    ['  <', 'h1', '>', 'Designing ideas.', '</h1>'],
    ['  <', 'p', '>', 'Developing experiences.', '</p>'],
    ['  <', 'a', ' class=', '"btn"', '>', 'Explore my work', '</a>'],
    ['</', 'section', '>'],
    ['', '', '', '', ''],
    ['.btn', ' {', '', '', ''],
    ['  background:', ' var(--accent);', '', '', ''],
    ['  border-radius:', ' 999px;', '', '', ''],
    ['}', '', '', '', '']
  ];
  var CODE_TOTAL = CODE.reduce(function (a, l) { return a + l.join('').length; }, 0);

  function draw(p) {
    ctx.clearRect(0, 0, W, H);
    var narrow = W < 760;

    /* layout ---------------------------------------------------------- */
    var showCode = ease(seg(p, .5, .58)) - ease(seg(p, .78, .88)); // 0..1..0
    var gap = narrow ? 14 : 28;
    var top = narrow ? 118 : 240, bot = narrow ? 150 : 96;   /* keep clear of caption + HUD + dock */
    var availH = Math.max(160, H - top - bot);
    var ww, wh, pw, ph;
    if (narrow) {
      ww = Math.min(W * .9, 520, (availH - gap) / (.66 + .62)); wh = ww * .66; pw = ww; ph = ww * .62;
    } else {
      ww = Math.min(860, (W * .92 - gap) / 1.5, availH / .625); wh = ww * .625; pw = ww * .5; ph = wh;
    }
    var midY = top + availH / 2;
    var wx, wy, px, py;
    if (narrow) {
      var tot = wh + gap + ph;
      wx = W / 2 - ww / 2;
      wy = lerp(midY - wh / 2, midY - tot / 2, showCode);
      px = wx; py = wy + wh + gap;
    } else {
      var totW = ww + gap + pw;
      wx = lerp(W / 2 - ww / 2, W / 2 - totW / 2, showCode);
      wy = midY - wh / 2;
      px = wx + ww + gap; py = wy;
    }
    var pop = 1 + .03 * ease(seg(p, .8, 1));
    ctx.save();
    ctx.translate(wx + ww / 2, wy + wh / 2); ctx.scale(pop, pop); ctx.translate(-(wx + ww / 2), -(wy + wh / 2));

    /* phases ---------------------------------------------------------- */
    var frameP = ease(seg(p, 0, .08));
    var wireP = ease(seg(p, .06, .2));
    var fillP = ease(seg(p, .26, .46));
    var textP = ease(seg(p, .32, .5));
    var live = ease(seg(p, .8, .9));

    /* window surface */
    ctx.save();
    ctx.globalAlpha = fillP;
    ctx.fillStyle = C.paper2; rr(wx, wy, ww, wh, 12); ctx.fill();
    ctx.restore();
    outline(wx, wy, ww, wh, 12, frameP, C.ink, 1.75, false);

    /* title bar */
    var tb = wh * .08;
    if (frameP > .6) {
      ctx.save(); ctx.globalAlpha = (frameP - .6) / .4; ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(wx, wy + tb); ctx.lineTo(wx + ww, wy + tb); ctx.stroke();
      for (var d = 0; d < 3; d++) {
        ctx.beginPath(); ctx.arc(wx + 14 + d * 12, wy + tb / 2, 3.2, 0, 6.283);
        ctx.fillStyle = d === 0 ? C.accent : C.ink2; ctx.globalAlpha *= .9; ctx.fill();
        ctx.globalAlpha = (frameP - .6) / .4;
      }
      ctx.restore();
    }

    /* content blocks (fractions of window) */
    function X(f) { return wx + ww * f; }
    function Y(f) { return wy + wh * f; }
    var blocks = [
      /* nav */ { x: .05, y: .13, w: .09, h: .04, r: 3, kind: 'bar', fill: C.ink, at: 0 },
      { x: .60, y: .135, w: .07, h: .03, r: 3, kind: 'bar', fill: C.ink2, at: .05 },
      { x: .70, y: .135, w: .07, h: .03, r: 3, kind: 'bar', fill: C.ink2, at: .08 },
      { x: .80, y: .135, w: .07, h: .03, r: 3, kind: 'bar', fill: C.ink2, at: .11 },
      /* headline */ { x: .05, y: .30, w: .46, h: .075, r: 4, kind: 'bar', fill: C.ink, at: .1 },
      { x: .05, y: .40, w: .33, h: .075, r: 4, kind: 'bar', fill: C.ink, at: .14 },
      /* paragraph */ { x: .05, y: .54, w: .42, h: .025, r: 2, kind: 'bar', fill: C.ink2, at: .18 },
      { x: .05, y: .59, w: .42, h: .025, r: 2, kind: 'bar', fill: C.ink2, at: .21 },
      { x: .05, y: .64, w: .28, h: .025, r: 2, kind: 'bar', fill: C.ink2, at: .24 },
      /* button */ { x: .05, y: .74, w: .19, h: .08, r: 99, kind: 'btn', fill: C.accent, at: .28 },
      /* image */ { x: .60, y: .26, w: .33, h: .56, r: 8, kind: 'img', fill: C.accent, at: .3 }
    ];

    blocks.forEach(function (b, i) {
      var bx = X(b.x), by = Y(b.y) , bw = ww * b.w, bh = wh * b.h;
      /* wireframe: dashed outline appears, staggered */
      var wp = clamp(wireP * 1.6 - (i / blocks.length) * .6, 0, 1);
      if (wp > 0 && fillP < 1) {
        ctx.save(); ctx.globalAlpha = (1 - fillP) * wp;
        outline(bx, by, bw, bh, Math.min(b.r, bh / 2), 1, C.ink2, 1.2, true);
        if (b.kind === 'img') {
          ctx.strokeStyle = C.ink2; ctx.lineWidth = 1; ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by + bh);
          ctx.moveTo(bx + bw, by); ctx.lineTo(bx, by + bh); ctx.stroke();
        }
        ctx.restore();
      }
      /* fill: bars grow in from the left */
      var fp = ease(clamp((fillP - b.at * .9) / .45, 0, 1));
      if (fp > 0) {
        ctx.save();
        ctx.fillStyle = b.fill;
        if (b.kind === 'img') {
          ctx.globalAlpha = fp;
          rr(bx, by, bw, bh, b.r); ctx.fill();
          ctx.clip();
          var g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
          g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(0,0,0,.28)');
          ctx.fillStyle = g; ctx.fillRect(bx, by, bw, bh);
          /* simple abstract "portrait" shapes, no real person depicted */
          ctx.fillStyle = 'rgba(255,255,255,.22)';
          ctx.beginPath(); ctx.arc(bx + bw * .5, by + bh * .42, bw * .17, 0, 6.283); ctx.fill();
          ctx.beginPath(); ctx.ellipse(bx + bw * .5, by + bh * 1.02, bw * .36, bh * .3, 0, 0, 6.283); ctx.fill();
        } else {
          ctx.globalAlpha = b.kind === 'bar' ? .9 : 1;
          rr(bx, by, bw * fp, bh, Math.min(b.r, bh / 2)); ctx.fill();
        }
        ctx.restore();
      }
    });

    /* button label (appears with text phase) */
    if (textP > 0) {
      ctx.save(); ctx.globalAlpha = textP;
      ctx.fillStyle = '#fff'; ctx.font = '600 ' + Math.max(9, ww * .017) + 'px ' + C.mono;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      ctx.fillText('EXPLORE', X(.05 + .095), Y(.78));
      ctx.restore();
    }

    /* live: ship badge + ring pulses from the button */
    var bcx = X(.05 + .095), bcy = Y(.78);
    var press = seg(p, .88, .92) * (1 - seg(p, .92, .95));
    if (live > 0) {
      ctx.save(); ctx.globalAlpha = live;
      var bw2 = ww * .15, bh2 = wh * .055;
      ctx.fillStyle = C.ink; rr(X(.97) - bw2, Y(.015) , bw2, bh2, 99); ctx.fill();
      ctx.fillStyle = '#4ADE80'; ctx.beginPath(); ctx.arc(X(.97) - bw2 + bh2 * .5, Y(.015) + bh2 / 2, 3.5, 0, 6.283); ctx.fill();
      ctx.fillStyle = C.paper; ctx.font = '500 ' + Math.max(9, ww * .015) + 'px ' + C.mono;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText('LIVE', X(.97) - bw2 + bh2 * 1.0, Y(.015) + bh2 / 2 + .5);
      ctx.restore();
    }
    var ring = seg(p, .91, 1);
    if (ring > 0) {
      for (var k = 0; k < 3; k++) {
        var rk = clamp(ring * 1.4 - k * .22, 0, 1);
        if (rk <= 0) continue;
        ctx.save(); ctx.globalAlpha = (1 - rk) * .55; ctx.strokeStyle = C.accent; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bcx, bcy, 10 + rk * ww * .14, 0, 6.283); ctx.stroke(); ctx.restore();
      }
    }
    if (press > 0) { /* little press-in on the button */
      ctx.save(); ctx.globalAlpha = press * .25; ctx.fillStyle = '#000';
      rr(X(.05), Y(.74), ww * .19, wh * .08, 99); ctx.fill(); ctx.restore();
    }

    /* cursor: enters during ship phase, glides to the button */
    var cp = ease(seg(p, .8, .9));
    if (cp > 0) {
      var sx = X(.95), sy = Y(.95);
      var cx = lerp(sx, bcx + 6, cp), cy = lerp(sy, bcy + 6, cp);
      var cs = 1 - .12 * press;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(cs, cs); ctx.globalAlpha = Math.min(1, cp * 3);
      ctx.fillStyle = C.ink; ctx.strokeStyle = C.paper; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.lineTo(4.5, 13); ctx.lineTo(8, 20); ctx.lineTo(11, 18.6); ctx.lineTo(7.6, 12); ctx.lineTo(13, 12); ctx.closePath();
      ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.restore(); /* end window scale */

    /* code panel ------------------------------------------------------ */
    if (showCode > .01) {
      ctx.save();
      ctx.globalAlpha = showCode;
      var slide = (1 - showCode) * 30;
      var qx = px + (narrow ? 0 : slide), qy = py + (narrow ? slide : 0);
      ctx.fillStyle = '#16130F'; rr(qx, qy, pw, ph, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(241,238,231,.14)'; ctx.lineWidth = 1; rr(qx, qy, pw, ph, 12); ctx.stroke();
      /* tab */
      ctx.fillStyle = 'rgba(241,238,231,.55)';
      var fs = Math.max(10, Math.min(13.5, pw * .034));
      ctx.font = '500 ' + (fs - 1.5) + 'px ' + C.mono; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText('index.html', qx + 16, qy + 18);
      ctx.fillStyle = 'rgba(241,238,231,.12)'; ctx.fillRect(qx, qy + 34, pw, 1);

      var typed = Math.floor(ease(seg(p, .52, .76)) * CODE_TOTAL);
      var lh = fs * 1.62, ty = qy + 34 + 18 + fs * .6;
      ctx.font = '400 ' + fs + 'px ' + C.mono;
      var cols = ['#8C857A', '#FF7F5E', '#8C857A', '#E8C27A', '#8C857A', '#F1EEE7', '#8C857A'];
      var remaining = typed;
      for (var li = 0; li < CODE.length && remaining > 0; li++) {
        var x0 = qx + 16, parts = CODE[li];
        for (var pi = 0; pi < parts.length && remaining > 0; pi++) {
          var s = parts[pi]; if (!s) continue;
          var take = s.slice(0, remaining); remaining -= take.length;
          /* choose a color per token type */
          var col = pi === 0 ? '#8C857A' : pi === 1 ? '#FF7F5E' : pi === 2 ? '#8C857A' : pi === 3 ? '#E8C27A' : '#F1EEE7';
          if (li >= 6) col = pi === 0 ? '#FF7F5E' : '#E8C27A';
          if (pi === 3 && li === 1 || pi === 3 && li === 2) col = '#F1EEE7';
          ctx.fillStyle = col; ctx.fillText(take, x0, ty + li * lh);
          x0 += ctx.measureText(take).width;
        }
        /* caret on the line being typed */
        if (remaining <= 0 && typed < CODE_TOTAL && p < .77) {
          if (Math.floor(performance.now() / 450) % 2 === 0) { ctx.fillStyle = '#FF6A45'; ctx.fillRect(x0 + 1, ty + li * lh - fs * .55, fs * .55, fs * 1.1); }
        }
      }
      ctx.restore();
    }
  }

  /* ---------- loop ---------- */
  var cur = 0, tg = 0, dirty = true, running = false, visible = false;

  function frame() {
    running = false;
    tg = target();
    cur = reduce ? tg : cur + (tg - cur) * .14;
    if (Math.abs(tg - cur) < .0004) cur = tg;
    hud(cur);
    draw(cur);
    dirty = false;
    var typing = cur > .5 && cur < .8; /* keeps the caret blinking */
    if (visible && (Math.abs(tg - cur) > .0004 || typing)) request();
  }
  function request() { if (!running) { running = true; requestAnimationFrame(frame); } }

  readColors();
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', function () { if (visible) request(); }, { passive: true });
  new MutationObserver(function () { readColors(); request(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) request(); }, { rootMargin: '100px' }).observe(sec);
  } else { visible = true; }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { readColors(); request(); });
  cur = tg = target();
  request();
})();
