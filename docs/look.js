/* Runs before the page draws. Inside Course Ops: drop our own header and photo. Light or dark: follow the button in Course Ops, else the phone. */
(function () {
  var d = document.documentElement;
  try { if (window.self !== window.top) d.classList.add('embed'); } catch (e) { d.classList.add('embed'); }
  function theme() {
    var t = null; try { t = JSON.parse(localStorage.getItem('ops.theme')); } catch (e) {}
    if (d.classList.contains('embed') && (t === 'light' || t === 'dark')) d.dataset.theme = t; else delete d.dataset.theme;
  }
  theme(); window.addEventListener('storage', function (e) { if (e.key === 'ops.theme') theme(); });
})();
