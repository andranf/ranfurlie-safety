// node tools/test-stores.js - uniform and supplies rules, run against the real backend code with a mocked Google.
const assert = require('assert'), mock = require('./gas-mock.js');
const SIG = 'data:image/png;base64,' + 'A'.repeat(400);
let n = 0, bad = 0;
const t = (name, fn) => { n++; try { fn(); console.log('ok   ' + name); } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + (e.message || e).split('\n')[0]); } };
const fresh = hook => { const b = mock(mock.fixture()); b.run('setupStores()'); if (hook !== false) b.run("setSetting_('STORES_EMAIL_HOOK','https://hooks.test/x')"); return b; };
const key = b => b.rows('Settings').find(r => r.Key === 'STORES_OFFICE_KEY').Value;
const boots = { item: 'Work boots', style: 'Jogger', size: '10', why: 'Worn out' };
const ask = (b, x) => b.post(Object.assign({ action: 'uniReq', name: 'Flynn Sinclair', lines: [boots] }, x || {}));
const F = 'Flynn Sinclair';

t('setup twice does not duplicate the lists or change the office key', () => { const b = fresh(), k = key(b), c = b.rows('Uniform Items').length; b.run('setupStores()'); assert.strictEqual(b.rows('Uniform Items').length, c); assert.strictEqual(key(b), k); assert.ok(k.length >= 4); });
t('a request is saved and one email goes out with name, item, style and size', () => {
  const b = fresh(), r = ask(b, { note: 'Sole split' }); assert.strictEqual(r.ok, true); assert.strictEqual(r.emailed, true);
  assert.strictEqual(b.slack.length, 1); assert.strictEqual(b.slack[0], 'Uniform: Flynn Sinclair needs Work boots, Jogger, size 10');
  const q = b.rows('Uniform Requests')[0]; assert.deepStrictEqual([q.Name, q.Item, q.Style, String(q.Size), q.Status, q.Email, q.Note], [F, 'Work boots', 'Jogger', '10', 'New', 'Sent', 'Sole split']);
});
t('three items in one go is still one email', () => { const b = fresh(); ask(b, { lines: [boots, { item: 'Work pants', style: 'Straight leg', size: '34' }, { item: 'Gumboots', size: '10' }] }); assert.strictEqual(b.slack.length, 1); assert.strictEqual(b.rows('Uniform Requests').length, 3); });
t('no name, a wrong name, a guest style or size not on the list are refused and nothing is saved', () => {
  const b = fresh(); assert.match(ask(b, { name: '' }).error, /name/i); assert.match(ask(b, { name: 'Someone Else' }).error, /name/i);
  assert.match(ask(b, { lines: [{ item: 'Work boots', style: 'Clogs', size: '10' }] }).error, /style/i); assert.match(ask(b, { lines: [{ item: 'Work boots', style: 'Jogger', size: '99' }] }).error, /size/i);
  assert.match(ask(b, { lines: [] }).error, /at least one/i); assert.strictEqual(b.rows('Uniform Requests').length, 0); assert.strictEqual(b.slack.length, 0);
});
t('the same form sent twice from a phone with bad signal counts once', () => { const b = fresh(); ask(b, { id: 'abc' }); assert.strictEqual(ask(b, { id: 'abc' }).repeat, true); assert.strictEqual(b.rows('Uniform Requests').length, 1); assert.strictEqual(b.slack.length, 1); });
t('no hook: the request is still saved, and is emailed once when the hook is there', () => {
  const b = fresh(false), r = ask(b); assert.strictEqual(r.ok, true); assert.strictEqual(r.emailed, false); assert.strictEqual(b.rows('Uniform Requests')[0].Email, 'To send');
  b.run("setSetting_('STORES_EMAIL_HOOK','https://hooks.test/x')"); b.run('storesTick_()'); b.run('storesTick_()'); assert.strictEqual(b.slack.length, 1); assert.strictEqual(b.rows('Uniform Requests')[0].Email, 'Sent');
});
t('typed text can not become a formula', () => { const b = fresh(); ask(b, { note: '=IMPORTXML("x")' }); assert.strictEqual(b.rows('Uniform Requests')[0].Note[0], "'"); });
t('public calls never give out sizes; the office list does, with the key only', () => {
  const b = fresh(); ask(b);
  assert.ok(!('size' in b.post({ action: 'uniMine', name: F }).asked[0])); assert.ok(!JSON.stringify(b.get({ action: 'stores' })).includes('Uniform Requests'));
  assert.strictEqual(b.post({ action: 'storesOffice', key: 'nope' }).ok, false); assert.strictEqual(b.post({ action: 'storesOffice', key: '' }).ok, false);
  assert.strictEqual(b.post({ action: 'storesOffice', key: key(b) }).requests[0].Size, '10');
});
t('signing closes the request, keeps the signature and lands on the register', () => {
  const b = fresh(); ask(b); const q = b.post({ action: 'uniMine', name: F }).asked[0];
  const r = b.post({ action: 'uniSign', name: F, refs: [{ ref: q.ref, item: q.item, style: q.style, size: '10.5' }], ack: true, signature: SIG });
  assert.strictEqual(r.ok, true); const g = b.rows('Uniform Register')[0];
  assert.deepStrictEqual([g.Name, g.Item, String(g.Size), g.Status, g['Agreed to']], [F, 'Work boots', '10.5', 'Signed', 'I have received the items listed above, in the sizes shown.']);
  assert.strictEqual(b.rows('Uniform Requests')[0].Status, 'Received'); assert.strictEqual(b.post({ action: 'uniMine', name: F }).asked.length, 0); assert.strictEqual(b.post({ action: 'uniMine', name: F }).have.length, 1);
});
t('no tick or no signature: nothing signed. Someone else can not sign for my gear', () => {
  const b = fresh(); ask(b); const q = b.post({ action: 'uniMine', name: F }).asked[0], refs = [{ ref: q.ref, item: q.item, style: q.style }];
  assert.match(b.post({ action: 'uniSign', name: F, refs, signature: SIG }).error, /tick/i); assert.match(b.post({ action: 'uniSign', name: F, refs, ack: true, signature: 'x' }).error, /finger/i);
  assert.strictEqual(b.post({ action: 'uniSign', name: 'Neil Harper', refs, ack: true, signature: SIG }).ok, false); assert.strictEqual(b.rows('Uniform Register').length, 0);
});
t('gear handed out without a request can be signed for too', () => { const b = fresh(); assert.strictEqual(b.post({ action: 'uniSign', name: F, lines: [{ item: 'Polo shirt', style: 'Short sleeve', size: 'L', qty: 3 }], ack: true, signature: SIG }).ok, true); assert.strictEqual(b.rows('Uniform Register')[0].Qty, 3); });
t('office marks items ordered; a stale row is refused', () => {
  const b = fresh(); ask(b); const o = b.post({ action: 'storesOffice', key: key(b) }).requests[0];
  assert.strictEqual(b.post({ action: 'storesUpdate', key: key(b), tab: 'uniform', status: 'Ordered', rows: [{ row: o.row, ref: o.Ref }] }).n, 1); assert.strictEqual(b.rows('Uniform Requests')[0].Status, 'Ordered');
  assert.strictEqual(b.post({ action: 'storesUpdate', key: key(b), tab: 'uniform', status: 'New', rows: [{ row: o.row, ref: 'other' }] }).ok, false); assert.strictEqual(b.post({ action: 'storesUpdate', key: 'x', tab: 'uniform', status: 'New', rows: [] }).ok, false);
});
t('running low: one email, a repeat sends nothing, all gone sends again', () => {
  const b = fresh(), low = (lvl, x) => b.post(Object.assign({ action: 'supReq', items: [{ item: 'Paper towel', level: lvl }], where: 'Lunchroom' }, x || {}));
  assert.strictEqual(low('Low').ok, true); assert.strictEqual(b.slack[0], 'Running low: Paper towel'); assert.deepStrictEqual(low('Low').already, ['Paper towel']); assert.strictEqual(b.slack.length, 1);
  low('All gone', { name: F }); assert.strictEqual(b.slack[1], 'All gone: Paper towel'); assert.strictEqual(b.rows('Supplies Requests').length, 1); assert.strictEqual(b.rows('Supplies Requests')[0].Level, 'All gone');
  assert.strictEqual(b.get({ action: 'stores' }).low[0].item, 'Paper towel');
});
t('bought items come off the list and can be reported again', () => {
  const b = fresh(); b.post({ action: 'supReq', items: [{ item: 'Coffee' }] }); const o = b.post({ action: 'storesOffice', key: key(b) }).supplies[0];
  b.post({ action: 'storesUpdate', key: key(b), tab: 'supplies', status: 'Bought', rows: [{ row: o.row, ref: o.Ref }] }); assert.strictEqual(b.get({ action: 'stores' }).low.length, 0);
  b.post({ action: 'supReq', items: [{ item: 'Coffee' }] }); assert.strictEqual(b.slack.length, 2);
});
t('something not on the list can be typed; an empty form is refused', () => { const b = fresh(); assert.strictEqual(b.post({ action: 'supReq', items: [{ item: 'Vinegar', other: true }] }).ok, true); assert.match(b.post({ action: 'supReq', items: [] }).error, /tick/i); });
t('no more than 25 emails a day; the rest are kept to send', () => { const b = fresh(); for (let i = 0; i < 30; i++) ask(b); assert.strictEqual(b.slack.length, 25); assert.strictEqual(b.rows('Uniform Requests').filter(r => r.Email === 'To send').length, 5); });
t('guests are not on the list', () => { assert.ok(!fresh().get({ action: 'stores' }).staff.includes('Neil Taylor')); });
console.log((n - bad) + '/' + n); process.exit(bad ? 1 : 0);
