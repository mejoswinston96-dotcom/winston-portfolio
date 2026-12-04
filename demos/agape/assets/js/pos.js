/* Cashier screen: cart, discount, payment and checkout.
   All money maths is in whole centavos. The server recalculates everything, so
   these numbers are only a preview for the cashier. */
(function () {
  'use strict';
  var root = document.getElementById('pos');
  var catalog = JSON.parse(document.getElementById('catalog').textContent);
  var isAdmin = root.dataset.admin === '1';
  var csrfName = document.querySelector('meta[name=csrf-name]').content;
  var csrfHash = document.querySelector('meta[name=csrf-hash]').content;
  var $ = function (id) { return document.getElementById(id); };

  var cart = {};          // product id -> qty
  var cat = 0, term = '';
  var busy = false;
  var byId = {};
  catalog.forEach(function (p) { p.cents = Math.round(p.price * 100); byId[p.id] = p; });

  function peso(c) { return '₱' + (c / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function radio(name) { var r = document.querySelector('input[name=' + name + ']:checked'); return r ? r.value : ''; }
  function inCart(id) { return cart[id] || 0; }
  function available(p) { return p.track_stock ? p.stock - inCart(p.id) : Infinity; }

  /* ---------- menu grid ---------- */
  function renderItems() {
    var t = term.trim().toLowerCase(), html = '';
    catalog.forEach(function (p) {
      if (cat && p.category_id !== cat) return;
      if (t && p.name.toLowerCase().indexOf(t) < 0) return;
      var left = available(p), out = left <= 0;
      var note = p.track_stock ? (p.stock <= 0 ? 'Sold out' : (p.stock <= p.low_stock_threshold ? 'Only ' + p.stock + ' left' : '')) : '';
      html += '<button type="button" class="item" data-id="' + p.id + '"' + (out ? ' disabled' : '') + '><b>' + esc(p.name) + '</b>' +
              (note ? '<small>' + note + '</small>' : '') + '<span class="price num">' + peso(p.cents) + '</span></button>';
    });
    $('items').innerHTML = html || '<p class="empty" style="grid-column:1/-1">No items found.</p>';
  }

  /* ---------- totals ---------- */
  function totals() {
    var sub = 0; Object.keys(cart).forEach(function (id) { sub += byId[id].cents * cart[id]; });
    var type = radio('disc'), val = parseFloat($('discval').value) || 0, disc = 0, label = 'Discount';
    if (type === 'senior') { disc = Math.floor(sub * 0.20); label = 'Senior/PWD 20%'; }
    else if (type === 'percent') { val = Math.min(Math.max(val, 0), 100); disc = Math.floor(sub * val / 100); label = val + '% discount'; }
    else if (type === 'amount') { disc = Math.min(Math.round(val * 100), sub); }
    return { sub: sub, disc: disc, total: sub - disc, label: label, type: type, val: val };
  }

  function renderCart() {
    var ids = Object.keys(cart), html = '';
    ids.forEach(function (id) {
      var p = byId[id], q = cart[id];
      html += '<li class="line"><b>' + esc(p.name) + '</b><span class="amt num">' + peso(p.cents * q) + '</span>' +
        '<span class="qty" data-id="' + id + '"><button type="button" data-act="dec" aria-label="One less ' + esc(p.name) + '">−</button><span>' + q +
        '</span><button type="button" data-act="inc" aria-label="One more ' + esc(p.name) + '">+</button></span>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="rm" data-id="' + id + '" style="justify-self:end">Remove</button></li>';
    });
    $('lines').innerHTML = html;
    $('empty').hidden = ids.length > 0;
    var t = totals();
    $('sub').textContent = peso(t.sub);
    $('discrow').hidden = t.disc <= 0;
    $('disclabel').textContent = t.label; $('disc').textContent = '−' + peso(t.disc);
    $('total').textContent = peso(t.total);
    $('discval').hidden = !(t.type === 'percent' || t.type === 'amount');
    $('discval').placeholder = t.type === 'percent' ? 'Percent (1–100)' : 'Pesos off';

    var method = radio('pay');
    $('cashbox').hidden = method !== 'cash'; $('gcashbox').hidden = method !== 'gcash';
    var ok = t.total > 0 && !busy, msg = '';
    if (method === 'cash') {
      var tender = Math.round((parseFloat($('tender').value) || 0) * 100);
      var diff = tender - t.total;
      $('change').textContent = peso(Math.max(diff, 0));
      $('changerow').classList.toggle('short', t.total > 0 && diff < 0);
      $('changelabel').textContent = (t.total > 0 && diff < 0) ? 'Still needed' : 'Change';
      if (t.total > 0 && diff < 0) { $('change').textContent = peso(-diff); ok = false; }
      var q = [t.total, 5000, 10000, 20000, 50000, 100000].filter(function (v, i, a) { return v >= t.total && a.indexOf(v) === i; }).slice(0, 4);
      $('quick').innerHTML = t.total > 0 ? q.map(function (v, i) { return '<button type="button" data-tender="' + v + '">' + (i === 0 && v === t.total ? 'Exact' : peso(v).replace('.00', '')) + '</button>'; }).join('') : '';
    } else if (($('ref').value || '').trim().length < 4) ok = false;
    if (t.type === 'percent' && (t.val <= 0 || t.val > 100)) ok = false;
    if (t.type === 'amount' && t.val <= 0) ok = false;
    $('charge').disabled = !ok;
    $('charge').textContent = busy ? 'Saving…' : 'Charge ' + peso(t.total);
    $('msg').textContent = msg;
    renderItems();
  }

  /* ---------- events ---------- */
  $('items').addEventListener('click', function (e) {
    var b = e.target.closest('.item'); if (!b) return;
    var p = byId[b.dataset.id];
    if (available(p) > 0 && inCart(p.id) < 99) { cart[p.id] = inCart(p.id) + 1; renderCart(); }
  });
  $('lines').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var id = (b.closest('[data-id]') || b).dataset.id, act = b.dataset.act, p = byId[id];
    if (act === 'inc' && available(p) > 0 && inCart(id) < 99) cart[id]++;
    if (act === 'dec') { cart[id]--; if (cart[id] <= 0) delete cart[id]; }
    if (act === 'rm') delete cart[id];
    renderCart();
  });
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    cat = parseInt(b.dataset.cat, 10);
    Array.prototype.forEach.call($('tabs').children, function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    renderItems();
  });
  $('q').addEventListener('input', function () { term = this.value; renderItems(); });
  $('quick').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { $('tender').value = (b.dataset.tender / 100).toFixed(2); renderCart(); } });
  ['tender', 'ref', 'discval'].forEach(function (id) { $(id).addEventListener('input', renderCart); });
  Array.prototype.forEach.call(document.querySelectorAll('input[name=disc],input[name=pay]'), function (r) { r.addEventListener('change', renderCart); });
  $('clear').addEventListener('click', function () { reset(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('q').focus(); }
  });

  function reset() {
    cart = {}; $('tender').value = ''; $('ref').value = ''; $('discval').value = '';
    document.querySelector('input[name=disc][value=none]').checked = true;
    document.querySelector('input[name=pay][value=cash]').checked = true;
    renderCart();
  }

  /* ---------- checkout ---------- */
  $('charge').addEventListener('click', function () {
    if (busy) return;
    var t = totals(), method = radio('pay');
    var payload = {
      items: Object.keys(cart).map(function (id) { return { id: parseInt(id, 10), qty: cart[id] }; }),
      discount: { type: t.type, value: t.val },
      payment: { method: method, tendered: parseFloat($('tender').value) || 0, ref: $('ref').value.trim() }
    };
    var fd = new FormData(); fd.append('payload', JSON.stringify(payload)); fd.append(csrfName, csrfHash);
    busy = true; renderCart();
    fetch(root.dataset.checkout, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { return r.json().catch(function () { throw new Error('session'); }); })
      .then(function (res) {
        busy = false;
        if (!res.ok) { renderCart(); $('msg').textContent = res.error || 'Could not complete the order.'; return; }
        Object.keys(res.stock || {}).forEach(function (id) { if (byId[id]) byId[id].stock = res.stock[id]; });
        $('done-no').textContent = res.order_no + ' · ' + peso(Math.round(res.total * 100));
        $('done-change').textContent = peso(Math.round(res.change * 100));
        $('done-receipt').href = root.dataset.receipt + '/' + res.order_id + '?print=1';
        reset();
        var d = $('done'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
        $('done-new').focus();
      })
      .catch(function () {
        busy = false; renderCart();
        $('msg').textContent = 'Your session may have expired. Reload the page and sign in again. (Your cart is still here.)';
      });
  });
  $('done-new').addEventListener('click', function () { var d = $('done'); if (d.close) d.close(); else d.removeAttribute('open'); $('q').focus(); });

  renderCart();
})();
