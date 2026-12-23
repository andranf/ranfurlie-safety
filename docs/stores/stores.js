/* Shared by uniform.html and supplies.html. */
const API = window.SAFETY_CONFIG.API_URL;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const TICK = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="m15 25 6.5 6.5L34 18"/></svg>';
async function call(body, query) {
  let r;
  try { r = await fetch(API + (query || ''), body ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ ua: navigator.userAgent }, body)) } : {}); }
  catch (e) { throw new Error('No connection, so nothing was sent. Check your signal and try again.'); }
  let j; try { j = await r.json(); } catch (e) { throw new Error('That did not go through. Try again in a minute.'); }
  if (!j.ok) throw new Error(j.error === 'Unknown action' ? 'This page is not switched on yet.' : j.error || 'That did not go through.');
  return j;
}
/* The form opens straight away on the last lists this phone saw (or the ones in lists.js), then the live ones from the sheet drop in. */
function firstLists() { let c = null; try { c = JSON.parse(mem.get('rs_lists', 'null')); } catch (e) {} return Object.assign({ staff: [], items: [], supplies: [], low: [], terms: '' }, window.STORES_DEFAULT, c, { low: [] }); }
async function liveLists() { const d = await call(null, '?action=stores'); mem.set('rs_lists', JSON.stringify({ staff: d.staff, items: d.items, supplies: d.supplies, terms: d.terms })); return d; }
/* The office link (#office=KEY, in every email) is remembered on that phone. */
function officeKey() { const m = location.hash.match(/office=([\w-]+)/); if (m) { mem.set('rs_office', m[1]); history.replaceState(null, '', location.pathname + location.search + '#office'); return m[1]; } return /^#office/.test(location.hash) ? mem.get('rs_office', '') : ''; }
function nameSelect(el, staff, first) { const me = el.value || mem.get('rs_name', ''); el.innerHTML = '<option value="">' + (staff.length ? first : 'Loading names\u2026') + '</option>' + staff.map(n => '<option' + (n === me ? ' selected' : '') + '>' + esc(n) + '</option>').join(''); el.onchange = () => { if (el.value) mem.set('rs_name', el.value); }; }
const day = k => { const [y, m, d] = String(k).split('-').map(Number); return y ? new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : ''; };
function signPad(box) {
  const c = $('canvas', box), x = c.getContext('2d'); let on = false, len = 0, last = null;
  const fit = () => { const r = c.getBoundingClientRect(); if (!r.width) return; c.width = r.width * 2; c.height = r.height * 2; x.scale(2, 2); x.lineWidth = 2.6; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#111'; };
  const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.addEventListener('pointerdown', e => { if (!len) fit(); on = true; last = at(e); c.setPointerCapture(e.pointerId); box.classList.add('on'); const er = $('#err2'); if (er) er.textContent = ''; });
  c.addEventListener('pointermove', e => { if (!on) return; const p = at(e); x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); len += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; });
  ['pointerup', 'pointercancel'].forEach(k => c.addEventListener(k, () => { on = false; }));
  return { ok: () => len > 60, png: () => c.toDataURL('image/png'), clear() { len = 0; fit(); box.classList.remove('on'); } };
}
