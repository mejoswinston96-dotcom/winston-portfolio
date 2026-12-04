/* Small helpers shared by all pages (no dependencies). */
(function () {
  // <form data-confirm="Are you sure?"> asks before submitting
  document.addEventListener('submit', function (e) {
    var m = e.target.getAttribute && e.target.getAttribute('data-confirm');
    if (m && !window.confirm(m)) e.preventDefault();
  });
  // success flashes fade away; errors stay until you leave the page
  var ok = document.querySelector('.flash--ok');
  if (ok && !/password/i.test(ok.textContent)) setTimeout(function () { ok.style.transition = 'opacity .5s'; ok.style.opacity = 0; setTimeout(function () { ok.remove(); }, 600); }, 5000);
})();
