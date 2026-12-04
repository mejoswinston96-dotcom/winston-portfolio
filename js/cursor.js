/* ==========================================================================
   Liquid Glass cursor. Vanilla JS, no dependencies.
   - glass orb follows with inertia + velocity-based squash/stretch
   - spring-driven size per state (default / interactive / project / contact / image / grab)
   - core dot tracks the pointer exactly; click = compress + rebound + ripple
   - one rAF loop that sleeps when everything has settled or the tab is hidden
   Customise labels with data attributes:
     data-cursor-label="OPEN"      custom label text
     data-cursor-type="project"    force a state: project | contact | image | grab | interactive | hidden
     data-cursor-img="path.jpg"    small round preview inside the glass
   Remove entirely: delete css/cursor.css, js/cursor.js and their tags.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* diameters in px; label/magnet are per state */
  var STATES = {
    default:     { d: 26 },
    interactive: { d: 58 },
    image:       { d: 84 },
    project:     { d: 132, label: 'View project' },
    contact:     { d: 116, label: "Let's talk", magnet: .34 },
    grab:        { d: 50 },
    grabbing:    { d: 36 },
    hidden:      { d: 26 }
  };
  var SELECTOR = '[data-cursor-type],[data-cursor-label],.proj__head,a[href],button,summary,[role="button"],label,select,input,textarea,[contenteditable],img,.portrait__frame,[draggable="true"]';

  var api = null;

  function create() {
    var base = parseFloat(getComputedStyle(root).getPropertyValue('--lg-base')) || 64;

    /* ---------- DOM ---------- */
    var wrap = document.createElement('div');
    wrap.className = 'lg-cursor'; wrap.setAttribute('aria-hidden', 'true'); wrap.dataset.state = 'default';
    wrap.innerHTML = '<div class="lg-glass"></div><div class="lg-label"><div class="lg-thumb"></div><span></span></div><div class="lg-core"></div>';
    document.body.appendChild(wrap);
    var glass = wrap.children[0], label = wrap.children[1], core = wrap.children[2];
    var labelText = label.querySelector('span'), thumb = label.querySelector('.lg-thumb');

    /* ---------- state ---------- */
    var tx = -200, ty = -200;            // pointer
    var px = -200, py = -200;            // orb (lagging)
    var s = STATES.default.d / base, sv = 0, st = s;   // size spring
    var c = 1, cv = 0, ct = 1;           // click compress spring
    var w = 0, wv = 0;                   // wobble (hover distortion) spring
    var stateName = 'default', magnetRect = null, magnet = 0;
    var pressed = false, seen = false, raf = 0, active = true;

    function setState(name, el) {
      var def = STATES[name] || STATES.default;
      if (name === stateName && !el) return;
      var changed = name !== stateName;
      stateName = name;
      wrap.dataset.state = name;
      st = def.d / base;
      magnet = def.magnet || 0;
      magnetRect = magnet && el ? el.getBoundingClientRect() : null;
      var text = (el && el.getAttribute('data-cursor-label')) || def.label || '';
      labelText.textContent = text;
      wrap.classList.toggle('has-label', !!text);
      var img = el && el.getAttribute('data-cursor-img');
      thumb.style.backgroundImage = img ? 'url("' + img.replace(/"/g, '') + '")' : '';
      wrap.classList.toggle('has-thumb', !!img);
      if (changed && name !== 'hidden') wv += .16;      // organic wobble on state change
      wake();
    }

    function classify(el) {
      var t = el.closest ? el.closest(SELECTOR) : null;
      if (!t) return { name: 'default' };
      var type = t.getAttribute('data-cursor-type');
      if (type && STATES[type]) return { name: type, el: t };
      if (t.matches('input,textarea,select,[contenteditable]')) return { name: 'hidden', el: t };
      if (t.matches('.proj__head')) return { name: 'project', el: t };
      if (t.matches('a[href="#contact"].btn,[data-cursor-label]')) return { name: t.matches('a[href="#contact"].btn') ? 'contact' : 'interactive', el: t };
      if (t.matches('img,.portrait__frame')) return { name: 'image', el: t };
      if (t.matches('[draggable="true"]')) return { name: 'grab', el: t };
      return { name: 'interactive', el: t };
    }

    /* ---------- events (few, delegated) ---------- */
    function onMove(e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      tx = e.clientX; ty = e.clientY;
      if (!seen) { seen = true; px = tx; py = ty; root.classList.add('lg-on'); wrap.classList.remove('is-hidden'); }
      wake();
    }
    function onOver(e) { var r = classify(e.target); if (pressed && stateName === 'grab') return; setState(r.name, r.el); }
    function onDown(e) {
      if (e.button > 0) return;
      pressed = true; ct = .76; wake();
      if (stateName === 'grab') { st = STATES.grabbing.d / base; }
      var r = document.createElement('div'); r.className = 'lg-ripple';
      r.style.setProperty('--x', e.clientX + 'px'); r.style.setProperty('--y', e.clientY + 'px');
      r.addEventListener('animationend', function () { r.remove(); });
      wrap.appendChild(r);
    }
    function onUp() { pressed = false; ct = 1; if (stateName === 'grab') st = STATES.grab.d / base; wake(); }
    function onLeave() { wrap.classList.add('is-hidden'); }
    function onEnter() { if (seen) wrap.classList.remove('is-hidden'); }
    function onVis() { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); }
    function onScrollish() { magnetRect = null; }   // cached rect is stale after scroll

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointercancel', onUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', onEnter);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('scroll', onScrollish, { passive: true });
    wrap.classList.add('is-hidden');

    /* ---------- loop (sleeps when settled) ---------- */
    function wake() { if (!raf && active && !document.hidden) raf = requestAnimationFrame(tick); }
    function tick() {
      raf = 0;
      /* magnetic pull towards the centre of contact buttons */
      var gx = tx, gy = ty;
      if (magnet && magnetRect) {
        var cx = magnetRect.left + magnetRect.width / 2, cy = magnetRect.top + magnetRect.height / 2;
        gx = tx + (cx - tx) * magnet; gy = ty + (cy - ty) * magnet;
      }
      /* position: lerp = inertia */
      var dx = gx - px, dy = gy - py;
      px += dx * .2; py += dy * .2;
      /* springs */
      sv += (st - s) * .2; sv *= .7; s += sv;
      cv += (ct - c) * .26; cv *= .62; c += cv;
      wv += (0 - w) * .16; wv *= .78; w += wv;
      /* velocity-based squash & stretch along the direction of travel */
      var dist = Math.hypot(dx, dy);
      var stretch = Math.min(dist / 160, .24);
      var ang = Math.atan2(dy, dx) * 57.2958;
      var sx = s * c * (1 + stretch + w), sy = s * c * (1 - stretch * .55 - w);
      glass.style.transform = 'translate3d(' + px.toFixed(2) + 'px,' + py.toFixed(2) + 'px,0) rotate(' + ang.toFixed(1) + 'deg) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ') rotate(' + (-ang).toFixed(1) + 'deg)';
      label.style.transform = 'translate3d(' + px.toFixed(2) + 'px,' + py.toFixed(2) + 'px,0)';
      core.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      var settled = dist < .05 && Math.abs(st - s) < .0008 && Math.abs(sv) < .0008 && Math.abs(ct - c) < .0008 && Math.abs(cv) < .0008 && Math.abs(w) < .0008 && Math.abs(wv) < .0008;
      if (!settled) raf = requestAnimationFrame(tick);
    }

    function destroy() {
      active = false; cancelAnimationFrame(raf); raf = 0;
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', onScrollish);
      root.classList.remove('lg-on');
      wrap.remove();
    }
    return { destroy: destroy };
  }

  /* enable / disable live as the visitor's device or preferences change */
  function sync() {
    var ok = mqFine.matches && !mqReduce.matches;
    if (ok && !api) api = create();
    else if (!ok && api) { api.destroy(); api = null; }
  }
  [mqFine, mqReduce].forEach(function (m) { if (m.addEventListener) m.addEventListener('change', sync); else if (m.addListener) m.addListener(sync); });
  sync();
  window.LiquidCursor = { destroy: function () { if (api) { api.destroy(); api = null; } }, enable: sync };
})();
