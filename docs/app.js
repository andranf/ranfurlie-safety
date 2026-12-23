(function () {
  'use strict';

  var CFG = window.SAFETY_CONFIG || {};
  var API = String(CFG.API_URL || '').trim();
  var $ = function (id) { return document.getElementById(id); };

  function safe(storeName) {
    return {
      get: function (k) { try { return window[storeName].getItem(k); } catch (e) { return null; } },
      set: function (k, v) { try { window[storeName].setItem(k, v); } catch (e) {} },
      del: function (k) { try { window[storeName].removeItem(k); } catch (e) {} }
    };
  }
  var local = safe('localStorage');

  var lib = null;      // { docs, staff, categories, declaration }
  var me = null;       // { name, items, counts }
  var tab = 'mine';
  var browsing = false;
  var current = null;  // doc open in the viewer
  var timer = null;
  var openedAt = 0;
  var pushed = false;

  /* ------------------------------------------------------------ api */

  function get() {
    return fetch(API + '?action=library', { redirect: 'follow' }).then(function (r) { return r.json(); }).then(check);
  }
  function post(body) {
    return fetch(API, { method: 'POST', redirect: 'follow', body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).then(check);
  }
  function check(res) {
    if (!res || res.ok !== true) throw new Error((res && res.error) || 'Something went wrong. Try again.');
    return res;
  }

  /* ---------------------------------------------------------- dates */

  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmt(key) {
    if (!key) return '';
    var p = key.split('-');
    var y = Number(p[0]);
    var s = Number(p[2]) + ' ' + MON[Number(p[1]) - 1];
    return y === new Date().getFullYear() ? s : s + ' ' + String(y).slice(2);
  }

  /* ----------------------------------------------------------- init */

  function init() {
    if (!API) {
      notice('This page is being set up. Check back soon.');
      return;
    }
    $('foot').textContent = 'Loading documents…';
    get().then(function (res) {
      lib = res;
      $('foot').textContent = 'Signed records go to the course maintenance safety register. Questions about a procedure? Ask your supervisor before you start the job.';
      fillNames();
      // Personal link from a Slack reminder (?u=...) signs you straight in and is remembered.
      var m = /[?&]u=([0-9a-f]{6,20})/i.exec(location.search);
      if (m) {
        return signIn({ action: 'me', u: m[1].toLowerCase() }).then(function () {
          // drop the personal link from the address bar, keep a ?doc= so the document still opens
          var dm = /[?&]doc=([A-Za-z]{2,4}-\d{1,3})/.exec(location.search);
          try { history.replaceState({}, '', location.pathname + (dm ? '?doc=' + dm[1] : '')); } catch (e) {}
        }).catch(function (x) {
          showSignin();
          $('signinErr').textContent = x.message;
        });
      }
      var last = local.get('rs_name');
      if (last && lib.staff.indexOf(last) >= 0) {
        return signIn({ action: 'me', name: last }).catch(function () { local.del('rs_name'); showSignin(); });
      }
      showSignin();
    }).then(function () {
      // a ?doc= link (e.g. from Slack) opens once we know who you are; first-timers pick their name first
      if (me) openFromUrl();
    }).catch(function (e) {
      $('foot').textContent = '';
      notice('Could not load the documents (' + e.message + '). Check your signal and refresh.');
    });
  }

  function signIn(body) {
    return post(body).then(function (r) {
      local.set('rs_name', r.name);
      browsing = false;
      setMe(r);
      showDash();
    });
  }

  function parseJSON(s) { try { return JSON.parse(s); } catch (e) { return null; } }

  function notice(text) {
    var n = $('notice');
    n.textContent = text;
    n.hidden = false;
  }

  function fillNames() {
    var sel = $('nameSel');
    lib.staff.forEach(function (n) {
      var o = document.createElement('option');
      o.value = n; o.textContent = n;
      sel.appendChild(o);
    });
    var last = local.get('rs_name');
    if (last && lib.staff.indexOf(last) >= 0) sel.value = last;
  }

  /* -------------------------------------------------------- sign in */

  function showSignin() {
    $('signin').hidden = false;
    $('dash').hidden = true;
    $('who').hidden = true;
    $('signinErr').textContent = '';
    $('signinBtn').textContent = 'Continue';
  }

  $('signinForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('nameSel').value;
    var err = $('signinErr');
    err.textContent = '';
    if (!name) { err.textContent = 'Choose your name.'; return; }
    var btn = $('signinBtn');
    btn.disabled = true; btn.textContent = 'Loading…';
    signIn({ action: 'me', name: name }).then(openFromUrl).catch(function (x) {
      err.textContent = x.message;
    }).then(function () {
      btn.disabled = false;
      btn.textContent = 'Continue';
    });
  });

  $('browseOnly').addEventListener('click', function () {
    browsing = true;
    tab = 'all';
    showDash();
  });

  $('signOut').addEventListener('click', function () {
    local.del('rs_name');
    me = null;
    location.href = location.pathname;
  });

  function setMe(r) {
    me = { name: r.name, items: r.items || {}, counts: r.counts || {}, radio: r.radio || null };
  }

  function refreshMe() {
    if (!me) return Promise.resolve();
    return post({ action: 'me', name: me.name }).then(function (r) { setMe(r); render(); }).catch(function () {});
  }

  /* ---------------------------------------------------------- list */

  function showDash() {
    $('signin').hidden = true;
    $('dash').hidden = false;
    if (me) {
      $('who').hidden = false;
      $('whoName').textContent = me.name;
      $('tabMine').hidden = false;
    } else {
      $('tabMine').hidden = true;
      tab = 'all';
    }
    render();
  }

  $('tabMine').addEventListener('click', function () { tab = 'mine'; render(); });
  $('tabAll').addEventListener('click', function () { tab = 'all'; render(); });
  $('search').addEventListener('input', render);

  var ORDER = { 'Overdue': 0, 'Due soon': 1, 'To sign': 2, 'Current': 3 };
  var SECTION = { 'Overdue': 'Overdue', 'Due soon': 'Due soon', 'To sign': 'To sign', 'Current': 'Up to date' };

  function render() {
    $('tabMine').setAttribute('aria-selected', String(tab === 'mine'));
    $('tabAll').setAttribute('aria-selected', String(tab === 'all'));
    renderPills();
    var list = $('list');
    list.innerHTML = '';
    var q = $('search').value.trim().toLowerCase();
    var docs = lib.docs.filter(function (d) {
      return !q || (d.code + ' ' + d.title + ' ' + d.summary + ' ' + d.category).toLowerCase().indexOf(q) >= 0;
    });
    if (!lib.docs.length) { list.appendChild(empty('No documents have been uploaded yet.')); return; }

    if (tab === 'mine' && me) {
      var mine = docs.filter(function (d) { var i = me.items[d.code]; return i && i.required; });
      mine.sort(function (a, b) {
        var ia = me.items[a.code], ib = me.items[b.code];
        return (ORDER[ia.status] - ORDER[ib.status]) || ((ia.due || '') < (ib.due || '') ? -1 : (ia.due || '') > (ib.due || '') ? 1 : 0);
      });
      if (!mine.length) { list.appendChild(empty(q ? 'Nothing on your list matches that.' : 'Nothing on your list right now.')); return; }
      var sec = '';
      mine.forEach(function (d) {
        var s = me.items[d.code].status;
        if (SECTION[s] !== sec) { sec = SECTION[s]; list.appendChild(heading(sec)); }
        list.appendChild(row(d));
      });
      return;
    }

    if (!docs.length) { list.appendChild(empty('No documents match that.')); return; }
    var cat = '';
    docs.forEach(function (d) {
      if (d.category !== cat) { cat = d.category; list.appendChild(heading(cat)); }
      list.appendChild(row(d));
    });
  }

  function renderPills() {
    var box = $('pills');
    box.innerHTML = '';
    if (!me) { box.hidden = true; return; }
    box.hidden = false;
    [['overdue', 'Overdue', 'Overdue'], ['soon', 'Due soon', 'Due soon'], ['tosign', 'To sign', 'To sign'], ['current', 'Current', 'Up to date']].forEach(function (p) {
      var el = document.createElement('div');
      el.className = 'pill ' + p[0];
      var n = document.createElement('div'); n.className = 'n'; n.textContent = String(me.counts[p[1]] || 0);
      var l = document.createElement('div'); l.className = 'l'; l.textContent = p[2];
      el.appendChild(n); el.appendChild(l);
      box.appendChild(el);
    });
  }

  function heading(t) { var h = document.createElement('div'); h.className = 'group'; h.textContent = t; return h; }
  function empty(t) { var e = document.createElement('div'); e.className = 'empty'; e.textContent = t; return e; }

  function chipFor(d) {
    var risk = d.risk + ' risk';
    if (!me) return { cls: 'optional', text: risk };
    var i = me.items[d.code];
    if (!i || !i.required) return { cls: 'optional', text: i && i.signed ? 'Signed ' + fmt(i.signed) : 'Not on your list' };
    if (i.status === 'Overdue') return { cls: 'Overdue', text: 'Overdue' };
    if (i.status === 'Due soon') return { cls: 'soon', text: 'Due ' + fmt(i.due) };
    if (i.status === 'To sign') return { cls: 'tosign', text: (i.outdated ? 'Updated · sign by ' : 'Sign by ') + fmt(i.due) };
    return { cls: 'Current', text: '✓ to ' + fmt(i.validUntil) };
  }

  function row(d) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'doc';
    var bar = document.createElement('span'); bar.className = 'risk ' + d.risk; bar.title = d.risk + ' risk';
    var main = document.createElement('div'); main.className = 'doc-main';
    var t = document.createElement('div'); t.className = 'doc-title';
    var c = document.createElement('span'); c.className = 'doc-code'; c.textContent = d.code;
    t.appendChild(c); t.appendChild(document.createTextNode(d.title));
    main.appendChild(t);
    if (d.summary) { var s = document.createElement('div'); s.className = 'doc-sum'; s.textContent = d.summary; main.appendChild(s); }
    if (radiosFor(d).length) { var rt = document.createElement('div'); rt.className = 'doc-tag'; rt.textContent = 'Photos of your radio needed: ' + radiosFor(d).map(function (r) { return r.radio; }).join(', '); main.appendChild(rt); }
    if (quizOf(d)) { var tg = document.createElement('div'); tg.className = 'doc-tag'; tg.textContent = 'Training · ' + d.quiz.length + '-question knowledge check'; main.appendChild(tg); }
    var ch = chipFor(d);
    var chip = document.createElement('span'); chip.className = 'chip ' + ch.cls; chip.textContent = ch.text;
    b.appendChild(bar); b.appendChild(main); b.appendChild(chip);
    b.addEventListener('click', function () { openDoc(d.code, true); });
    return b;
  }

  /* -------------------------------------------------------- viewer */

  function openFromUrl() {
    var m = /[?&]doc=([A-Za-z]{2,4}-\d{1,3})/.exec(location.search);
    if (m && lib && !current) openDoc(m[1].toUpperCase(), false);
  }

  var EASY_CSS = [
    'html{-webkit-text-size-adjust:100%}',
    'body,body.doc-content{max-width:none!important;margin:0!important;padding:16px 16px 48px!important;background:#fff!important;color:#1b1f1d;',
    'font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important}',
    'p,li,td,th,span,a{font-size:16px!important;line-height:1.45!important;font-family:inherit!important}',
    'p{margin:0 0 6px!important;text-indent:0!important}',
    'li{margin-left:0!important}',
    'ul,ol{padding-left:22px!important;margin:4px 0 8px!important}',
    'li p, li span{margin:0!important}',
    'h1,h2,h3,h4{line-height:1.25!important;margin:14px 0 6px!important}',
    'h1 span,h2 span{font-size:20px!important}h3 span,h4 span{font-size:17px!important}',
    'table{width:100%!important;max-width:100%!important;margin:0 0 14px!important;border-collapse:collapse!important}',
    'tr{height:auto!important}',
    'td,th{width:auto!important;height:auto!important;padding:8px 10px!important;vertical-align:top!important}',
    '[style*="justify"]{text-align:left!important}',
    'img{width:auto!important;height:auto!important;max-width:100%!important;max-height:170px!important;object-fit:contain;margin:0!important;transform:none!important}',
    'span[style*="inline-block"]{width:auto!important;height:auto!important;max-width:100%!important;margin:0!important;transform:none!important}',
    '@media (max-width:640px){',
    ' table,tbody{display:block!important;width:100%!important}',
    /* each row becomes a strip; cells stack (logo | title, photo | hazards, dates) */
    ' tr{display:flex!important;flex-wrap:wrap!important;width:100%!important}',
    ' td{flex:1 1 100%!important;box-sizing:border-box!important;min-width:0!important}',
    /* rows of 4+ short cells (PPE icons and their labels) stay side by side so icons line up with labels */
    ' tr:has(> td:nth-child(4)) > td{flex:1 1 0!important;padding:6px 2px!important;text-align:center!important}',
    ' tr:has(> td:nth-child(4)) > td p,tr:has(> td:nth-child(4)) > td span{font-size:11.5px!important;line-height:1.25!important;text-align:center!important}',
    ' tr:has(> td:nth-child(4)) img{max-width:46px!important;max-height:46px!important}',
    '}'
  ].join('\n');

  var easyCache = {};
  var mode = 'auto';

  // Swap in a brand-new iframe: its first load replaces the blank page instead of adding a
  // browser history entry, so the back arrow (and the phone's Back gesture) still closes the viewer.
  function freshFrame(id) {
    var old = $(id), f = old.cloneNode(false);
    f.removeAttribute('src'); f.removeAttribute('srcdoc'); f.removeAttribute('data-key');
    old.parentNode.replaceChild(f, old);
    return f;
  }

  function preferEasy() {
    if (mode !== 'auto') return mode === 'easy';
    return window.innerWidth <= 760;
  }

  function setMode(easy) {
    $('vModeEasy').setAttribute('aria-pressed', String(easy));
    $('vModeOrig').setAttribute('aria-pressed', String(!easy));
    $('vEasy').hidden = !easy;
    $('vFrame').hidden = easy;
  }

  function showEasy(d) {
    var key = d.code + '@' + d.version;
    var render = function (html) {
      if (!current || current.code !== d.code) return;
      $('vLoading').hidden = true;
      if (!html) {               // no phone copy yet: fall back to the original
        $('vModes').hidden = true;
        setMode(false);
        return;
      }
      $('vModes').hidden = false;
      var doc = html.replace(/<head>/i, '<head><meta name="viewport" content="width=device-width, initial-scale=1"><base target="_blank"><style>' + EASY_CSS + '</style>');
      if ($('vEasy').getAttribute('data-key') !== key) { $('vEasy').srcdoc = doc; $('vEasy').setAttribute('data-key', key); }
      setMode(preferEasy());
    };
    if (easyCache[key] !== undefined) { render(easyCache[key]); return; }
    $('vLoading').hidden = !preferEasy();
    fetch(API + '?action=doc&code=' + encodeURIComponent(d.code), { redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (res) { easyCache[key] = (res && res.ok && res.html) || ''; render(easyCache[key]); })
      .catch(function () { render(''); });
  }

  $('vModeEasy').addEventListener('click', function () { mode = 'easy'; setMode(true); });
  $('vModeOrig').addEventListener('click', function () { mode = 'orig'; setMode(false); });

  function openDoc(code, push) {
    var d = lib.docs.filter(function (x) { return x.code === code; })[0];
    if (!d) return;
    current = d;
    $('vTitle').textContent = d.title;
    var meta = $('vMeta');
    meta.textContent = d.code + ' · v' + d.version + ' ';
    var rk = document.createElement('span'); rk.className = 'rk ' + d.risk; rk.textContent = d.risk + ' risk';
    meta.appendChild(rk);
    if (quizOf(d)) meta.appendChild(document.createTextNode(' · knowledge check'));
    quiz = null;
    $('vQuiz').hidden = true;
    $('viewer').classList.remove('quizzing');
    freshFrame('vFrame').src = d.preview;
    $('vOpen').href = d.open || d.preview;
    $('vModes').hidden = true;
    freshFrame('vEasy').hidden = true;
    $('vFrame').hidden = preferEasy();
    $('viewer').hidden = false;
    document.body.style.overflow = 'hidden';
    if (push) { try { history.pushState({ doc: code }, '', '?doc=' + encodeURIComponent(code)); pushed = true; } catch (e) {} }
    showEasy(d);

    $('vDone').hidden = true;
    $('vErr').textContent = '';
    $('vDeclare').checked = false;
    $('vDeclText').textContent = lib.declaration;
    var signable = !!me;
    showWho(d);
    $('vNeedSignin').hidden = signable;
    $('vTimer').hidden = !signable;
    $('vReady').hidden = true;
    $('vForm').hidden = true;
    $('viewer').classList.remove('signing');
    if (!signable) return;
    var item = me.items[d.code];
    if (item && item.required && item.status === 'Current') {
      $('vTimerText').textContent = '✓ Signed — current until ' + fmt(item.validUntil);
      $('vBar').style.width = '100%';
      return;
    }
    startTimer(d.readSeconds);
  }

  // Who is signing, at the top of the document and again above the signature (phones and shared PCs remember the last name).
  function showWho(d) {
    var i = me && me.items[d.code], done = !!(i && i.required && i.status === 'Current');
    [].forEach.call(document.querySelectorAll('.v-who'), function (w) {
      w.hidden = !me;
      if (!me) return;
      w.querySelector('.v-who-l').textContent = done ? 'Signed in as' : 'Signing as';
      w.querySelector('.v-who-n').textContent = me.name;
    });
  }
  // Not you? - forget the name, ask again, then come back to the same document.
  document.addEventListener('click', function (e) {
    if (!e.target.classList || !e.target.classList.contains('v-not-me')) return;
    local.del('rs_name');
    location.href = location.pathname + (current ? '?doc=' + encodeURIComponent(current.code) + (/[?&]then=keys(?=&|$)/.test(location.search) ? '&then=keys' : '') : '');
  });

  function startTimer(need) {
    stopTimer();
    openedAt = Date.now();
    var tick = function () {
      var secs = (Date.now() - openedAt) / 1000;
      var left = Math.max(0, Math.ceil(need - secs));
      $('vBar').style.width = Math.min(100, secs / need * 100) + '%';
      if (left > 0) {
        $('vTimerText').textContent = 'Read it through · ' + (quizOf(current) ? 'knowledge check' : 'signing') + ' opens in ' + Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2);
      } else {
        $('vTimerText').textContent = 'Read it all?';
        readyLabel();
        $('vReady').hidden = false;
        stopTimer();
      }
    };
    tick();
    timer = setInterval(tick, 500);
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  $('vReady').addEventListener('click', function () {
    if (quizOf(current) && !(quiz && quiz.done)) { startQuiz(); return; }
    showSignForm();
  });

  function showSignForm() {
    $('vReady').hidden = true;
    $('vTimer').hidden = true;
    $('vForm').hidden = false;
    buildRadio();
    $('viewer').classList.add('signing');
    sizeSig();
    updateSubmit();
  }

  $('vKeepReading').addEventListener('click', function () {
    $('vForm').hidden = true;
    $('vTimer').hidden = false;
    readyLabel();
    $('vReady').hidden = false;
    $('viewer').classList.remove('signing');
  });

  /* ------------------------------------------------ knowledge check */
  // Questions come from the Questions tab. Every one must be answered correctly before signing:
  // a wrong answer shows why, and the question comes back round at the end (options reshuffled).

  var quiz = null;   // { code, items, queue, answers: {n: optionIndex}, first: {n: bool}, done }

  function quizOf(d) { return d && d.quiz && d.quiz.length ? d.quiz : null; }
  function pretty(t) { return String(t).replace(/ - /g, ' – '); }

  function readyLabel() {
    var q = quizOf(current);
    $('vReady').textContent = !q ? 'Ready to sign' : quiz && quiz.done ? 'Continue to sign' : quiz ? 'Continue knowledge check' : 'Start knowledge check';
  }

  function startQuiz() {
    var items = quizOf(current);
    if (!quiz || quiz.code !== current.code) {
      quiz = { code: current.code, items: items, queue: items.map(function (_, i) { return i; }), answers: {}, first: {}, done: false };
    }
    $('vReady').hidden = true;
    $('viewer').classList.add('quizzing');
    $('vQuiz').hidden = false;
    $('vQuiz').scrollTop = 0;
    if (quiz.done) showQuizDone(); else showQuestion();
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function quizProgress() {
    var right = Object.keys(quiz.answers).length, total = quiz.items.length;
    $('qBar').style.width = Math.round(right / total * 100) + '%';
    return { right: right, total: total };
  }

  function showQuestion() {
    var item = quiz.items[quiz.queue[0]];
    var pr = quizProgress();
    $('qCount').textContent = 'Question ' + Math.min(pr.right + 1, pr.total) + ' of ' + pr.total;
    $('qAsk').hidden = false;
    $('qDone').hidden = true;
    $('qAgain').hidden = !(item.n in quiz.first);
    $('qText').textContent = pretty(item.q);
    $('qFb').hidden = true;
    $('qNext').hidden = true;
    var box = $('qOpts');
    box.innerHTML = '';
    shuffle(item.options.map(function (_, i) { return i; })).forEach(function (oi, pos) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'q-opt';
      b.setAttribute('data-i', String(oi));
      var k = document.createElement('span'); k.className = 'k'; k.textContent = 'ABCD'.charAt(pos);
      var t = document.createElement('span'); t.textContent = pretty(item.options[oi]);
      b.appendChild(k); b.appendChild(t);
      b.addEventListener('click', function () { answer(item, oi); });
      box.appendChild(b);
    });
    $('vQuiz').scrollTop = 0;
  }

  function answer(item, oi) {
    var right = oi === item.answer;
    if (!(item.n in quiz.first)) quiz.first[item.n] = right;
    var opts = $('qOpts').children;
    for (var i = 0; i < opts.length; i++) {
      var b = opts[i], bi = Number(b.getAttribute('data-i'));
      b.disabled = true;
      if (bi === oi) b.classList.add(right ? 'right' : 'wrong');
      else if (bi === item.answer && !right) b.classList.add('right');
      else b.classList.add('dim');
    }
    var fb = $('qFb');
    fb.className = 'q-fb ' + (right ? 'ok' : 'no');
    $('qFbHead').textContent = right ? 'Correct.' : 'Not quite.';
    $('qWhy').textContent = pretty(item.why || '') + (right ? '' : ' This one will come back at the end.');
    fb.hidden = false;
    var idx = quiz.queue.shift();
    if (right) quiz.answers[item.n] = oi; else quiz.queue.push(idx);
    quizProgress();
    $('qNext').textContent = quiz.queue.length ? 'Next question' : 'Finish';
    $('qNext').hidden = false;
    setTimeout(function () { try { $('qNext').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }, 50);
  }

  $('qNext').addEventListener('click', function () {
    if (quiz.queue.length) showQuestion(); else { quiz.done = true; showQuizDone(); }
  });

  function firstTimeRight() {
    return quiz.items.filter(function (it) { return quiz.first[it.n] === true; }).length;
  }

  function showQuizDone() {
    var pr = quizProgress();
    $('qCount').textContent = 'All ' + pr.total + ' questions answered';
    $('qAsk').hidden = true;
    $('qDone').hidden = false;
    var ft = firstTimeRight();
    $('qScore').textContent = ft === pr.total ? 'You got every question right first time.' : 'You got ' + ft + ' of ' + pr.total + ' right first time, and the rest on the second go.';
    $('vQuiz').scrollTop = 0;
  }

  function hideQuiz() {
    $('vQuiz').hidden = true;
    $('viewer').classList.remove('quizzing');
  }

  $('qSign').addEventListener('click', function () { hideQuiz(); showSignForm(); });
  $('qBackDoc').addEventListener('click', function () {
    hideQuiz();
    $('vTimer').hidden = false;
    readyLabel();
    $('vReady').hidden = false;
  });

  /* ------------------------------------------------- radio photos */
  // Radio procedure only: anyone holding a radio adds two photos of it and ticks the terms before signing.

  var radioStep = null;   // { code, list, photos: { R01: { front, back } } }
  var session = safe('sessionStorage');

  function radiosFor(d) {
    return me && me.radio && d && d.code === me.radio.code ? me.radio.list || [] : [];
  }
  function radioKey(label, side) { return 'rs_radio_' + me.name + '_' + label + '_' + side; }

  function buildRadio() {
    var box = $('vRadio'), list = radiosFor(current);
    box.hidden = !list.length;
    if (!list.length) { radioStep = null; box.innerHTML = ''; return; }
    if (radioStep && radioStep.code === current.code && box.children.length) return;   // came back from Keep reading
    box.innerHTML = '';
    radioStep = { code: current.code, list: list, photos: {} };
    list.forEach(function (r) {
      radioStep.photos[r.radio] = {};
      var h = document.createElement('div'); h.className = 'radio-h';
      var b = document.createElement('strong'); b.textContent = 'Your radio: ' + r.radio;
      h.appendChild(b);
      h.appendChild(document.createTextNode((r.serialEnd ? ' · serial ends ' + r.serialEnd : '') + (r.mic ? ' · speaker mic ' + r.mic : '')));
      box.appendChild(h);
      var row = document.createElement('div'); row.className = 'radio-shots';
      row.appendChild(shot(r.radio, 'front', 'Front', 'Whole radio' + (r.mic ? ' and speaker mic' : '')));
      row.appendChild(shot(r.radio, 'back', 'Back', 'Label ' + r.radio + ' showing'));
      box.appendChild(row);
    });
    (me.radio.terms || []).forEach(function (t) {
      var l = document.createElement('label'); l.className = 'check';
      var c = document.createElement('input'); c.type = 'checkbox'; c.className = 'radio-tick'; c.addEventListener('change', updateSubmit);
      var s = document.createElement('span'); s.textContent = t.text;
      l.appendChild(c); l.appendChild(s); box.appendChild(l);
    });
  }

  function shot(label, side, title, hint) {
    var l = document.createElement('label'); l.className = 'shot';
    var img = document.createElement('img'); img.alt = title + ' of radio ' + label; img.hidden = true;
    var t = document.createElement('span'); t.className = 'shot-t'; t.textContent = '+ ' + title;
    var h = document.createElement('span'); h.className = 'shot-h'; h.textContent = hint;
    var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.setAttribute('aria-label', title + ' photo of radio ' + label);
    var use = function (data) {
      radioStep.photos[label][side] = data;
      img.src = data; img.hidden = false; l.classList.add('has');
      t.textContent = title + ' ✓'; h.textContent = 'Tap to retake';
    };
    var kept = session.get(radioKey(label, side));   // some phones reload the page when the camera opens
    if (kept) use(kept);
    f.addEventListener('change', function () {
      var file = f.files && f.files[0];
      if (!file) return;
      t.textContent = 'Loading…'; $('vErr').textContent = '';
      window.INSP.shrinkPhoto(file).then(function (data) { use(data); session.set(radioKey(label, side), data); }).catch(function () {
        t.textContent = radioStep.photos[label][side] ? title + ' ✓' : '+ ' + title;
        $('vErr').textContent = 'That photo could not be read. Take it again.';
      }).then(function () { f.value = ''; updateSubmit(); });
    });
    l.appendChild(img); l.appendChild(t); l.appendChild(h); l.appendChild(f);
    return l;
  }

  function radioReady() {
    if (!radioStep) return true;
    var ticks = $('vRadio').querySelectorAll('.radio-tick');
    for (var i = 0; i < ticks.length; i++) if (!ticks[i].checked) return false;
    return radioStep.list.every(function (r) { var p = radioStep.photos[r.radio]; return p && p.front && p.back; });
  }

  function clearRadio() {
    if (!radioStep) return;
    radioStep.list.forEach(function (r) { session.del(radioKey(r.radio, 'front')); session.del(radioKey(r.radio, 'back')); });
    radioStep = null; $('vRadio').innerHTML = '';
  }

  function closeViewer() {
    radioStep = null; $('vRadio').innerHTML = '';
    stopTimer();
    $('viewer').hidden = true;
    $('viewer').classList.remove('signing');
    freshFrame('vFrame');
    freshFrame('vEasy').hidden = true;
    document.body.style.overflow = '';
    current = null;
  }

  $('vBack').addEventListener('click', function () {
    if (pushed) { pushed = false; history.back(); } else { closeViewer(); try { history.replaceState({}, '', location.pathname); } catch (e) {} }
  });
  window.addEventListener('popstate', function () { if (current) closeViewer(); pushed = false; });

  $('vDeclare').addEventListener('change', updateSubmit);

  function updateSubmit() {
    var ready = !$('vForm').hidden && $('vDeclare').checked && hasInk() && radioReady();
    $('vSubmit').disabled = !ready;
  }

  $('vSubmit').addEventListener('click', function () {
    if (!current || !me) return;
    var d = current;
    var btn = $('vSubmit');
    btn.disabled = true; btn.textContent = 'Signing…';
    $('vErr').textContent = '';
    var body = {
      action: 'sign', name: me.name, code: d.code, version: d.version,
      readSeconds: Math.round((Date.now() - openedAt) / 1000), declare: true,
      signature: exportSig(), ua: navigator.userAgent
    };
    if (quizOf(d) && quiz && quiz.code === d.code && quiz.done) { body.answers = quiz.answers; body.quizFirstTry = firstTimeRight(); }
    if (radioStep) { body.radioPhotos = radioStep.photos; body.radioAgree = true; }
    post(body).then(function (r) {
      clearRadio();
      $('vForm').hidden = true;
      $('vTimer').hidden = true;
      $('viewer').classList.remove('signing');
      var done = $('vDone');
      done.innerHTML = '';
      var tk = document.createElement('div'); tk.className = 'tick'; tk.textContent = '✓';
      var big = document.createElement('div'); big.className = 'big'; big.textContent = 'Signed — ' + d.title;
      var p = document.createElement('p'); p.className = 'muted';
      p.appendChild(document.createTextNode(r.signedAt + ' · receipt '));
      var rc = document.createElement('span'); rc.className = 'rc'; rc.textContent = r.receipt;
      p.appendChild(rc);
      p.appendChild(document.createTextNode(' · current until ' + fmt(r.validUntil)));
      var back = document.createElement('button'); back.type = 'button'; back.className = 'btn primary'; back.textContent = 'Back to my list';
      back.addEventListener('click', function () { $('vBack').click(); });
      if (/[?&]then=keys(?=&|$)/.test(location.search)) {
        // Came from the shed key page to sign the key SOP - send them straight back to take the key.
        back = document.createElement('a'); back.className = 'btn primary'; back.textContent = 'Back to shed keys';
        back.href = 'keys.html?out'; back.style.display = 'inline-block'; back.style.textDecoration = 'none';
      }
      done.appendChild(tk); done.appendChild(big); done.appendChild(p); done.appendChild(back);
      done.hidden = false;
      if (me.items[d.code]) {
        var i = me.items[d.code];
        var now = new Date();
        i.status = 'Current'; i.validUntil = r.validUntil; i.outdated = false;
        i.signed = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
      }
      refreshMe();
    }).catch(function (x) {
      $('vErr').textContent = x.message;
      if (/updated|no longer available/i.test(x.message)) get().then(function (res) { lib = res; render(); }).catch(function () {});
    }).then(function () {
      btn.textContent = 'Sign';
      updateSubmit();
    });
  });

  /* ------------------------------------------------- signature pad */

  var canvas = $('sig');
  var g = null, drawing = false, last = null, ink = 0, minX = 1e9, maxX = -1e9;

  function sizeSig() {
    var r = canvas.getBoundingClientRect();
    var dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#14231C';
    clearSig();
  }
  function clearSig() {
    if (g) g.clearRect(0, 0, canvas.width, canvas.height);
    ink = 0; minX = 1e9; maxX = -1e9;
    $('sigHint').hidden = false;
    updateSubmit();
  }
  function hasInk() { return ink > 12 && (maxX - minX) > 40; }
  function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  canvas.addEventListener('pointerdown', function (e) {
    if (!g) sizeSig();
    drawing = true; last = pos(e);
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    $('sigHint').hidden = true;
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drawing) return;
    var p = pos(e);
    g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke();
    last = p; ink++; minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    e.preventDefault();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
    canvas.addEventListener(ev, function () { if (drawing) { drawing = false; updateSubmit(); } });
  });
  $('sigClear').addEventListener('click', clearSig);
  window.addEventListener('resize', function () { if (!$('vForm').hidden && !hasInk()) sizeSig(); });

  function exportSig() {
    var w = 600, h = Math.max(120, Math.round(600 * canvas.height / Math.max(1, canvas.width)));
    var off = document.createElement('canvas');
    off.width = w; off.height = h;
    var o = off.getContext('2d');
    o.fillStyle = '#FFFFFF'; o.fillRect(0, 0, w, h);
    o.drawImage(canvas, 0, 0, w, h);
    return off.toDataURL('image/png');
  }

  init();
})();
