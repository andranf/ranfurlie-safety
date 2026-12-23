/* Running low: lunchroom and toilet supplies. ?at=toilets puts the toilet items first. #office=KEY opens the shopping list. */
const PLACES = ['Lunchroom', 'Shed toilets', 'Workshop', 'Office', '6th toilets', '15th toilets'];
const AT = (location.search.match(/[?&]at=(\w+)/) || [])[1] || '';
let D = null, pick = {}, where = AT === 'toilets' ? 'Shed toilets' : AT === 'lunchroom' ? 'Lunchroom' : '', id = '';
const list = () => { const a = Object.keys(pick).map(k => ({ item: k, level: pick[k] })), o = $('#other').value.trim(); if (o) a.push({ item: o, level: 'Low', other: true }); return a; };
function bar() { const a = list(); $('#bar').hidden = !a.length; $('#barT').textContent = a.map(x => x.item + (x.level === 'All gone' ? ' (all gone)' : '')).join(', '); }
function draw() {
  const g = [...new Set(D.supplies.map(s => s.group))]; if (AT === 'toilets') g.sort((a, b) => (b === 'Toilets') - (a === 'Toilets'));
  $('#groups').innerHTML = g.map(n => '<h2>' + esc(n) + '</h2><div class="chips">' + D.supplies.filter(s => s.group === n).map(s => { const t = D.low.find(l => l.item === s.item), p = pick[s.item]; return '<button type="button" class="chip ' + (p === 'Low' ? 'low' : p ? 'gone' : t ? 'told' : '') + '" data-i="' + esc(s.item) + '" aria-label="' + esc(s.item + (p ? ', ' + p.toLowerCase() : t ? ', already reported ' + t.when : '')) + '">' + esc(s.item) + (p ? '<small>' + (p === 'Low' ? 'low' : 'all gone') + '</small>' : '') + '</button>'; }).join('') + '</div>').join('') +
    (D.low.length ? '<p class="n" style="margin-top:14px">Orange dot: Andrew already knows. Only tap it if it has run out completely.</p>' : '');
  $$('#groups .chip').forEach(b => b.onclick = () => { const i = b.dataset.i, t = D.low.find(l => l.item === i); pick[i] = pick[i] === 'All gone' ? '' : pick[i] === 'Low' || t ? 'All gone' : 'Low'; if (!pick[i]) delete pick[i]; draw(); });
  $('#where').innerHTML = PLACES.map(p => '<button type="button" class="chip" aria-pressed="' + (where === p) + '">' + p + '</button>').join('');
  $$('#where .chip').forEach(b => b.onclick = () => { where = where === b.textContent ? '' : b.textContent; draw(); });
  bar();
}
async function send() {
  const b = $('#send'), items = list(); $('#err').textContent = ''; b.disabled = true; b.textContent = 'Sending\u2026';
  try {
    id = id || newId(); const r = await call({ action: 'supReq', items, where, name: $('#name').value, id });
    id = ''; pick = {}; $('#other').value = ''; const sent = r.sent || [];
    $('#main').hidden = true; $('#bar').hidden = true; $('#done').hidden = false; $('#doneH').textContent = sent.length || r.repeat ? 'Sent to Andrew' : 'Andrew already knows';
    $('#doneP').textContent = (sent.length ? sent : r.already || items.map(i => i.item)).join(', '); scrollTo(0, 0);
  } catch (e) { $('#err').textContent = e.message; $('#err').scrollIntoView({ block: 'center' }); } finally { b.disabled = false; b.textContent = 'Send'; }
}
async function office(key) {
  document.body.classList.add('office'); $('#main').hidden = true; $('#off').hidden = false; let O;
  try { O = await call({ action: 'storesOffice', key }); } catch (e) { $('#off').innerHTML = '<p class="err">' + esc(e.message) + '</p>'; return; }
  const s = O.supplies.sort((a, b) => (b.Level === 'All gone') - (a.Level === 'All gone'));
  $('#off').innerHTML = '<h2>Shopping list</h2>' + (s.length ? '<div class="card">' + s.map((x, i) => '<div class="row"><input type="checkbox" class="box" id="s' + i + '" data-x="' + i + '"><label class="grow" for="s' + i + '"><b>' + esc(x.Item) + '</b><small>' + esc([x.Where, x.Name, day(x.When), x.Note].filter(Boolean).join(', ')) + '</small></label><span class="tag ' + (x.Level === 'All gone' ? 'r' : 'o') + '">' + esc(x.Level) + '</span></div>').join('') + '</div><div class="acts"><button class="go sm" id="bought">Ticked items are bought</button></div>' : '<p class="n">Nothing is running low.</p>') + '<div class="acts"><a class="go sm q" style="text-decoration:none" href="uniform.html#office">Uniform orders and register</a></div><p class="err" id="offErr"></p>';
  const b = $('#bought'); if (b) b.onclick = async () => { const rows = $$('#off .box:checked').map(c => s[c.dataset.x]).map(x => ({ row: x.row, ref: x.Ref })); if (!rows.length) return; b.disabled = true; try { await call({ action: 'storesUpdate', key, tab: 'supplies', status: 'Bought', rows }); await office(key); } catch (e) { $('#offErr').textContent = e.message; b.disabled = false; } };
}
(async () => {
  const key = officeKey();
  if (key) { $('#load').hidden = true; return office(key); }
  D = firstLists(); $('#load').hidden = true; $('#main').hidden = false; nameSelect($('#name'), D.staff, 'Optional'); $('#other').oninput = bar; $('#send').onclick = send;
  $('#again').onclick = async () => { $('#done').hidden = true; $('#main').hidden = false; try { D = await liveLists(); } catch (e) {} draw(); };
  draw();
  try { D = await liveLists(); nameSelect($('#name'), D.staff, 'Optional'); draw(); } catch (e) { if (!D.staff.length) $('#name').options[0].textContent = 'Optional'; }
})();
