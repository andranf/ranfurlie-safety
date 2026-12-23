/* Uniform: ask for gear, sign for gear, see what you have. #office=KEY opens the order list and the register. */
const ICON={"Work boots": "<path d=\"M13 6h12v14l11 5c3 1.400 5 3.500 5 7v4H8V14c0-3 2-8 5-8z\"/><path d=\"M8 36v4h33v-4M16 12h9M16 17h9\"/>", "Work pants": "<path d=\"M13 6h22l3 36H27l-3-24-3 24H10z\"/><path d=\"M13 12h22\"/>", "Work shorts": "<path d=\"M11 10h26l4 24H28l-4-12-4 12H7z\"/><path d=\"M11 16h26M24 16v6\"/>", "Polo shirt": "<path d=\"M17 7 6 13l4 10 5-2v20h18V21l5 2 4-10-11-6-7 5z\"/><path d=\"M24 12v9\"/>", "Hoodie or jumper": "<path d=\"M17 9 7 15l-1 22h7l1-13v17h20V24l1 13h7l-1-22-10-6c-1 4-4 6-7 6s-6-2-7-6z\"/><path d=\"M17 9c0-6 14-6 14 0M18 33h12\"/>", "Jacket": "<path d=\"M17 7 7 13v26h8V22v19h18V22v17h8V13L31 7l-7 6z\"/><path d=\"M24 13v28M19 30h1M28 30h1\"/>", "Wet weather gear": "<path d=\"M24 6C12 6 5 15 5 24h38C43 15 36 6 24 6zM24 6v30c0 7-9 7-9 1\"/>", "Gumboots": "<path d=\"M14 5h14v22c8 1 13 4 13 10v3H14z\"/><path d=\"M14 36h27M14 11h14\"/>", "Hat": "<path d=\"M14 27c0-10 3-15 10-15s10 5 10 15\"/><path d=\"M14 23c6 2 14 2 20 0\"/><ellipse cx=\"24\" cy=\"29\" rx=\"20\" ry=\"6\"/>", "Work gloves": "<path d=\"M15 42V27L9 20c-2-3 2-6 4-3l4 4V10c0-3 5-3 5 0V7c0-3 5-3 5 0v3c0-3 5-3 5 0v4c0-3 5-3 5 0v16c0 4-2 6-2 9v3z\"/><path d=\"M15 36h20\"/>"};
const icon = i => '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[i] || '<path d="M10 8h28v32H10zM17 18h14M17 26h14"/>') + '</svg>';
const WHY = ['Worn out', 'Don\u2019t have one', 'Wrong size', 'Lost'];
let D = null, mine = null, tab = 'need', open = '', req = {}, got = {}, extra = {}, pad = null, ids = {};
const sizes = JSON.parse(mem.get('rs_sizes', '{}'));
const me = () => $('#name').value;
const ready = (it, l) => !!l && (!it.styles.length || l.style) && (!it.sizes.length || l.size);
const say = l => [l.item, l.style, l.size && 'size ' + l.size].filter(Boolean).join(', ') + (l.qty > 1 ? ' x ' + l.qty : '');

/* Item tiles with the style / size panel opening under the one tapped. `bag` holds what has been picked. */
function tiles(box, bag, why) {
  const cols = getComputedStyle(box).gridTemplateColumns.split(' ').length || 2, out = [];
  D.items.forEach((it, i) => {
    const l = bag[it.item], ok = ready(it, l);
    out.push('<button type="button" class="tile' + (ok ? ' in' : '') + '" data-i="' + esc(it.item) + '" aria-expanded="' + (open === it.item) + '">' + icon(it.item) + '<span>' + esc(it.item) + (ok ? '<small>' + esc([l.style, l.size, l.qty > 1 && 'x ' + l.qty].filter(Boolean).join(', ') || 'Added') + '</small>' : '') + '</span></button>');
    const endRow = (i + 1) % cols === 0 || i === D.items.length - 1, first = Math.floor(i / cols) * cols;
    const o = endRow && D.items.slice(first, i + 1).find(x => x.item === open);
    if (o) out.push(panel(o, bag[o.item] || {}, why));
  });
  box.innerHTML = out.join('');
  $$('.tile', box).forEach(b => b.onclick = () => { const n = b.dataset.i; if (open === n) open = ''; else { open = n; if (!bag[n]) bag[n] = { item: n, style: '', size: (sizes[n] || ''), qty: 1, why: '' }; const it = D.items.find(x => x.item === n); if (it.styles.length === 1) bag[n].style = it.styles[0]; } prune(bag); draw(); const p = $('.pick'); if (p) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  $$('.pick .chip', box).forEach(b => b.onclick = () => { const l = bag[open], k = b.dataset.k; l[k] = l[k] === b.dataset.v ? '' : b.dataset.v; if (k === 'size' && l.size) { sizes[open] = l.size; mem.set('rs_sizes', JSON.stringify(sizes)); } draw(); });
  $$('.step button', box).forEach(b => b.onclick = () => { const l = bag[open]; l.qty = Math.max(1, Math.min(10, l.qty + Number(b.dataset.d))); draw(); });
  const rm = $('.rm', box); if (rm) rm.onclick = () => { delete bag[open]; open = ''; draw(); };
}
const prune = bag => Object.keys(bag).forEach(k => { if (k !== open && !ready(D.items.find(x => x.item === k), bag[k])) delete bag[k]; });
function panel(it, l, why) {
  const ch = (k, list) => '<div class="chips">' + list.map(v => '<button type="button" class="chip" data-k="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (l[k] === v) + '">' + esc(v) + '</button>').join('') + '</div>';
  return '<div class="pick">' + (it.styles.length ? '<h3>Which style?</h3>' + ch('style', it.styles) : '') + (it.sizes.length ? '<h3>What size?</h3>' + ch('size', it.sizes) : '') +
    '<h3>How many?</h3><span class="step"><button type="button" data-d="-1" aria-label="One less">\u2212</button><span>' + (l.qty || 1) + '</span><button type="button" data-d="1" aria-label="One more">+</button></span>' +
    (why ? '<h3>Why? <span>Optional</span></h3>' + ch('why', WHY) : '') + '<div><button type="button" class="link rm">Take it off</button></div></div>';
}
const picked = bag => D.items.filter(it => ready(it, bag[it.item])).map(it => bag[it.item]);

function draw() {
  $$('.seg button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
  const asked = mine ? mine.asked : [];
  $('#n').hidden = !asked.length; $('#n').textContent = asked.length;
  ['need', 'sign', 'have'].forEach(t => { $('#' + t).hidden = t !== tab; });
  let bar = '', on = false, label = '';
  if (tab === 'need') { tiles($('#tiles'), req, true); const p = picked(req); bar = p.length ? p.map(say).join('; ') : ''; on = !!p.length; label = 'Send'; }
  if (tab === 'sign') drawSign(asked);
  if (tab === 'have') $('#list').innerHTML = !mine ? '<p class="n">Pick your name above.</p>' : (mine.have.length ? '<div class="card">' + mine.have.map(h => '<div class="row"><div class="grow"><b>' + esc(h.item) + (h.qty > 1 ? ' x ' + h.qty : '') + '</b><small>' + esc([h.style, 'signed for ' + h.when].filter(Boolean).join(', ')) + '</small></div></div>').join('') + '</div>' : '<p class="n">Nothing signed for yet. If you already have gear, add it under Sign for gear so the list is right.</p>') +
    (asked.length ? '<h2>Asked for</h2><div class="card">' + asked.map(a => '<div class="row"><div class="grow"><b>' + esc(a.item) + (a.qty > 1 ? ' x ' + a.qty : '') + '</b><small>' + esc([a.style, a.when].filter(Boolean).join(', ')) + '</small></div><span class="tag' + (a.status === 'Ordered' ? ' o' : '') + '">' + (a.status === 'Ordered' ? 'Ordered' : 'With Andrew') + '</span></div>').join('') + '</div>' : '');
  $('#bar').hidden = !on; $('#barT').textContent = bar; $('#send').textContent = label;
}
function drawSign(asked) {
  $('#asked').innerHTML = asked.length ? '<h2>Tick what you\u2019ve been given</h2><div class="card">' + asked.map((a, i) => { const it = D.items.find(x => x.item === a.item), g = got[i]; return '<div class="row"><input type="checkbox" class="box" id="g' + i + '" data-g="' + i + '"' + (g ? ' checked' : '') + '><div class="grow"><label for="g' + i + '"><b>' + esc(a.item) + (a.qty > 1 ? ' x ' + a.qty : '') + '</b><small>' + esc([a.style, 'asked ' + a.when].filter(Boolean).join(', ')) + '</small></label>' + (g && it && it.sizes.length ? '<h3>Size on the label</h3><div class="chips">' + it.sizes.map(s => '<button type="button" class="chip" data-gs="' + i + '" data-v="' + esc(s) + '" aria-pressed="' + (g.size === s) + '">' + esc(s) + '</button>').join('') + '</div>' : '') + '</div></div>'; }).join('') + '</div>' : '';
  $$('[data-g]').forEach(b => b.onchange = () => { const i = b.dataset.g; if (b.checked) got[i] = { size: sizes[asked[i].item] || '' }; else delete got[i]; draw(); });
  $$('[data-gs]').forEach(b => b.onclick = () => { got[b.dataset.gs].size = b.dataset.v; draw(); });
  $('#moreH').textContent = asked.length ? 'Given something else?' : 'What have you been given?';
  tiles($('#extra'), extra, false);
}
function done(h, p) { $('#main').hidden = true; $('#bar').hidden = true; $('#done').hidden = false; $('#doneH').textContent = h; $('#doneP').textContent = p; scrollTo(0, 0); }
async function loadMine() { mine = null; got = {}; if (me()) { try { mine = await call({ action: 'uniMine', name: me() }); } catch (e) {} } draw(); }

async function sendNeed() {
  $('#err').textContent = '';
  if (!me()) { $('#err').textContent = 'Pick your name first.'; $('#name').focus(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const b = $('#send'); b.disabled = true; b.textContent = 'Sending\u2026';
  try {
    ids.need = ids.need || newId(); const lines = picked(req);
    await call({ action: 'uniReq', name: me(), lines, note: $('#note').value, id: ids.need });
    ids.need = ''; req = {}; open = ''; $('#note').value = '';
    done('Sent to Andrew', lines.map(say).join('; ') + '. When you get it, scan the code again and sign for it.');
  } catch (e) { $('#err').textContent = e.message; $('#err').scrollIntoView({ block: 'center' }); } finally { b.disabled = false; b.textContent = 'Send'; }
}
async function sendSign() {
  const er = $('#err2'); er.textContent = '';
  const refs = Object.keys(got).map(i => ({ ref: mine.asked[i].ref, item: mine.asked[i].item, style: mine.asked[i].style, size: got[i].size })), lines = picked(extra);
  const need = refs.find(r => { const it = D.items.find(x => x.item === r.item); return it && it.sizes.length && !r.size; });
  const bad = !me() ? 'Pick your name first.' : !refs.length && !lines.length ? 'Tick what you have been given.' : need ? 'Pick the size on the label for the ' + need.item.toLowerCase() + '.' : !$('#ack').checked ? 'Tick the box above your signature.' : !pad.ok() ? 'Sign with your finger in the box.' : '';
  if (bad) { er.textContent = bad; return; }
  const b = $('#sign1'); b.disabled = true; b.textContent = 'Saving\u2026';
  try {
    ids.sign = ids.sign || newId();
    const r = await call({ action: 'uniSign', name: me(), refs, lines, ack: true, signature: pad.png(), id: ids.sign });
    ids.sign = ''; got = {}; extra = {}; open = ''; pad.clear(); $('#ack').checked = false;
    done('Signed', (r.count === 1 ? '1 item' : (r.count || refs.length + lines.length) + ' items') + ' added to your uniform list.');
  } catch (e) { er.textContent = e.message; } finally { b.disabled = false; b.textContent = 'Sign for it'; }
}

/* ---------- office ---------- */
let O = null;
async function office(key) {
  document.body.classList.add('office'); $('#main').hidden = true; $('#off').hidden = false;
  try { O = await call({ action: 'storesOffice', key }); } catch (e) { $('#off').innerHTML = '<p class="err">' + esc(e.message) + '</p>'; return; }
  const grp = rows => { const g = {}; rows.forEach(r => { const k = [r.Item, r.Style, r.Size].join('|'); (g[k] = g[k] || { r, n: 0, who: [], rows: [] }); g[k].n += Number(r.Qty) || 1; g[k].who.push(r.Name + (r.Why ? ' (' + r.Why.toLowerCase() + ')' : '') + (r.Note ? ': ' + r.Note : '')); g[k].rows.push({ row: r.row, ref: r.Ref }); }); return Object.values(g).sort((a, b) => (a.r.Item + a.r.Style).localeCompare(b.r.Item + b.r.Style) || a.r.Size.localeCompare(b.r.Size, 'en', { numeric: true })); };
  const table = (g, id) => '<div class="tw"><table id="' + id + '"><thead><tr><th></th><th>Qty</th><th>Item</th><th>Size</th><th>For</th></tr></thead><tbody>' + g.map((x, i) => '<tr><td><input type="checkbox" class="box" data-x="' + i + '" aria-label="' + esc(x.r.Item + ' ' + x.r.Size) + '" checked></td><td class="q">' + x.n + '</td><td>' + esc(x.r.Item) + '<small>' + esc(x.r.Style) + '</small></td><td class="q">' + esc(x.r.Size) + '</td><td>' + x.who.map(esc).join('<br>') + '</td></tr>').join('') + '</tbody></table></div>';
  const fresh = grp(O.requests.filter(r => r.Status === 'New')), ord = grp(O.requests.filter(r => r.Status === 'Ordered'));
  const live = O.register.filter(r => r.Status !== 'Returned'), items = [...new Set(live.map(r => r.Item))].sort(), people = O.staff.filter(n => live.some(r => r.Name === n)).concat([...new Set(live.map(r => r.Name))].filter(n => !O.staff.includes(n)));
  $('#off').innerHTML = '<h2>To order</h2>' + (fresh.length ? table(fresh, 'tNew') + '<div class="acts"><button class="go sm" data-m="Ordered" data-t="tNew">Mark ticked as ordered</button><button class="go sm q" id="copy">Copy for the order email</button><button class="go sm q" data-m="Not needed" data-t="tNew">Not needed</button></div>' : '<p class="n">Nothing waiting to be ordered.</p>') +
    '<h2>Ordered, not signed for yet</h2>' + (ord.length ? table(ord, 'tOrd') + '<div class="acts"><button class="go sm q" data-m="New" data-t="tOrd">Move ticked back to To order</button><button class="go sm q" data-m="Not needed" data-t="tOrd">Not needed</button></div>' : '<p class="n">Nothing on order.</p>') +
    '<h2>Uniform register</h2>' + (people.length ? '<div class="tw"><table><thead><tr><th>Name</th>' + items.map(i => '<th>' + esc(i) + '</th>').join('') + '</tr></thead><tbody>' + people.map(n => '<tr><th scope="row">' + esc(n) + '</th>' + items.map(i => '<td>' + live.filter(r => r.Name === n && r.Item === i).map(r => (Number(r.Qty) > 1 ? r.Qty + ' x ' : '') + '<b>' + esc(r.Size || 'yes') + '</b><small>' + esc([r.Style, day(r.When)].filter(Boolean).join(', ')) + '</small>').join('') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div><div class="acts"><button class="go sm q" id="csv">Download as a spreadsheet</button></div>' : '<p class="n">Nobody has signed for anything yet.</p>') +
    '<div class="acts"><a class="go sm q" style="text-decoration:none" href="supplies.html#office">Lunchroom and toilet supplies</a></div><p class="err" id="offErr"></p>';
  $$('[data-m]').forEach(b => b.onclick = async () => { const src = b.dataset.t === 'tNew' ? fresh : ord, rows = $$('#' + b.dataset.t + ' .box:checked').flatMap(c => src[c.dataset.x].rows); if (!rows.length) return; b.disabled = true; try { await call({ action: 'storesUpdate', key, tab: 'uniform', status: b.dataset.m, rows }); await office(key); } catch (e) { $('#offErr').textContent = e.message; b.disabled = false; } });
  const cp = $('#copy'); if (cp) cp.onclick = async () => { const t = $$('#tNew .box:checked').map(c => fresh[c.dataset.x]).map(x => x.n + ' x ' + [x.r.Item, x.r.Style, x.r.Size && 'size ' + x.r.Size].filter(Boolean).join(', ')).join('\n'); try { await navigator.clipboard.writeText(t); cp.textContent = 'Copied'; } catch (e) { $('#offErr').textContent = t; } };
  const cv = $('#csv'); if (cv) cv.onclick = () => { const H = ['When', 'Name', 'Item', 'Style', 'Size', 'Qty', 'Status', 'Receipt'], q = v => '"' + String(v).replace(/"/g, '""') + '"', a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[H.join(',')].concat(O.register.map(r => H.map(h => q(r[h])).join(','))).join('\r\n')], { type: 'text/csv' })); a.download = 'Ranfurlie uniform register.csv'; a.click(); };
}

(async () => {
  const key = officeKey();
  if (key) { $('#load').hidden = true; return office(key); }
  D = firstLists(); $('#load').hidden = true; $('#main').hidden = false;
  nameSelect($('#name'), D.staff, 'Pick your name'); $('#name').addEventListener('change', loadMine);
  $('#terms').textContent = D.terms || 'I have received the items listed above, in the sizes shown.';
  pad = signPad($('#pad')); $('#wipe').onclick = () => pad.clear();
  $$('.seg button').forEach(b => b.onclick = () => { tab = b.dataset.t; open = ''; prune(req); prune(extra); draw(); });
  $('#send').onclick = sendNeed; $('#sign1').onclick = sendSign; $('#again').onclick = () => { $('#done').hidden = true; $('#main').hidden = false; loadMine(); };
  if (/[?&]sign/.test(location.search)) tab = 'sign';
  addEventListener('resize', () => { if (!document.activeElement || document.activeElement.tagName !== 'INPUT') draw(); });
  draw(); const had = me(); if (had) loadMine();
  try { D = await liveLists(); nameSelect($('#name'), D.staff, 'Pick your name'); if (D.terms) $('#terms').textContent = D.terms; if (me() !== had) loadMine(); else draw(); }
  catch (e) { if (!D.staff.length) { $('#load').textContent = e.message; $('#load').hidden = false; } }
})();
