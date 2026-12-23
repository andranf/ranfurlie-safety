// Radios page: who has which radio, and lost / damaged / found reports. Assigning radios is done in the private register sheet.
(function () {
  'use strict';
  var API = (window.SAFETY_CONFIG || {}).API_URL, $ = function (id) { return document.getElementById(id); };
  var data = null, what = '', photo = '';
  var remembered = function () { try { return localStorage.getItem('rs_name') || ''; } catch (e) { return ''; } };
  var ok = function (r) { if (!r || r.ok !== true) throw new Error((r && r.error) || 'Something went wrong. Try again.'); return r; };
  var json = function (r) { return r.json(); };
  var day = function (k) { var p = String(k || '').split('-').map(Number); return p.length === 3 ? p[2] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][p[1] - 1] + ' ' + p[0] : ''; };
  var CHIP = { 'Signed': ['Current', 'Signed for'], 'To sign': ['soon', 'To sign'], 'Spare': ['tosign', 'Spare'], 'Lost': ['bad', 'Lost'], 'Damaged': ['Overdue', 'Damaged'], 'CHECK NAME': ['Overdue', 'Check name'], 'HOLDER LEFT': ['Overdue', 'Get it back'] };
  var ASK = { lost: ['Where and when did you last have it?', 'e.g. 14th fairway about 9am'], damaged: ["What's wrong with it?", 'e.g. dropped on the path, screen cracked'], ok: ['Where was it, or what was fixed?', 'e.g. in the back of Workman 3'] };

  function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; }
  function show(view) { ['list', 'form', 'done'].forEach(function (v) { $(v).hidden = v !== view; }); $('open').hidden = view !== 'list' || !data.radios.length; window.scrollTo(0, 0); }

  function load() {
    return fetch(API + '?action=radios', { redirect: 'follow' }).then(json).then(ok).then(function (r) {
      data = r; $('loading').hidden = true; $('notice').hidden = true;
      var box = $('list'); box.innerHTML = '';
      if (!r.radios.length) box.appendChild(el('div', 'empty', 'No radios are on the register yet.'));
      r.radios.forEach(function (x) {
        var d = el('div', 'rad'), c = CHIP[x.state] || ['tosign', x.state];
        d.appendChild(el('span', 'k', x.radio)); d.appendChild(el('span', 'w', x.holder || 'Not given out')); d.appendChild(el('span', 'chip ' + c[0], c[1]));
        var s = [x.issued ? 'Since ' + day(x.issued) : '', x.mic ? 'Speaker mic ' + x.mic : ''].filter(Boolean).join(' · ');
        if (s) d.appendChild(el('span', 's', s));
        box.appendChild(d);
      });
      fill('name', r.staff.map(function (n) { return [n, n]; }), r.staff.indexOf(remembered()) >= 0 ? remembered() : '');
      var mine = r.radios.filter(function (x) { return x.holder && x.holder === remembered(); })[0];
      fill('radio', r.radios.map(function (x) { return [x.radio, x.radio + (x.holder ? ' · ' + x.holder : ' · spare')]; }), mine ? mine.radio : '');
      show('list');
    }).catch(function (e) { $('loading').hidden = true; $('notice').textContent = 'Could not load the radios (' + e.message + '). Check your signal and refresh. If a radio is lost, ring your supervisor.'; $('notice').hidden = false; });
  }
  function fill(id, opts, val) {
    var s = $(id); while (s.options.length > 1) s.remove(1);
    opts.forEach(function (o) { var e = document.createElement('option'); e.value = o[0]; e.textContent = o[1]; s.appendChild(e); });
    s.value = val;
  }
  function pick(w) {
    what = w;
    [].forEach.call(document.querySelectorAll('.what button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-w') === w)); });
    $('whereL').textContent = w ? ASK[w][0] : 'Details'; $('where').placeholder = w ? ASK[w][1] : ''; $('shot').hidden = w !== 'damaged';
  }
  [].forEach.call(document.querySelectorAll('.what button'), function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-w')); }); });
  $('open').addEventListener('click', function () { pick(''); $('where').value = ''; $('err').textContent = ''; photo = ''; $('pic').hidden = true; $('picT').textContent = '+ Photo of the damage'; show('form'); });
  $('cancel').addEventListener('click', function () { show('list'); });
  $('back').addEventListener('click', function () { $('done').hidden = true; $('loading').hidden = false; load(); });
  $('file').addEventListener('change', function () {
    var f = $('file').files[0]; if (!f) return;
    window.INSP.shrinkPhoto(f).then(function (d) { photo = d; $('pic').src = d; $('pic').hidden = false; $('picT').textContent = 'Photo added ✓'; }).catch(function (e) { $('err').textContent = e.message; }).then(function () { $('file').value = ''; });
  });
  $('send').addEventListener('click', function () {
    var b = { action: 'radioReport', name: $('name').value, radio: $('radio').value, what: what, where: $('where').value.trim(), ua: navigator.userAgent };
    var miss = !b.name ? 'Choose your name.' : !b.radio ? 'Choose the radio.' : !what ? 'Tap what has happened.' : !b.where ? ASK[what][0] : '';
    $('err').textContent = miss; if (miss) return;
    if (what === 'damaged' && photo) b.photo = photo;
    var btn = $('send'); btn.disabled = true; btn.textContent = 'Sending…';
    fetch(API, { method: 'POST', redirect: 'follow', body: JSON.stringify(b) }).then(json).then(ok).then(function (r) {
      $('doneT').textContent = r.radio + (what === 'ok' ? ' is back' : ' reported ' + what);
      $('doneP').textContent = !r.posted ? 'It is recorded, but the Slack alert did not send. Tell your supervisor now.' : what === 'lost' ? 'Andrew, Ben and Neil have been told. Keep looking, and report it found if it turns up.' : what === 'damaged' ? 'Andrew, Ben and Neil have been told. Give the radio to your supervisor.' : 'Thanks. Andrew, Ben and Neil have been told.';
      show('done');
    }).catch(function (e) { $('err').textContent = /fetch|network|load failed/i.test(e.message) ? 'No signal. It has not been sent. Try again, or ring your supervisor.' : e.message; }).then(function () { btn.disabled = false; btn.textContent = 'Send report'; });
  });
  load();
})();
