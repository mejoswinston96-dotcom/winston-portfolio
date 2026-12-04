/* ==========================================================================
   Portfolio behaviour. Content lives in data.js. This file just renders it
   and wires up interactions. No dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var D = window.PORTFOLIO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  // Developer hints (like "add link in data.js") show only while running locally.
  // Append ?live to the URL to preview what visitors will see.
  var isDev = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) && !/[?&]live\b/.test(location.search);

  function store(fn) { try { return fn(); } catch (e) { return null; } }

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* ---------- Content binding ---------- */
  function bind() {
    $$('[data-bind="name"]').forEach(function (n) { n.textContent = D.person.name; });
    $$('[data-bind="initials"]').forEach(function (n) { n.textContent = D.person.initials; });
    $$('[data-bind="availability"]').forEach(function (n) { n.textContent = D.person.availability; });
    document.title = D.person.name + ' — Aspiring Software Developer & UI/UX Designer';
    var y = new Date().getFullYear();
    $('#year').textContent = y;
    $('#year-hero').textContent = y;

    // About facts
    var facts = $('#facts');
    D.facts.forEach(function (f) {
      var dd = el('dd', { text: f.value, class: f.placeholder ? 'ph' : '' });
      facts.appendChild(el('div', {}, [el('dt', { text: f.label }), dd]));
    });

    // Email + socials
    $('#email-text').textContent = D.person.email;
    if (D.person.emailIsPlaceholder) $('#copy-email').classList.add('is-ph');
    ['#socials', '#socials-footer'].forEach(function (sel) {
      var ul = $(sel);
      D.socials.forEach(function (s) {
        if (!s.url && !isDev) return;
        var li = el('li');
        if (s.url) {
          li.appendChild(el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, [
            el('span', { text: s.label }), el('span', { 'aria-hidden': 'true', text: '↗' })
          ]));
        } else {
          li.appendChild(el('span', { class: 'off' }, [
            el('span', { text: s.label }), el('em', { text: sel === '#socials' ? 'Add link in data.js' : 'soon' })
          ]));
        }
        ul.appendChild(li);
      });
    });
  }

  /* ---------- Projects (accordion index) ---------- */
  function statusClass(s) { return s === 'Completed' ? 'status--done' : s === 'In Development' ? 'status--dev' : ''; }

  function linkBtn(label, url, offLabel) {
    if (!url && !isDev) return null;
    if (url) return el('a', { class: 'btn btn--sm', href: url, target: '_blank', rel: 'noopener noreferrer' }, [
      document.createTextNode(label + ' '), el('span', { class: 'arr', 'aria-hidden': 'true', text: '↗' })]);
    return el('span', { class: 'btn btn--sm is-off', 'aria-disabled': 'true', text: offLabel });
  }

  function renderProjects() {
    var list = $('#project-list');
    D.projects.forEach(function (p, i) {
      var id = 'proj-' + i;
      var num = String(i + 1).padStart(2, '0');

      var head = el('button', { class: 'proj__head', type: 'button', 'aria-expanded': 'false', 'aria-controls': id + '-panel', id: id + '-btn' }, [
        el('span', { class: 'proj__n', text: num }),
        el('span', { class: 'proj__title', text: p.title }),
        el('span', { class: 'proj__cat', text: p.category }),
        el('span', { class: 'status ' + statusClass(p.status), text: p.status }),
        el('span', { class: 'proj__ico', 'aria-hidden': 'true' })
      ]);

      var shot;
      if (p.image) {
        shot = el('div', { class: 'shot shot--img' }, [el('img', { src: p.image, alt: p.imageAlt || (p.title + ' screenshot'), loading: 'lazy' })]);
      } else {
        shot = el('div', { class: 'shot', role: 'img', 'aria-label': 'Placeholder wireframe: no screenshot added yet' }, [
          el('div', { class: 'shot__wire' }, [
            el('div', { class: 'shot__bar' }, [el('i'), el('i'), el('i')]),
            el('div', { class: 'shot__blocks' }, [el('b'), el('b'), el('b')]),
            el('p', { class: 'shot__cap', text: isDev ? 'Placeholder · add image in data.js' : 'Screenshots coming soon' })
          ])
        ]);
      }

      function block(title, content) { return el('div', {}, [el('h4', { text: title }), content]); }
      var feats = el('ul', {}, p.features.map(function (f) { return el('li', { text: f }); }));
      var techs = el('div', { class: 'techs' }, p.tech.map(function (t) { return el('span', { text: t }); }));
      var linkNodes = [linkBtn('View project', p.liveUrl, 'Not published yet'), linkBtn('Source code', p.sourceUrl, 'Not added yet')];
      var links = (linkNodes[0] || linkNodes[1]) ? el('div', { class: 'proj__links' }, linkNodes) : null;

      var info = el('div', { class: 'proj__info' }, [
        p.badge ? el('p', { class: 'badge', text: '★ ' + p.badge }) : null,
        el('p', { class: 'sum', text: p.summary }),
        block('Problem', el('p', { text: p.problem })),
        block('My role', el('p', { text: p.role })),
        block('Key features', feats),
        block('Technologies', techs),
        links
      ]);

      var panel = el('div', { class: 'proj__panel', id: id + '-panel', role: 'region', 'aria-labelledby': id + '-btn' }, [
        el('div', {}, [el('div', { class: 'proj__body' }, [el('div', { class: 'proj__shot' }, [shot].concat(
          (p.gallery && p.gallery.length) ? [el('div', { class: 'gallery' }, p.gallery.map(function (g) {
            return el('a', { href: g.src, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Open larger: ' + g.alt }, [el('img', { src: g.src, alt: g.alt, loading: 'lazy' })]);
          }))] : [],
          p.imageNote ? [el('p', { class: 'shot__note', text: p.imageNote })] : [])), info])])
      ]);
      panel.inert = true;

      var item = el('article', { class: 'proj' }, [el('h3', {}, [head]), panel]);
      list.appendChild(item);

      head.addEventListener('click', function () { setOpen(item, !item.classList.contains('open')); });
    });
    // open the first one by default
    var first = $('.proj', list);
    if (first) setOpen(first, true, true);
  }

  function setOpen(item, open, skipClose) {
    if (open && !skipClose) $$('.proj.open').forEach(function (o) { if (o !== item) setOpen(o, false, true); });
    item.classList.toggle('open', open);
    $('.proj__head', item).setAttribute('aria-expanded', String(open));
    $('.proj__panel', item).inert = !open;
  }

  /* ---------- Skills + readout ---------- */
  var STATUS = { build: 'Building with', learn: 'Learning', explore: 'Exploring' };
  function renderSkills() {
    var grid = $('#skills-grid'), readout = $('#readout'), current = null;

    function show(skill) {
      var used = D.projects.filter(function (p) { return p.tech.indexOf(skill.name) !== -1; });
      readout.textContent = '';
      readout.appendChild(el('span', { class: 'mono muted', text: STATUS[skill.status] }));
      var line = el('span');
      line.appendChild(el('b', { text: skill.name }));
      line.appendChild(document.createTextNode(' — ' + skill.note + ' '));
      line.appendChild(document.createTextNode(used.length
        ? 'Appears in ' + used.length + (used.length > 1 ? ' projects: ' : ' project: ') + used.map(function (u) { return u.title; }).join('; ') + '.'
        : 'Not used in a listed project yet.'));
      readout.appendChild(line);
    }

    D.skills.forEach(function (g) {
      var ul = el('ul');
      g.items.forEach(function (s) {
        var chip = el('button', { class: 'chip', type: 'button' }, [el('span', { class: 'pip pip--' + s.status, 'aria-hidden': 'true' }), document.createTextNode(s.name)]);
        chip.setAttribute('aria-label', s.name + ', ' + STATUS[s.status]);
        function on() { if (current) current.classList.remove('is-on'); current = chip; chip.classList.add('is-on'); show(s); }
        chip.addEventListener('mouseenter', on);
        chip.addEventListener('focus', on);
        chip.addEventListener('click', on);
        ul.appendChild(el('li', {}, [chip]));
      });
      grid.appendChild(el('div', { class: 'sgroup' }, [el('h3', { text: g.group }), ul]));
    });
  }

  /* ---------- Theme ---------- */
  function initTheme() {
    var btn = $('#theme-btn');
    function sync() {
      var dark = root.getAttribute('data-theme') === 'dark';
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      var m = $('meta[name="theme-color"]');
      if (m) m.setAttribute('content', dark ? '#13110F' : '#F1EEE7');
    }
    sync();
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store(function () { localStorage.setItem('theme', next); });
      sync();
    });
  }

  /* ---------- View (Clean / Design / Code) ---------- */
  function initView() {
    var btns = $$('[data-view-set]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        document.body.setAttribute('data-view', b.getAttribute('data-view-set'));
        btns.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      });
    });
  }

  /* ---------- Nav ---------- */
  function initNav() {
    var nav = $('.nav'), burger = $('#burger'), links = $$('[data-nav]');

    function close() { root.classList.remove('menu-open'); document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); }
    burger.addEventListener('click', function () {
      var open = !document.body.classList.contains('menu-open');
      document.body.classList.toggle('menu-open', open);
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('#site-nav a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) close(); });

    // Active section
    var ids = links.map(function (a) { return a.getAttribute('data-nav'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-nav') === en.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });

    // Scroll progress + stuck border + process rail (single rAF-throttled handler)
    var bar = $('#progress-bar'), rail = $('#rail'), steps = $$('.step'), ticking = false;
    function onScroll() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var y = window.scrollY;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
      nav.classList.toggle('is-stuck', y > 8);

      if (rail) {
        var r = rail.getBoundingClientRect();
        var mid = window.innerHeight * 0.55;
        var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
        rail.style.setProperty('--p', p.toFixed(3));
        steps.forEach(function (s) { s.classList.toggle('is-active', s.getBoundingClientRect().top < mid); });
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var items = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduce) { items.forEach(function (i) { i.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    // small stagger for items revealed together in the same container
    items.forEach(function (i, n) { i.style.setProperty('--d', ((n % 4) * 0.07) + 's'); io.observe(i); });
  }

  /* ---------- Copy email ---------- */
  function initCopy() {
    var btn = $('#copy-email'), label = $('#copy-label');
    btn.addEventListener('click', function () {
      var text = D.person.email;
      function done(ok) {
        label.textContent = ok ? 'Copied ✓' : 'Press Ctrl+C to copy';
        toast(ok ? 'Email copied to clipboard' : 'Could not access the clipboard');
        setTimeout(function () { label.textContent = 'Copy'; }, 2200);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = el('textarea', { 'aria-hidden': 'true', style: 'position:fixed;opacity:0' });
        ta.value = text; document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); done(ok);
      }
    });
  }

  /* ---------- Resume ---------- */
  function initResume() {
    $$('[data-resume]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var href = a.getAttribute('href');
        fetch(href, { method: 'HEAD' }).then(function (r) {
          if (!r.ok) throw new Error('missing');
          var tmp = el('a', { href: href, download: '' });
          document.body.appendChild(tmp); tmp.click(); document.body.removeChild(tmp);
        }).catch(function () {
          toast(isDev ? 'Resume not added yet. Put resume.pdf in the assets folder.' : 'My resume isn\'t available to download yet. Please email me and I\'ll send it.');
        });
      });
    });
  }

  /* ---------- Contact form ---------- */
  function initForm() {
    var form = $('#contact-form'), status = $('#form-status');
    var rules = {
      name:    function (v) { return v.trim().length >= 2 ? '' : 'Please enter your name.'; },
      email:   function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'; },
      message: function (v) { return v.trim().length >= 10 ? '' : 'Please write at least 10 characters.'; }
    };
    var map = { name: '#f-name', email: '#f-email', message: '#f-msg' };
    var errMap = { name: '#e-name', email: '#e-email', message: '#e-msg' };

    function check(k) {
      var input = $(map[k]), msg = rules[k](input.value);
      $(errMap[k]).textContent = msg;
      input.closest('.field').classList.toggle('has-err', !!msg);
      input.setAttribute('aria-invalid', String(!!msg));
      return !msg;
    }
    Object.keys(map).forEach(function (k) {
      $(map[k]).addEventListener('blur', function () { check(k); });
      $(map[k]).addEventListener('input', function () { if ($(map[k]).closest('.field').classList.contains('has-err')) check(k); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form__status';
      var ok = Object.keys(map).map(check).every(Boolean);
      if (!ok) {
        status.textContent = 'Please fix the highlighted fields.';
        status.classList.add('is-warn');
        var bad = $('[aria-invalid="true"]', form); if (bad) bad.focus();
        return;
      }
      if (!D.formEndpoint) {
        status.textContent = isDev
          ? 'Your message looks valid, but this form is not connected to an email service yet, so nothing was sent. Add a form endpoint in data.js (see README).'
          : 'This form is not connected yet, so nothing was sent. Please email me directly at ' + D.person.email + '.';
        status.classList.add('is-warn');
        return;
      }
      status.textContent = 'Sending…';
      fetch(D.formEndpoint, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: $(map.name).value, email: $(map.email).value, message: $(map.message).value }) })
        .then(function (r) {
          if (!r.ok) throw new Error('bad status');
          status.textContent = 'Thanks! Your message was sent.'; status.classList.add('is-ok'); form.reset();
        })
        .catch(function () { status.textContent = 'Something went wrong sending your message. Please use the email button instead.'; status.classList.add('is-warn'); });
    });
  }

  /* ---------- Loader + back to top ---------- */
  function initMisc() {
    if (root.classList.contains('show-loader')) {
      store(function () { sessionStorage.setItem('seen', '1'); });
      setTimeout(function () { root.classList.remove('show-loader'); }, 1300);
    }
    $('#to-top').addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Boot ---------- */
  bind();
  renderProjects();
  renderSkills();
  initTheme();
  initView();
  initNav();
  initReveal();
  initCopy();
  initResume();
  initForm();
  initMisc();
})();
