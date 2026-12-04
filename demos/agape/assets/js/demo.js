/* Demo layer for the static Agape POS preview: no server, nothing is saved. */
(function () {
  var bar = document.createElement('div');
  bar.textContent = 'Live demo with sample data. Changes are not saved. Sign in with any username and password.';
  bar.style.cssText = 'background:#2b1d14;color:#f3e6d8;font:13px/1.4 system-ui,sans-serif;text-align:center;padding:6px 12px';
  document.body.insertBefore(bar, document.body.firstChild);

  function toast(msg) {
    var t = document.createElement('div'); t.setAttribute('role', 'status'); t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#2b1d14;color:#fff;padding:10px 16px;border-radius:8px;font:14px system-ui,sans-serif;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.3)';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800);
  }

  /* Checkout: compute the order locally and answer like the real server would. */
  var seq = 12, realFetch = window.fetch;
  window.fetch = function (url, opts) {
    if (String(url).indexOf('demo-checkout') < 0) return realFetch.apply(this, arguments);
    var p = JSON.parse(opts.body.get('payload')), cat = JSON.parse(document.getElementById('catalog').textContent), by = {};
    cat.forEach(function (c) { by[c.id] = c; });
    var sub = 0; p.items.forEach(function (i) { sub += Math.round(by[i.id].price * 100) * i.qty; });
    var d = 0, v = p.discount.value || 0;
    if (p.discount.type === 'senior') d = Math.floor(sub * 0.2);
    else if (p.discount.type === 'percent') d = Math.floor(sub * Math.min(Math.max(v, 0), 100) / 100);
    else if (p.discount.type === 'amount') d = Math.min(Math.round(v * 100), sub);
    var total = (sub - d) / 100, tendered = p.payment.method === 'cash' ? p.payment.tendered : total;
    if (tendered < total) return Promise.resolve({ json: function () { return Promise.resolve({ ok: false, error: 'Cash received is less than the total.' }); } });
    var stock = {}; p.items.forEach(function (i) { var c = by[i.id]; if (c.track_stock) { c.stock = Math.max(0, c.stock - i.qty); stock[i.id] = c.stock; } });
    var no = 'AGP-DEMO-' + String(++seq).padStart(4, '0');
    var res = { ok: true, order_id: 95, order_no: no, total: total, change: Math.max(0, tendered - total), stock: stock };
    return Promise.resolve({ json: function () { return Promise.resolve(res); } });
  };

  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('#done-receipt');
    if (r) { e.preventDefault(); window.open('receipt-95.html', '_blank'); }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target, a = f.getAttribute('action') || '';
    if (f.method && f.method.toLowerCase() === 'get') return;
    e.preventDefault();
    if (a.indexOf('login') >= 0 && document.title.indexOf('Sign in') >= 0 || f.querySelector('input[name=username]') && f.querySelector('input[name=password]') && !f.querySelector('input[name=full_name]')) { location.href = 'index.html'; return; }
    toast('Demo mode: this change is not saved.');
  });
})();
