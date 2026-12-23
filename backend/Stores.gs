/*
 * Uniform and shed supplies.
 *
 * Tabs:  'Uniform Requests'  - one row per item somebody has asked for (New, Ordered, Received, Not needed).
 *        'Uniform Register'  - what each person has been given and signed for.
 *        'Uniform Items'     - the list people pick from: styles and sizes. Edit it here, the page follows.
 *        'Supplies Requests' - lunchroom and toilet things reported as running low (Open, Bought).
 *        'Supplies Items'    - the running-low list. Edit it here, the page follows.
 *
 * Pages: docs/uniform.html (ask, sign for gear, office list) and docs/supplies.html (running low).
 *
 * Email: the page never opens a mail app. The request is saved first, then one message goes to the Zapier hook in Settings
 * STORES_EMAIL_HOOK, which sends one email to Andrew (1 Zapier task each). If that fails it is sent again from tick().
 *
 * Privacy: sizes are never sent back by the public calls. The office list needs Settings STORES_OFFICE_KEY.
 *
 * Hooks in Code.gs:  doGet stores   doPost uniMine, uniReq, uniSign, supReq, storesOffice, storesUpdate   tick -> storesTick_
 * Manual run: setupStores
 */
const ST_TAB = { REQ: 'Uniform Requests', REG: 'Uniform Register', ITEMS: 'Uniform Items', SUP: 'Supplies Requests', SUPITEMS: 'Supplies Items' };
const ST_HEAD = {
  'Uniform Requests': ['When', 'Ref', 'Name', 'Item', 'Style', 'Size', 'Qty', 'Why', 'Note', 'Status', 'Updated', 'Email', 'Device'],
  'Uniform Register': ['When', 'Receipt', 'Name', 'Item', 'Style', 'Size', 'Qty', 'Ref', 'Agreed to', 'Signature', 'Status', 'Notes', 'Device'],
  'Uniform Items': ['Item', 'Styles', 'Sizes', 'Active', 'Notes'],
  'Supplies Requests': ['When', 'Ref', 'Item', 'Level', 'Where', 'Name', 'Note', 'Status', 'Updated', 'Email', 'Device'],
  'Supplies Items': ['Item', 'Group', 'Active']
};
const ST_WIDTH = {
  'Uniform Requests': [150, 120, 160, 150, 190, 70, 50, 120, 260, 100, 150, 80, 160],
  'Uniform Register': [150, 130, 160, 150, 190, 70, 50, 120, 280, 90, 100, 240, 160],
  'Uniform Items': [170, 420, 420, 70, 260], 'Supplies Requests': [150, 120, 190, 100, 150, 160, 260, 90, 150, 80, 160], 'Supplies Items': [230, 150, 70]
};
const ST_CLOTHES = 'XS, S, M, L, XL, 2XL, 3XL, 4XL, 5XL';
const ST_WAIST = '28, 30, 32, 34, 36, 38, 40, 42, 44, 46';
const ST_BOOTS = '5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13, 14, 15';
const ST_ITEMS = [
  ['Work boots', 'Slip-on (elastic side), Zip side + lace-up, Lace-up, Jogger', ST_BOOTS],
  ['Work pants', 'Elastic cuff, Straight leg', ST_WAIST],
  ['Work shorts', 'Drawstring, Button and zip', ST_WAIST],
  ['Polo shirt', 'Short sleeve, Long sleeve', ST_CLOTHES],
  ['Hoodie or jumper', 'Pullover hoodie, Zip hoodie, Jumper', ST_CLOTHES],
  ['Jacket', 'Puffer, Softshell, Vest', ST_CLOTHES],
  ['Wet weather gear', 'Jacket, Pants, Jacket and pants', ST_CLOTHES],
  ['Gumboots', '', ST_BOOTS],
  ['Hat', 'Broad-brim, Cap, Beanie', 'One size, S/M, L/XL'],
  ['Work gloves', 'General, Warm', 'S, M, L, XL, 2XL']
];
const ST_SUPPLIES = [
  ['Paper towel', 'Kitchen'], ['Dish soap', 'Kitchen'], ['Dish sponges', 'Kitchen'], ['Dishwasher tablets', 'Kitchen'], ['Tea towels', 'Kitchen'], ['Surface spray', 'Kitchen'],
  ['Cling wrap and foil', 'Kitchen'], ['Coffee', 'Tea and coffee'], ['Tea', 'Tea and coffee'], ['Milk', 'Tea and coffee'], ['Sugar', 'Tea and coffee'], ['Cups', 'Tea and coffee'],
  ['Toilet paper', 'Toilets'], ['Hand soap', 'Toilets'], ['Hand towel', 'Toilets'], ['Toilet cleaner', 'Toilets'], ['Air freshener', 'Toilets'],
  ['Floor cleaner', 'Cleaning'], ['Bin bags', 'Cleaning'], ['Glass cleaner', 'Cleaning'], ['Disinfectant', 'Cleaning'], ['Mop heads', 'Cleaning'], ['Laundry powder', 'Cleaning'],
  ['Sunscreen', 'Crew'], ['Insect repellent', 'Crew'], ['Hand cleaner (workshop)', 'Crew'], ['Drinking water', 'Crew'], ['Batteries', 'Crew']
];
const ST_OPEN = ['new', 'ordered'];
const ST_MAIL_CAP = 25;                 // emails a day at most; the rest wait for the next day

function setupStores() {
  const ss = book_();
  const when = 'ddd d mmm yy h:mm am/pm';
  Object.keys(ST_HEAD).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name, ss.getSheets().length);
    const head = ST_HEAD[name];
    if (sh.getLastRow() > 0) { head.forEach(h => ensureColumn_(sh, h)); return; }
    sh.getRange(1, 1, 1, head.length).setValues([head]);
    styleHeader_(sh, head.length);
    ST_WIDTH[name].forEach((w, j) => sh.setColumnWidth(j + 1, w));
    ['When', 'Updated'].forEach(h => { const c = head.indexOf(h) + 1; if (c) sh.getRange(2, c, 5000, 1).setNumberFormat(when); });
    ['Size', 'Sizes'].forEach(h => { const c = head.indexOf(h) + 1; if (c) sh.getRange(2, c, name === ST_TAB.ITEMS ? 100 : 5000, 1).setNumberFormat('@'); });
    const seed = name === ST_TAB.ITEMS ? ST_ITEMS.map(r => r.concat([true, ''])) : name === ST_TAB.SUPITEMS ? ST_SUPPLIES.map(r => r.concat([true])) : null;
    if (seed) {
      sh.getRange(2, 1, seed.length, seed[0].length).setValues(seed);
      sh.getRange(2, head.indexOf('Active') + 1, 100, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
      sh.getRange(2, head.indexOf('Active') + 1, seed.length, 1).setValues(seed.map(() => [true]));
    }
  });
  ensureSettings_();
  if (!String(settings_().STORES_OFFICE_KEY || '').trim()) setSetting_('STORES_OFFICE_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 20));
  console.log('Uniform and supplies ready');
}

const stText_ = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const stCell_ = v => (/^[=+\-@]/.test(v) ? "'" + v : v);              // typed text can never become a formula in the sheet
const stList_ = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);
const stIsOpen_ = r => ST_OPEN.indexOf(String(r.Status || '').trim().toLowerCase()) >= 0;
function stRef_(p, now, seed) { return p + '-' + Utilities.formatDate(now, TZ, 'yyMMdd') + '-' + sha_(seed + '|' + now.getTime()).slice(0, 5).toUpperCase(); }
function stCrew_() { return read_(TAB.STAFF).rows.filter(r => String(r.Name || '').trim() && isActive_(r) && !isGuest_(r)); }
function stItems_() {
  return read_(ST_TAB.ITEMS).rows.filter(r => String(r.Item || '').trim() && bool_(r.Active))
    .map(r => ({ item: String(r.Item).trim(), styles: stList_(r.Styles), sizes: stList_(r.Sizes) }));
}
function stSupplies_() {
  return read_(ST_TAB.SUPITEMS).rows.filter(r => String(r.Item || '').trim() && bool_(r.Active)).map(r => ({ item: String(r.Item).trim(), group: String(r.Group || 'Other').trim() }));
}
function stAppend_(t, o) { t.sh.appendRow(t.head.map(h => (h in o ? o[h] : ''))); }

// GET stores: what both pages need to draw. Nothing personal in it.
function stores_() {
  const s = settings_();
  return {
    ok: true, staff: stCrew_().map(r => String(r.Name).trim()).sort(), items: stItems_(), supplies: stSupplies_(), terms: String(s.UNIFORM_TERMS || '').trim(),
    low: read_(ST_TAB.SUP).rows.filter(r => String(r.Status || '').trim().toLowerCase() === 'open').map(r => ({ item: String(r.Item), level: String(r.Level), when: stDay_(r.When) }))
  };
}
function stDay_(v) { return v instanceof Date || (v && v.getTime) ? Utilities.formatDate(v, TZ, 'EEE d MMM') : ''; }

// b: { name } -> that person's open requests and what they have signed for, without sizes.
function uniMine_(b) {
  const ctx = context_();
  const name = String(who_(ctx, b).Name).trim();
  const mine = r => norm_(r.Name) === norm_(name);
  return {
    ok: true, name,
    asked: read_(ST_TAB.REQ).rows.filter(mine).filter(stIsOpen_).map(r => ({ ref: String(r.Ref), item: String(r.Item), style: String(r.Style), qty: Number(r.Qty) || 1, status: String(r.Status), when: stDay_(r.When) })),
    have: read_(ST_TAB.REG).rows.filter(mine).filter(r => String(r.Status || '').trim().toLowerCase() !== 'returned').map(r => ({ item: String(r.Item), style: String(r.Style), qty: Number(r.Qty) || 1, when: stDay_(r.When) })).reverse()
  };
}

function stLine_(items, l, needSize) {
  const it = items.find(x => norm_(x.item) === norm_(l && l.item));
  const other = !it && l && l.other === true;
  const item = it ? it.item : other ? stText_(l.item, 60) : '';
  if (!item) throw new Error('Pick an item from the list.');
  const style = stText_(l.style, 60), size = stText_(l.size, 20);
  if (it && it.styles.length && it.styles.indexOf(style) < 0) throw new Error('Pick a style for the ' + item.toLowerCase() + '.');
  if (it && it.sizes.length && it.sizes.indexOf(size) < 0 && needSize) throw new Error('Pick a size for the ' + item.toLowerCase() + '.');
  const qty = Math.max(1, Math.min(10, Math.round(Number(l.qty) || 1)));
  return { item, style, size, qty };
}

// b: { name, lines: [{ item, style, size, qty, why }], note, id }
function uniReq_(b) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    if (stSeen_('uni', b.id)) return { ok: true, repeat: true };
    const ctx = context_();
    const name = String(who_(ctx, b).Name).trim();
    const raw = Array.isArray(b.lines) ? b.lines.slice(0, 12) : [];
    if (!raw.length) throw new Error('Pick at least one thing.');
    const items = stItems_(), now = new Date(), note = stText_(b.note, 300);
    const lines = raw.map(l => Object.assign(stLine_(items, l, true), { why: stText_(l.why, 40) }));
    const ref = stRef_('UNI', now, name);
    const sent = stMail_(ctx.s, stUniMail_(ctx.s, name, lines, note, ref));
    const t = read_(ST_TAB.REQ);
    lines.forEach(l => stAppend_(t, {
      'When': now, 'Ref': ref, 'Name': name, 'Item': stCell_(l.item), 'Style': stCell_(l.style), 'Size': stCell_(l.size), 'Qty': l.qty, 'Why': stCell_(l.why), 'Note': stCell_(note),
      'Status': 'New', 'Updated': now, 'Email': sent ? 'Sent' : 'To send', 'Device': stText_(b.ua, 160)
    }));
    stMark_('uni', b.id);
    return { ok: true, ref, emailed: sent };
  } finally {
    lock.releaseLock();
  }
}
function stUniMail_(s, name, lines, note, ref) {
  const say = l => (l.qty > 1 ? l.qty + ' x ' : '') + l.item + (l.style ? ', ' + l.style : '') + (l.size ? ', size ' + l.size : '');
  return {
    subject: 'Uniform: ' + name + ' needs ' + (lines.length === 1 ? say(lines[0]) : lines.length < 4 ? lines.map(l => l.item).join(', ') : lines.length + ' things'),
    body: [name + ' has asked for:', ''].concat(lines.map(l => '- ' + say(l) + (l.why ? ' (' + l.why.toLowerCase() + ')' : '')), note ? ['', 'Note: ' + note] : [], ['', 'Everything waiting to be ordered: ' + stOffice_(s), 'Ref ' + ref]).join('\n')
  };
}
function stOffice_(s) { return String(s.SITE_URL || 'https://andranf.github.io/ranfurlie-safety/').replace(/[^\/]*$/, '') + 'uniform.html#office=' + String(s.STORES_OFFICE_KEY || '').trim(); }

// b: { name, refs: [{ ref, item, size }], lines: [{ item, style, size, qty }], ack, signature }
function uniSign_(b) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    if (stSeen_('sig', b.id)) return { ok: true, repeat: true };
    const ctx = context_();
    const name = String(who_(ctx, b).Name).trim();
    const items = stItems_(), rq = read_(ST_TAB.REQ), now = new Date(), got = [], close = [];
    (Array.isArray(b.refs) ? b.refs.slice(0, 20) : []).forEach(x => {
      const r = rq.rows.find(q => String(q.Ref) === String(x.ref) && norm_(q.Item) === norm_(x.item) && (!x.style || norm_(q.Style) === norm_(x.style)) && norm_(q.Name) === norm_(name) && stIsOpen_(q) && close.indexOf(q) < 0);
      if (!r) throw new Error('One of those is already signed for. Reload the page.');
      got.push({ item: String(r.Item), style: String(r.Style), size: stText_(x.size, 20) || String(r.Size), qty: Number(r.Qty) || 1, ref: String(r.Ref) });
      close.push(r);
    });
    (Array.isArray(b.lines) ? b.lines.slice(0, 20) : []).forEach(l => got.push(Object.assign(stLine_(items, l, true), { ref: '' })));
    if (!got.length) throw new Error('Tick what you have been given.');
    if (b.ack !== true) throw new Error('Tick the box to sign.');
    const m = String(b.signature || '').match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
    if (!m || m[1].length < 200 || m[1].length > 600000) throw new Error('Please sign with your finger.');
    const receipt = stRef_('GEAR', now, name);
    const file = DriveApp.getFolderById(ctx.s.SIGNATURE_FOLDER_ID).createFile(
      Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/png', Utilities.formatDate(now, TZ, 'yyyy-MM-dd HHmm') + ' ' + name + ' uniform.png'));
    const t = read_(ST_TAB.REG);
    got.forEach(l => stAppend_(t, {
      'When': now, 'Receipt': receipt, 'Name': name, 'Item': stCell_(l.item), 'Style': stCell_(l.style), 'Size': stCell_(l.size), 'Qty': l.qty, 'Ref': l.ref, 'Agreed to': String(ctx.s.UNIFORM_TERMS || ''),
      'Signature': '=HYPERLINK("' + file.getUrl() + '","View")', 'Status': 'Signed', 'Device': stText_(b.ua, 160)
    }));
    close.forEach(r => writeRow_(rq, r._row, { 'Status': 'Received', 'Updated': now }));
    stMark_('sig', b.id);
    return { ok: true, receipt, count: got.length };
  } finally {
    lock.releaseLock();
  }
}

// b: { items: [{ item, level: 'Low' | 'All gone' }], where, note, name, id }
function supReq_(b) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    if (stSeen_('sup', b.id)) return { ok: true, repeat: true };
    const s = settings_(), now = new Date(), note = stText_(b.note, 300), where = stText_(b.where, 60);
    const list = stSupplies_(), t = read_(ST_TAB.SUP);
    const st = b.name ? stCrew_().find(r => norm_(r.Name) === norm_(b.name)) : null;
    const name = st ? String(st.Name).trim() : '';
    const seen = {}, add = [], already = [];
    (Array.isArray(b.items) ? b.items.slice(0, 30) : []).forEach(x => {
      const hit = list.find(q => norm_(q.item) === norm_(x && x.item));
      const item = hit ? hit.item : x && x.other === true ? stText_(x.item, 60) : '';
      if (!item || seen[norm_(item)]) return;
      seen[norm_(item)] = 1;
      const level = /gone/i.test(String(x.level || '')) ? 'All gone' : 'Low';
      const o = t.rows.find(r => norm_(r.Item) === norm_(item) && String(r.Status || '').trim().toLowerCase() === 'open');
      if (o && (level === 'Low' || String(o.Level) === 'All gone')) { already.push(item); return; }      // reported before and nothing has changed: no second email
      add.push({ item, level, row: o });
    });
    if (!add.length && !already.length) throw new Error('Tick what is running low.');
    if (!add.length) return { ok: true, already };
    const ref = stRef_('SUP', now, add.map(a => a.item).join());
    const gone = add.filter(a => a.level === 'All gone');
    const sent = stMail_(s, {
      subject: (gone.length ? 'All gone: ' + gone.map(a => a.item).join(', ') + (gone.length < add.length ? '. Low: ' : '') : 'Running low: ') + add.filter(a => a.level !== 'All gone').map(a => a.item).join(', '),
      body: [].concat(add.map(a => '- ' + a.item + ': ' + a.level.toLowerCase()), where ? ['', 'Where: ' + where] : [], note ? ['', 'Note: ' + note] : [], name ? ['', 'Reported by ' + name] : [], ['', 'Tick off what you buy: ' + stOffice_(s).replace('uniform.html', 'supplies.html')]).join('\n').replace(/^\n+/, '')
    });
    add.forEach(a => {
      if (a.row) { writeRow_(t, a.row._row, { 'Level': a.level, 'Updated': now, 'Email': sent ? 'Sent' : 'To send' }); return; }
      stAppend_(t, { 'When': now, 'Ref': ref, 'Item': stCell_(a.item), 'Level': a.level, 'Where': stCell_(where), 'Name': name, 'Note': stCell_(note), 'Status': 'Open', 'Updated': now, 'Email': sent ? 'Sent' : 'To send', 'Device': stText_(b.ua, 160) });
    });
    stMark_('sup', b.id);
    return { ok: true, ref, sent: add.map(a => a.item), already, emailed: sent };
  } finally {
    lock.releaseLock();
  }
}

function stGate_(b) {
  const s = settings_(), k = String(s.STORES_OFFICE_KEY || '').trim();
  if (!k || String(b.key || '').trim() !== k) throw new Error('That link is not right. Use the one in the uniform emails.');
  return s;
}
// b: { key } -> everything, with sizes: open requests, the register and open supplies.
function storesOffice_(b) {
  stGate_(b);
  const pick = (r, ks) => { const o = { row: r._row }; ks.forEach(k => { o[k] = r[k] instanceof Date || (r[k] && r[k].getTime) ? toKey_(r[k]) : String(r[k] === undefined ? '' : r[k]); }); return o; };
  return {
    ok: true, staff: stCrew_().map(r => String(r.Name).trim()).sort(),
    requests: read_(ST_TAB.REQ).rows.filter(stIsOpen_).map(r => pick(r, ['When', 'Ref', 'Name', 'Item', 'Style', 'Size', 'Qty', 'Why', 'Note', 'Status'])),
    register: read_(ST_TAB.REG).rows.map(r => pick(r, ['When', 'Receipt', 'Name', 'Item', 'Style', 'Size', 'Qty', 'Status'])),
    supplies: read_(ST_TAB.SUP).rows.filter(r => String(r.Status || '').trim().toLowerCase() === 'open').map(r => pick(r, ['When', 'Ref', 'Item', 'Level', 'Where', 'Name', 'Note']))
  };
}
// b: { key, tab: 'uniform' | 'register' | 'supplies', rows: [{ row, ref }], status }
function storesUpdate_(b) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    stGate_(b);
    const cfg = { uniform: [ST_TAB.REQ, 'Ref', ['New', 'Ordered', 'Not needed']], register: [ST_TAB.REG, 'Receipt', ['Signed', 'Returned']], supplies: [ST_TAB.SUP, 'Ref', ['Open', 'Bought']] }[b.tab];
    if (!cfg || cfg[2].indexOf(b.status) < 0) throw new Error('Unknown change');
    const t = read_(cfg[0]), now = new Date();
    let n = 0;
    (Array.isArray(b.rows) ? b.rows.slice(0, 200) : []).forEach(x => {
      const r = t.rows.find(q => q._row === Number(x.row) && String(q[cfg[1]]) === String(x.ref));
      if (r) { writeRow_(t, r._row, { 'Status': b.status, 'Updated': now }); n++; }
    });
    if (!n) throw new Error('The list has changed. Reload it.');
    return { ok: true, n };
  } finally {
    lock.releaseLock();
  }
}

// One email to Andrew through the Zapier hook. True when the hook took it.
function stMail_(s, m) {
  const hook = String(s.STORES_EMAIL_HOOK || '').trim();
  if (!hook) return false;
  const props = PropertiesService.getScriptProperties(), day = dayKey_(new Date()), used = String(props.getProperty('stMail') || '').split('|');
  const n = used[0] === day ? Number(used[1]) || 0 : 0;
  if (n >= ST_MAIL_CAP) return false;                                    // a public page: stops a run of junk using up the Zapier tasks
  props.setProperty('stMail', day + '|' + (n + 1));
  try {
    const res = UrlFetchApp.fetch(hook, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ kind: 'stores', subject: stText_(m.subject, 180), body: String(m.body).slice(0, 4000), text: m.subject }), muteHttpExceptions: true });
    return res.getResponseCode() === 200;
  } catch (e) {
    console.warn('stores email failed: ' + e);
    return false;
  }
}
// Anything still marked 'To send' goes again, one email per request. Runs from tick() every 10 minutes.
function storesTick_() {
  if (!book_().getSheetByName(ST_TAB.REQ)) return;
  const s = settings_();
  if (!String(s.STORES_EMAIL_HOOK || '').trim()) return;
  const due = t => { const g = {}; t.rows.filter(r => String(r.Email) === 'To send').forEach(r => { (g[r.Ref] = g[r.Ref] || []).push(r); }); return g; };
  const u = read_(ST_TAB.REQ), gu = due(u);
  Object.keys(gu).slice(0, 5).forEach(ref => {
    const rows = gu[ref], lines = rows.map(r => ({ item: String(r.Item), style: String(r.Style), size: String(r.Size), qty: Number(r.Qty) || 1, why: String(r.Why || '') }));
    if (stMail_(s, stUniMail_(s, String(rows[0].Name), lines, String(rows[0].Note || ''), ref))) rows.forEach(r => writeRow_(u, r._row, { 'Email': 'Sent' }));
  });
  const p = read_(ST_TAB.SUP), gp = due(p);
  Object.keys(gp).slice(0, 5).forEach(ref => {
    const rows = gp[ref];
    if (stMail_(s, { subject: 'Running low: ' + rows.map(r => r.Item).join(', '), body: rows.map(r => '- ' + r.Item + ': ' + String(r.Level).toLowerCase()).join('\n') + (rows[0].Name ? '\n\nReported by ' + rows[0].Name : '') })) rows.forEach(r => writeRow_(p, r._row, { 'Email': 'Sent' }));
  });
}

// A phone with bad signal can send the same form twice: the second one is ignored for 6 hours.
function stSeen_(k, id) { return !!(id && CacheService.getScriptCache().get('st:' + k + ':' + stText_(id, 40))); }
function stMark_(k, id) { if (id) CacheService.getScriptCache().put('st:' + k + ':' + stText_(id, 40), '1', 21600); }
