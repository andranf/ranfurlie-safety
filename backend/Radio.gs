/*
 * Two-way radio register: one name against every radio.
 *
 * Tabs:  'Radios'    - one row per radio (label, serial, holder, speaker mic, AirTag, issued, status, photos).
 *        'Radio Log' - history: Issued, Returned, Signed, Lost, Damaged, Back.
 *
 * Giving out a radio: type the person's name in Holder on the Radios tab (a first name is enough if only one crew
 * member has it). Taking one back: clear Holder. Within 10 minutes the rest of the row fills in, the change is logged,
 * (put who approved it in Authorised by), and the holder's radio procedure (Settings RADIO_SWP_CODE) falls due in RADIO_DUE_DAYS days.
 *
 * Signing: anyone holding a radio adds two photos of it (front, and back with the label showing) and accepts the terms
 * before the radio procedure can be signed: at handover, then every time it is re-signed. Anyone without a radio signs
 * it like any other document. Photos go to a private Drive folder.
 *
 * Page: docs/radios.html - who has which radio, and Lost / Damaged / Turned up reports (Slack: RADIO_ALERT_CC).
 *
 * Hooks in Code.gs:  doGet radios   doPost radioReport   context_ -> radios   itemStatus_ -> radioStatus_
 *                    sign_ -> radioForSign_, radioSavePhotos_, radioSigned_   me_ -> radioMine_   tick -> radioSync_
 * Manual run: setupRadios
 */
const RADIO_TAB = { REG: 'Radios', LOG: 'Radio Log' };
const RADIO_HEAD = {
  'Radios': ['Radio', 'Model', 'Serial', 'Holder', 'Speaker mic', 'AirTag', 'Issued', 'Status', 'Signed by', 'Signed at', 'Next photos due', 'Front photo', 'Back photo', 'Notes', 'Last holder', 'Authorised by'],
  'Radio Log': ['When', 'Radio', 'Serial', 'What', 'Staff', 'Details', 'Front photo', 'Back photo', 'Receipt', 'Agreed to', 'Device', 'Authorised by']
};
const RADIO_SEED = [
  ['R01', 'Kenwood NX-1300D', 'C5B12337', 'Brodie Macdonald', 'M01 (KMC-45D)'],
  ['R02', 'Kenwood NX-1300D', 'C5B12334', 'Flynn Sinclair', ''],
  ['R03', 'Kenwood NX-1300D', '', '', '']
];
const RADIO_KEEP = ['lost', 'damaged', 'retired'];   // statuses that stay until someone clears them
const RADIO_BG = { 'Signed': '#D9F2E3', 'To sign': '#FFF1C2', 'Spare': '#EEEEEE', 'Retired': '#EEEEEE' };   // anything else = red

const RADIO_TERMS = [
  { id: 'liability', text: 'This radio is my responsibility until I hand it back. I will put it on its charger in the shed at the end of my shift, and I will not lend it, swap it or hand it on without telling my Supervisor. ' +
    'I understand that losing it, damaging it through misuse, or not reporting loss or damage straight away may result in disciplinary action. Fair wear and tear is not held against me.' },
  { id: 'airtag', text: 'I understand the Club may fit an AirTag to this radio, and I agree to the Club using it to find the radio. It is there to find a missing radio, not to check where I am.' }
];

function setupRadios() {
  const ss = book_();
  const when = 'ddd d mmm yy h:mm am/pm';
  [RADIO_TAB.REG, RADIO_TAB.LOG].forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name, ss.getSheets().length);
    const head = RADIO_HEAD[name];
    if (sh.getLastRow() > 0) { head.forEach(h => ensureColumn_(sh, h)); return; }
    sh.getRange(1, 1, 1, head.length).setValues([head]);
    styleHeader_(sh, head.length);
    const at = h => head.indexOf(h) + 1;
    if (name === RADIO_TAB.REG) {
      sh.getRange(2, at('Serial'), 200, 1).setNumberFormat('@');
      ['Issued', 'Next photos due'].forEach(h => sh.getRange(2, at(h), 200, 1).setNumberFormat('d mmm yyyy'));
      sh.getRange(2, at('Signed at'), 200, 1).setNumberFormat(when);
      [70, 150, 100, 160, 130, 110, 100, 120, 160, 150, 120, 90, 90, 280, 150, 150].forEach((w, j) => sh.setColumnWidth(j + 1, w));
      sh.getRange(2, 1, RADIO_SEED.length, RADIO_SEED[0].length).setValues(RADIO_SEED);
      RADIO_SEED.forEach((r, i) => { if (r[3]) sh.getRange(i + 2, at('Authorised by')).setValue('Andrew Anderson'); });
    } else {
      sh.getRange(2, 1, 5000, 1).setNumberFormat(when);
      sh.getRange(2, at('Serial'), 5000, 1).setNumberFormat('@');
      [150, 70, 100, 90, 160, 340, 90, 90, 150, 300, 200, 150].forEach((w, j) => sh.setColumnWidth(j + 1, w));
    }
  });
  ensureSettings_();
  radioSync_();
  console.log('Radio register ready: ' + radioRows_().map(r => r.Radio + ' ' + (r.Holder || 'spare')).join(', '));
}

function radioRows_() {
  if (!book_().getSheetByName(RADIO_TAB.REG)) return [];
  return read_(RADIO_TAB.REG).rows.filter(r => String(r.Radio || '').trim());
}

function radioCode_(s) { return String(s.RADIO_SWP_CODE || 'OHS-36').trim().toUpperCase(); }
function radioFlag_(r) { const x = String(r.Status || '').trim().toLowerCase(); return RADIO_KEEP.indexOf(x) >= 0 ? x : ''; }
function radioSignedBy_(r) { return !!norm_(r.Holder) && norm_(r['Signed by']) === norm_(r.Holder); }

function radioState_(r, staff) {
  const flag = radioFlag_(r);
  if (flag) return flag.charAt(0).toUpperCase() + flag.slice(1);
  const h = norm_(r.Holder);
  if (!h) return 'Spare';
  const st = staff.find(x => norm_(x.Name) === h);
  if (!st) return 'CHECK NAME';
  if (!isActive_(st)) return 'HOLDER LEFT';
  return radioSignedBy_(r) ? 'Signed' : 'To sign';
}

// The full staff name for what was typed in Holder: an exact match, or the only crew member with that first name.
function radioName_(typed, staff) {
  const n = norm_(typed);
  if (!n || staff.some(x => norm_(x.Name) === n)) return '';
  const hit = staff.filter(x => isActive_(x) && !isGuest_(x) && (norm_(x.Name).split(' ')[0] === n || norm_(x.Name).indexOf(n + ' ') === 0));
  return hit.length === 1 ? String(hit[0].Name).trim() : '';
}

function radioLog_(e) {
  const t = read_(RADIO_TAB.LOG);
  t.sh.appendRow(t.head.map(h => (h in e ? e[h] : '')));
}

// Picks up holder changes typed into the Radios tab and keeps Status in step. Runs from tick() every 10 minutes.
function radioSync_() {
  if (!book_().getSheetByName(RADIO_TAB.REG)) return false;
  const t = read_(RADIO_TAB.REG);
  const staff = read_(TAB.STAFF).rows.filter(r => String(r.Name || '').trim());
  const s = settings_();
  const now = new Date();
  let changed = false;
  t.rows.forEach(r => {
    const label = String(r.Radio || '').trim();
    if (!label) return;
    const upd = {};
    const full = radioName_(r.Holder, staff);
    if (full) upd.Holder = r.Holder = full;
    const holder = String(r.Holder || '').trim(), last = String(r['Last holder'] || '').trim();
    if (norm_(holder) !== norm_(last)) {
      const e = { 'When': now, 'Radio': label, 'Serial': String(r.Serial || '') };
      if (last) radioLog_(Object.assign({}, e, { 'What': 'Returned', 'Staff': last }));
      if (holder) radioLog_(Object.assign({}, e, { 'What': 'Issued', 'Staff': holder, 'Details': String(r['Speaker mic'] || '').trim() ? 'With speaker mic ' + String(r['Speaker mic']).trim() : '', 'Authorised by': String(r['Authorised by'] || '').trim() }));
      const clear = { 'Issued': holder ? now : '', 'Signed by': '', 'Signed at': '', 'Next photos due': '', 'Front photo': '', 'Back photo': '', 'Last holder': holder };
      if (!holder) clear['Authorised by'] = '';
      Object.assign(upd, clear); Object.assign(r, clear);
    }
    const state = radioState_(r, staff);
    if (state !== String(r.Status || '').trim()) upd.Status = state;
    if (!Object.keys(upd).length) return;
    writeRow_(t, r._row, upd);
    if (upd.Status) radioPaint_(t, r._row, state);
    changed = true;
  });
  if (changed) PropertiesService.getScriptProperties().setProperty('dirty', '1');
  return changed;
}

function radioPaint_(t, row, state) {
  t.sh.getRange(row, t.col('Status')).setBackground(RADIO_BG[state] || '#F8D0CC').setFontWeight(RADIO_BG[state] ? 'normal' : 'bold');
}

/* --------------------------------------------------- signing the procedure */

// Radios this person holds that need photos (a lost or retired radio can't be photographed).
function radioHeld_(ctx, st) {
  const n = norm_(st.Name);
  return (ctx.radios || []).filter(r => norm_(r.Holder) === n && ['lost', 'retired'].indexOf(radioFlag_(r)) < 0);
}

// The radio procedure is due again when someone is handed a radio they haven't signed for.
function radioStatus_(ctx, st, doc, i) {
  if (!(ctx.radios || []).length || String(doc.Code).trim().toUpperCase() !== radioCode_(ctx.s) || i.status === 'Overdue') return i;
  const open = radioHeld_(ctx, st).filter(r => !radioSignedBy_(r));
  if (!open.length) return i;
  const from = open.map(r => (norm_(r['Last holder']) === norm_(r.Holder) && toKey_(r.Issued)) || ctx.today).sort()[0];
  let due = addDays_(from, num_(ctx.s.RADIO_DUE_DAYS, 14));
  if (i.status !== 'Current' && i.due && i.due < due) due = i.due;
  const left = dnum_(due) - dnum_(ctx.today);
  return { status: left < 0 ? 'Overdue' : 'To sign', signed: i.signed || '', validUntil: '', due, daysLeft: left, outdated: false };
}

function radioMine_(ctx, st) {
  return {
    code: radioCode_(ctx.s),
    list: radioHeld_(ctx, st).map(r => ({ radio: String(r.Radio).trim(), model: String(r.Model || '').trim(), serialEnd: String(r.Serial || '').trim().slice(-4), mic: String(r['Speaker mic'] || '').trim() })),
    terms: RADIO_TERMS
  };
}

const RADIO_IMG = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/;
function radioImg_(v) { const m = String(v || '').match(RADIO_IMG); return m && m[2].length > 1000 && m[2].length < 4000000 ? m : null; }

// null = nothing extra to do. Otherwise the radios being signed for, with their photos checked.
function radioForSign_(ctx, st, doc, b) {
  if (String(doc.Code).trim().toUpperCase() !== radioCode_(ctx.s)) return null;
  const held = radioHeld_(ctx, st);
  if (!held.length) return null;
  const photos = (b && typeof b.radioPhotos === 'object' && b.radioPhotos) || {};
  const out = held.map(r => {
    const label = String(r.Radio).trim(), p = photos[label] || {};
    const front = radioImg_(p.front), back = radioImg_(p.back);
    if (!front) throw new Error('Add a photo of the front of radio ' + label + '.');
    if (!back) throw new Error('Add a photo of the back of radio ' + label + ' with the label showing.');
    return { r, label, front, back };
  });
  if (b.radioAgree !== true) throw new Error('Tick both radio boxes to sign.');
  return out;
}

function radioFolder_(s) {
  const id = String(s.RADIO_PHOTO_FOLDER_ID || '').trim();
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  let parent = null;
  try { parent = DriveApp.getFileById(SHEET_ID).getParents().next(); } catch (e) {}
  const f = parent ? parent.createFolder('Radio photos') : DriveApp.createFolder('Ranfurlie Radio Photos');   // private
  setSetting_('RADIO_PHOTO_FOLDER_ID', f.getId());
  return f;
}

function radioSaveImg_(s, m, label) {
  const f = radioFolder_(s).createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HHmm') + ' ' + label + (m[1] === 'png' ? '.png' : '.jpg')));
  return '=HYPERLINK("' + f.getUrl() + '","View")';
}

// Photos are saved before the signature, so a failed upload leaves nothing signed.
function radioSavePhotos_(s, held, name) {
  held.forEach(h => {
    try {
      h.frontUrl = radioSaveImg_(s, h.front, h.label + ' ' + name + ' front');
      h.backUrl = radioSaveImg_(s, h.back, h.label + ' ' + name + ' back');
    } catch (e) {
      console.warn('radio photo save failed: ' + e);
      throw new Error('The radio photos did not save. Check your signal and tap Sign again.');
    }
  });
}

function radioSigned_(held, x) {
  radioSync_();   // a handover typed in a minute ago is logged first, so it can't wipe this sign-off
  const t = read_(RADIO_TAB.REG);
  held.forEach(h => {
    const upd = { 'Signed by': x.name, 'Signed at': x.now, 'Next photos due': x.until, 'Front photo': h.frontUrl, 'Back photo': h.backUrl };
    if (!radioFlag_(h.r)) upd.Status = 'Signed';
    writeRow_(t, h.r._row, upd);
    if (upd.Status) radioPaint_(t, h.r._row, 'Signed');
    radioLog_({ 'When': x.now, 'Radio': h.label, 'Serial': String(h.r.Serial || ''), 'What': 'Signed', 'Staff': x.name, 'Front photo': h.frontUrl, 'Back photo': h.backUrl,
      'Receipt': x.receipt, 'Agreed to': RADIO_TERMS.map(y => y.text).join(' | '), 'Device': x.device });
  });
}

/* ------------------------------------------------------------ Radios page */

function radios_() {
  const staff = read_(TAB.STAFF).rows.filter(r => String(r.Name || '').trim());
  return {
    ok: true,
    staff: staff.filter(isActive_).filter(x => !isGuest_(x)).map(x => String(x.Name).trim()).sort(),
    radios: radioRows_().filter(r => radioFlag_(r) !== 'retired').map(r => ({
      radio: String(r.Radio).trim(), holder: String(r.Holder || '').trim(), mic: String(r['Speaker mic'] || '').trim(),
      issued: toKey_(r.Issued), state: radioState_(r, staff)
    }))
  };
}

function radioCc_(s) {
  const ids = String(s.RADIO_ALERT_CC || s.KEY_ALERT_CC || '').split(/[\s,;]+/).filter(x => /^[UW][A-Z0-9]{6,}$/.test(x));
  return ids.length ? '\ncc ' + ids.map(x => '<@' + x + '>').join(' ') : '';
}

// b: { name, radio, what: 'lost' | 'damaged' | 'ok', where, photo }
function radioReport_(b) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ctx = context_();
    const name = String(who_(ctx, b).Name).trim();
    const t = read_(RADIO_TAB.REG);
    const r = t.rows.find(x => norm_(x.Radio) && norm_(x.Radio) === norm_(b.radio));
    if (!r || radioFlag_(r) === 'retired') throw new Error('Pick the radio.');
    const what = String(b.what || '');
    if (['lost', 'damaged', 'ok'].indexOf(what) < 0) throw new Error('Pick what has happened.');
    const where = String(b.where || '').trim().slice(0, 300);
    if (!where) throw new Error(what === 'lost' ? 'Say where you last had it.' : what === 'damaged' ? 'Say what is wrong with it.' : 'Say where it was, or what was fixed.');
    const was = radioFlag_(r);
    if (what === 'ok' && !was) throw new Error('That radio is not reported lost or damaged.');
    const label = String(r.Radio).trim(), now = new Date();
    const img = radioImg_(b.photo);
    const photo = img ? radioSaveImg_(ctx.s, img, label + ' ' + name + ' ' + what) : '';
    r.Status = { lost: 'Lost', damaged: 'Damaged', ok: '' }[what];
    r.Status = radioState_(r, ctx.staff);
    writeRow_(t, r._row, { 'Status': r.Status });
    radioPaint_(t, r._row, r.Status);
    radioLog_({ 'When': now, 'Radio': label, 'Serial': String(r.Serial || ''), 'What': { lost: 'Lost', damaged: 'Damaged', ok: 'Back' }[what], 'Staff': name, 'Details': where, 'Front photo': photo, 'Device': String(b.ua || '').slice(0, 160) });
    PropertiesService.getScriptProperties().setProperty('dirty', '1');
    const holder = String(r.Holder || '').trim();
    const safe = where.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const title = { lost: ':rotating_light: *Radio missing - ', damaged: ':wrench: *Radio damaged - ', ok: ':white_check_mark: *Radio back - ' }[what] + label + '*';
    const posted = keySlack_(ctx.s, title + '\n' + (holder ? 'Issued to ' + slackName_(ctx, holder) : 'Not issued to anyone') +
      '\nReported by ' + slackName_(ctx, name) + ', ' + when_(now) + '\n' + { lost: 'Last had it: ', damaged: 'What\'s wrong: ', ok: (was === 'lost' ? 'Where it was: ' : 'What was done: ') }[what] + safe + radioCc_(ctx.s));
    return { ok: true, radio: label, state: r.Status, posted };
  } finally {
    lock.releaseLock();
  }
}
