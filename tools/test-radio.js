// node tools/test-radio.js - radio register rules, run against the real backend code with a mocked Google.
const assert = require('assert'), mock = require('./gas-mock.js');
const SIG = 'data:image/png;base64,' + 'A'.repeat(400), PHOTO = 'data:image/jpeg;base64,' + 'B'.repeat(4000);
let n = 0, bad = 0;
const t = (name, fn) => { n++; try { fn(); console.log('ok   ' + name); } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + (e.message || e).split('\n')[0]); } };
const fresh = o => { const b = mock(mock.fixture(), o); b.run('setupRadios()'); return b; };
const sign = (b, name, extra) => b.post(Object.assign({ action: 'sign', name, code: 'OHS-36', version: 1, readSeconds: 60, declare: true, signature: SIG }, extra || {}));
const both = l => ({ radioPhotos: { [l]: { front: PHOTO, back: PHOTO } }, radioAgree: true });
const me = (b, name) => b.post({ action: 'me', name });
const radio = (b, l) => b.rows('Radios').find(r => r.Radio === l);
const log = b => b.rows('Radio Log').map(r => r.Radio + ' ' + r.What + ' ' + r.Staff);

t('setup seeds the first radios to Brodie and Flynn and logs the issue', () => {
  const b = fresh();
  assert.deepStrictEqual([radio(b, 'R01').Holder, radio(b, 'R01').Serial, radio(b, 'R01')['Speaker mic']], ['Brodie Macdonald', 'C5B12337', 'M01 (KMC-45D)']);
  assert.deepStrictEqual([radio(b, 'R02').Holder, radio(b, 'R02').Serial, radio(b, 'R02')['Speaker mic']], ['Flynn Sinclair', 'C5B12334', '']);
  assert.strictEqual(radio(b, 'R03').Status, 'Spare');
  assert.deepStrictEqual(log(b), ['R01 Issued Brodie Macdonald', 'R02 Issued Flynn Sinclair']);
});
t('running setup twice does not duplicate anything', () => { const b = fresh(); b.run('setupRadios()'); assert.strictEqual(b.rows('Radios').length, 3); assert.strictEqual(b.rows('Radio Log').length, 2); });
t('a holder is due 14 days after the radio is issued; others keep the normal first-due date', () => {
  const b = fresh(), i = me(b, 'Brodie Macdonald').items['OHS-36'], o = me(b, 'Mitch Mahoney').items['OHS-36'];
  assert.deepStrictEqual([i.status, i.daysLeft, o.status, o.daysLeft], ['To sign', 14, 'To sign', 90]);
});
t('me lists only my radio, with the end of the serial and the terms', () => {
  const r = me(fresh(), 'Brodie Macdonald').radio;
  assert.strictEqual(r.code, 'OHS-36'); assert.deepStrictEqual(r.list.map(x => [x.radio, x.serialEnd, x.mic]), [['R01', '2337', 'M01 (KMC-45D)']]); assert.strictEqual(r.terms.length, 2);
  assert.ok(!JSON.stringify(r).includes('C5B12337'));
});
t('no radio: signs with no photo step', () => { const b = fresh(); assert.strictEqual(me(b, 'Mitch Mahoney').radio.list.length, 0); assert.strictEqual(sign(b, 'Mitch Mahoney').ok, true); assert.strictEqual(me(b, 'Mitch Mahoney').items['OHS-36'].status, 'Current'); });
t('holder cannot sign without both photos, and nothing is recorded', () => {
  const b = fresh();
  assert.match(sign(b, 'Brodie Macdonald').error, /photo/i);
  assert.match(sign(b, 'Brodie Macdonald', { radioPhotos: { R01: { front: PHOTO } }, radioAgree: true }).error, /back/i);
  assert.strictEqual(b.rows('Register').length, 0); assert.strictEqual(radio(b, 'R01')['Signed by'], '');
});
t('holder cannot sign without agreeing to the terms', () => { const b = fresh(); assert.match(sign(b, 'Brodie Macdonald', { radioPhotos: both('R01').radioPhotos }).error, /tick/i); assert.strictEqual(b.rows('Register').length, 0); });
t('photo upload failure records nothing as signed', () => {
  let down = true; const b = fresh({ failPhotos: () => down });
  assert.strictEqual(sign(b, 'Brodie Macdonald', both('R01')).ok, false); assert.strictEqual(b.rows('Register').length, 0); assert.strictEqual(radio(b, 'R01')['Signed by'], '');
  down = false; assert.strictEqual(sign(b, 'Brodie Macdonald', both('R01')).ok, true);
});
t('holder signs with photos: current for 12 months, register and log filled, photos private', () => {
  const b = fresh(), r = sign(b, 'Brodie Macdonald', both('R01')); assert.strictEqual(r.ok, true, r.error);
  const y = Number(b.run('dayKey_(new Date())').slice(0, 4)); assert.strictEqual(r.validUntil.slice(0, 4), String(y + 1));
  const row = radio(b, 'R01'); assert.strictEqual(row.Status, 'Signed'); assert.strictEqual(row['Signed by'], 'Brodie Macdonald'); assert.match(row['Front photo'], /HYPERLINK/); assert.match(row['Back photo'], /HYPERLINK/);
  assert.strictEqual(me(b, 'Brodie Macdonald').items['OHS-36'].status, 'Current');
  assert.ok(log(b).includes('R01 Signed Brodie Macdonald')); assert.ok(!Object.values(b.files).some(f => f.shared));
});
t('other documents sign exactly as before', () => { const b = fresh(); const r = b.post({ action: 'sign', name: 'Brodie Macdonald', code: 'OHS-19', version: 1, readSeconds: 60, declare: true, signature: SIG }); assert.strictEqual(r.ok, true, r.error); assert.strictEqual(radio(b, 'R01')['Signed by'], ''); });
t('moving a radio clears the old sign-off and makes the new holder due', () => {
  const b = fresh(); sign(b, 'Brodie Macdonald', both('R01')); sign(b, 'Mitch Mahoney');
  b.set('Radios', 'R01', 'Holder', 'Mitch Mahoney');
  assert.strictEqual(me(b, 'Mitch Mahoney').items['OHS-36'].status, 'To sign', 'due before the 10-minute sync too');
  b.run('radioSync_()');
  const row = radio(b, 'R01'); assert.deepStrictEqual([row.Status, row['Signed by'], row['Front photo']], ['To sign', '', '']);
  assert.deepStrictEqual(log(b).slice(-2), ['R01 Returned Brodie Macdonald', 'R01 Issued Mitch Mahoney']);
  const i = me(b, 'Mitch Mahoney').items['OHS-36']; assert.deepStrictEqual([i.status, i.daysLeft], ['To sign', 14]);
  assert.strictEqual(me(b, 'Brodie Macdonald').items['OHS-36'].status, 'Current');
});
t('signing straight after a handover, before the sync, is kept', () => {
  const b = fresh(); b.set('Radios', 'R03', 'Holder', 'Mitch Mahoney'); assert.strictEqual(sign(b, 'Mitch Mahoney', both('R03')).ok, true); b.run('radioSync_()');
  assert.deepStrictEqual([radio(b, 'R03').Status, radio(b, 'R03')['Signed by']], ['Signed', 'Mitch Mahoney']); assert.deepStrictEqual(log(b).slice(-2), ['R03 Issued Mitch Mahoney', 'R03 Signed Mitch Mahoney']);
});
t('who authorised a handover is kept in the register and the log', () => {
  const b = fresh(); assert.strictEqual(radio(b, 'R01')['Authorised by'], 'Andrew Anderson');
  b.set('Radios', 'R03', 'Holder', 'Mitch Mahoney'); b.set('Radios', 'R03', 'Authorised by', 'Ben Hartley'); b.run('radioSync_()');
  assert.strictEqual(b.rows('Radio Log').slice(-1)[0]['Authorised by'], 'Ben Hartley'); b.set('Radios', 'R03', 'Holder', ''); b.run('radioSync_()'); assert.strictEqual(radio(b, 'R03')['Authorised by'], '');
});
t('clearing the holder makes the radio spare and keeps its history', () => { const b = fresh(); b.set('Radios', 'R02', 'Holder', ''); b.run('radioSync_()'); assert.strictEqual(radio(b, 'R02').Status, 'Spare'); assert.deepStrictEqual(log(b).slice(-1), ['R02 Returned Flynn Sinclair']); });
t('a first name is corrected; an unclear or unknown name is flagged', () => {
  const b = fresh(); b.set('Radios', 'R03', 'Holder', 'mitch'); b.run('radioSync_()'); assert.strictEqual(radio(b, 'R03').Holder, 'Mitch Mahoney'); assert.strictEqual(radio(b, 'R03').Status, 'To sign');
  b.set('Radios', 'R03', 'Holder', 'Bruce'); b.run('radioSync_()'); assert.strictEqual(radio(b, 'R03').Status, 'CHECK NAME');
});
t('Neil means the crew member, not a guest', () => { const b = fresh(); b.set('Radios', 'R03', 'Holder', 'Neil'); b.run('radioSync_()'); assert.strictEqual(radio(b, 'R03').Holder, 'Neil Harper'); });
t('holder who has left is flagged to get the radio back', () => { const b = fresh(); b.set('Staff', 'Flynn Sinclair', 'Active', false); b.run('radioSync_()'); assert.strictEqual(radio(b, 'R02').Status, 'HOLDER LEFT'); });
t('sync writes nothing when nothing has changed', () => { const b = fresh(); b.run('radioSync_()'); const w = b.sheets.Radios.writes; assert.strictEqual(b.run('radioSync_()'), false); assert.strictEqual(b.sheets.Radios.writes, w); });
t('reporting lost alerts Andrew, Ben and Neil, and stays lost through a sync', () => {
  const b = fresh(), r = b.post({ action: 'radioReport', name: 'Brodie Macdonald', radio: 'R01', what: 'lost', where: '14th fairway' }); assert.strictEqual(r.ok, true, r.error);
  b.run('radioSync_()'); assert.strictEqual(radio(b, 'R01').Status, 'Lost');
  assert.match(b.slack[0], /R01/); assert.match(b.slack[0], /14th fairway/); ['U06BCCG4HT9', 'U06NBNSR9LG', 'U06FJ0J1RH8', 'U0839HLQA8G'].forEach(u => assert.ok(b.slack[0].includes(u), u));
  assert.strictEqual(me(b, 'Brodie Macdonald').radio.list.length, 0, 'no photo asked for a lost radio');
});
t('a lost radio that turns up goes back to its holder', () => { const b = fresh(); sign(b, 'Brodie Macdonald', both('R01')); const f = w => b.post({ action: 'radioReport', name: 'Flynn Sinclair', radio: 'R01', what: w, where: 'pump shed' }); f('lost'); assert.strictEqual(f('ok').ok, true); assert.strictEqual(radio(b, 'R01').Status, 'Signed'); assert.strictEqual(b.slack.length, 2); });
t('damaged radio is flagged, with an optional photo, and still signs', () => { const b = fresh(); const r = b.post({ action: 'radioReport', name: 'Flynn Sinclair', radio: 'R02', what: 'damaged', where: 'cracked screen', photo: PHOTO }); assert.strictEqual(r.ok, true, r.error); assert.strictEqual(radio(b, 'R02').Status, 'Damaged'); assert.strictEqual(sign(b, 'Flynn Sinclair', both('R02')).ok, true); assert.strictEqual(radio(b, 'R02').Status, 'Damaged'); });
t('a report needs a real radio, a known type and some detail', () => { const b = fresh(), f = x => b.post(Object.assign({ action: 'radioReport', name: 'Flynn Sinclair', radio: 'R02', what: 'lost', where: 'x' }, x)).ok; assert.deepStrictEqual([f({ radio: 'R99' }), f({ what: 'stolen!' }), f({ where: ' ' }), f({ what: 'ok' })], [false, false, false, false]); assert.strictEqual(b.slack.length, 0); });
t('public list has holder and state but never a serial or photo link', () => { const b = fresh(); sign(b, 'Brodie Macdonald', both('R01')); const s = b.get({ action: 'radios' }); assert.deepStrictEqual(s.radios.map(r => [r.radio, r.holder, r.state]), [['R01', 'Brodie Macdonald', 'Signed'], ['R02', 'Flynn Sinclair', 'To sign'], ['R03', '', 'Spare']]); assert.ok(!/C5B|drive\.test/.test(JSON.stringify(s))); });
t('backend works before the radio tabs exist', () => { const b = mock(mock.fixture()); assert.strictEqual(me(b, 'Brodie Macdonald').ok, true); assert.strictEqual(sign(b, 'Brodie Macdonald').ok, true); });
t('7am reminder tags radio holders from day one', () => { const r = fresh().run("remind_({ dryRun: true, force: true }).text"); assert.match(r, /U0839HLQA8G/); assert.match(r, /Two-Way Radios/); });
console.log((n - bad) + '/' + n + ' passed'); process.exit(bad ? 1 : 0);
