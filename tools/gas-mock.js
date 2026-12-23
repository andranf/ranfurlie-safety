// Minimal in-memory stand-in for Google Apps Script, used by tools/test-radio.js and the local preview server.
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
module.exports = function makeBackend(tabs, opts) {
  opts = opts || {};
  const slack = [], files = {}, props = {}, cache = {};
  let fileN = 0;
  const noop = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : noop()), apply: () => noop() });
  function sheet(name, data) {
    const sh = {
      name, data,
      getName: () => name, getIndex: () => 1, getLastRow: () => data.length, getLastColumn: () => data.reduce((m, r) => Math.max(m, r.length), 0),
      getDataRange: () => sh.getRange(1, 1, Math.max(1, data.length), Math.max(1, sh.getLastColumn())),
      appendRow: r => { data.push(r.slice()); return sh; },
      deleteRow: n => { data.splice(n - 1, 1); }, clear: () => { data.length = 0; return sh; },
      getRange(r, c, nr, nc) {
        nr = nr || 1; nc = nc || 1;
        const cell = v => (typeof v === 'string' && /^=HYPERLINK\("([^"]*)","([^"]*)"\)$/.test(v) && opts.formulas !== false ? v : v);
        const base = {
          getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => { const v = (data[r - 1 + i] || [])[c - 1 + j]; return v === undefined ? '' : cell(v); })),
          setValues: vals => { vals.forEach((row, i) => row.forEach((v, j) => put(r + i, c + j, v))); return rng; },
          setValue: v => { put(r, c, v); return rng; }, getValue: () => ((data[r - 1] || [])[c - 1])
        };
        const put = (rr, cc, v) => { while (data.length < rr) data.push([]); const row = data[rr - 1]; while (row.length < cc) row.push(''); row[cc - 1] = v; sh.writes++; };
        const rng = new Proxy(base, { get: (t, k) => (k in t ? t[k] : () => rng) });
        return rng;
      }, writes: 0
    };
    return new Proxy(sh, { get: (t, k) => (k in t ? t[k] : () => sh), set: (t, k, v) => { t[k] = v; return true; } });
  }
  const sheets = {};
  Object.keys(tabs).forEach(n => { sheets[n] = sheet(n, tabs[n].map(r => r.slice())); });
  const ss = { getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = sheet(n, [])), getSheets: () => Object.values(sheets), getSpreadsheetTimeZone: () => 'Australia/Melbourne', setSpreadsheetTimeZone() {}, deleteSheet() {} };
  const fmt = (d, tz, f) => {
    const p = {}; new Intl.DateTimeFormat('en-AU', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(d).forEach(x => { p[x.type] = x.value; });
    const H = Number(p.hour) % 24, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return f.replace(/yyyy|yy|MMM|MM|dd|d|EEE|HH|h|mm|a/g, t => ({ yyyy: p.year, yy: p.year.slice(2), MMM: MON[Number(p.month) - 1], MM: p.month, dd: p.day, d: String(Number(p.day)), EEE: p.weekday, HH: ('0' + H).slice(-2), h: String((H + 11) % 12 + 1), mm: p.minute, a: H < 12 ? 'am' : 'pm' }[t]));
  };
  const folder = id => ({ getId: () => id, createFile: b => { if (opts.failPhotos && opts.failPhotos()) throw new Error('Drive is down'); const fid = 'f' + (++fileN); files[fid] = { id: fid, folder: id, name: b.name }; return { getId: () => fid, getUrl: () => 'https://drive.test/' + fid, setSharing() { files[fid].shared = true; } }; }, createFolder: n => { files['dir:' + n] = { id: 'dir:' + n }; return folder('dir:' + n); }, setSharing() {} });
  const ctx = {
    console: { log() {}, warn() {}, error: (...a) => { if (opts.verbose) console.error(...a); } }, JSON, Math, Object, Array, String, Number, isNaN, isFinite, parseInt, parseFloat, RegExp, Error, encodeURIComponent, Date: opts.Date || Date,
    SpreadsheetApp: { openById: () => ss, newDataValidation: () => noop() },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: k => { delete props[k]; } }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    UrlFetchApp: { fetch: (u, o) => { slack.push(JSON.parse(o.payload).text); return { getResponseCode: () => 200, getContentText: () => 'ok' }; } },
    DriveApp: { getFolderById: folder, createFolder: n => folder('dir:' + n), getFileById: () => ({ getParents: () => ({ next: () => folder('root') }), setContent() {} }), Access: {}, Permission: {} },
    Utilities: { formatDate: fmt, base64Decode: s => Buffer.from(s, 'base64'), newBlob: (b, m, n) => ({ bytes: b, mime: m, name: n }), computeDigest: (a, s) => Array.from(crypto.createHash('sha256').update(s).digest()).map(x => (x > 127 ? x - 256 : x)), DigestAlgorithm: {}, Charset: {}, getUuid: () => 'uuid', parseDate: s => new Date(s.replace(' ', 'T') + ':00+11:00') },
    ContentService: { createTextOutput: t => ({ setMimeType: () => t }), MimeType: {} }, MimeType: {}, ScriptApp: {}
  };
  vm.createContext(ctx);
  const dir = path.join(__dirname, '..', 'backend');
  const src = fs.readdirSync(dir).filter(f => /\.gs$/.test(f)).sort((a, b) => (a === 'Code.gs' ? -1 : b === 'Code.gs' ? 1 : a < b ? -1 : 1)).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;\n');
  vm.runInContext(src, ctx, { filename: 'backend.gs' });
  const run = code => vm.runInContext(code, ctx);
  const rows = n => { const d = sheets[n].data; return d.slice(1).map(r => Object.fromEntries(d[0].map((h, i) => [h, r[i] === undefined ? '' : r[i]]))); };
  return {
    sheets, slack, files, props, run, rows,
    set(n, find, col, v) { const d = sheets[n].data, i = d.findIndex((r, k) => k && r[0] === find); d[i][d[0].indexOf(col)] = v; },
    post: b => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) } })),
    get: q => JSON.parse(ctx.doGet({ parameter: q })),
    clearCache() { Object.keys(cache).forEach(k => delete cache[k]); }
  };
};
module.exports.fixture = function () {
  const now = new Date();
  return {
    Settings: [['Key', 'Value', 'What it does'], ['PIN_SALT', 'x', ''], ['SIGNATURE_FOLDER_ID', 'sig', ''], ['SLACK_WEBHOOK_URL', 'https://hook.test', ''], ['GO_LIVE_DATE', '2026-10-13', ''], ['FIRST_DUE_DAYS_LOW', '90', ''], ['FIRST_DUE_DAYS_MEDIUM', '42', ''], ['RENEW_MONTHS_MEDIUM', '12', ''], ['RENEW_MONTHS_LOW', '24', ''], ['RESIGN_ON_UPDATE', 'TRUE', ''], ['SITE_URL', 'https://site.test/', ''], ['KEY_ALERT_CC', 'U06BCCG4HT9 U06NBNSR9LG U06FJ0J1RH8', ''], ['KEY_DUE_DAY', 'Tue', '']],
    Staff: [['Name', 'Slack ID', 'Role', 'Site', 'Groups', 'PIN', 'Active', 'Start date', 'Notes', 'TurfDog name'],
      ['Brodie Macdonald', 'U0839HLQA8G', '', '', 'Crew', '', true, '', '', ''], ['Flynn Sinclair', 'U08C1SVFSFR', '', '', 'Crew', '', true, '', '', ''],
      ['Neil Harper', 'U06FJ0J1RH8', '', '', 'Crew', '', true, '', '', ''], ['Neil Taylor', '', '', '', 'Guest', '', true, '', '', ''], ['Mitch Mahoney', '', '', '', 'Crew', '', true, '', '', '']],
    Documents: [['Code', 'Title', 'Category', 'Risk', 'Applies to', 'Renew (months)', 'Read time (sec)', 'Summary', 'Status', 'Version', 'Updated', 'File ID', 'File name', 'Link', 'Added', 'Notes'],
      ['OHS-36', 'Two-Way Radios', 'General OHS & Emergency', 'Low', 'All', 12, 1, 'Radios', 'Live', 1, now, 'file36', 'x', 'https://docs.google.com/document/d/file36/edit', now, ''],
      ['OHS-19', 'Working Alone', 'General OHS & Emergency', 'Medium', 'All', '', 1, 'Alone', 'Live', 1, now, 'file19', 'x', 'https://docs.google.com/document/d/file19/edit', now, '']],
    Register: [['Signed at', 'Receipt', 'Staff', 'Code', 'Document', 'Version', 'Risk', 'Valid until', 'Read time (sec)', 'Signature', 'Declaration', 'Device', 'Knowledge check']],
    Questions: [['Code', 'No.', 'Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Answer', 'Why']],
    Reminders: [['Sent at', 'Staff', 'Slack ID', 'Overdue', 'Due', 'Codes']],
    'Read me': [['x']], Matrix: [['x']], Keys: [['Key', 'Description', 'Active', 'Status', 'With', 'Since', 'Due back', 'Notes']],
    'Key Log': [['Out at', 'Receipt', 'Key', 'Staff', 'Due back', 'Key SOP', 'Agreed to', 'Signature', 'Device', 'Returned at', 'Returned by', 'Status', 'Callouts', 'Last callout', 'Lost report', 'Notes']],
    'Pre-starts': [['Done at', 'Staff', 'Machine', 'Checklist', 'Items', 'Issues', 'On the board', 'Logged at']],
    'Machine Bookings': [['Date', 'Shift', 'Task', 'Staff', 'Machine', 'Pre-start', 'Pre-start at', 'SWP', 'SWP status', 'Reminders', 'Last reminder', 'Notes']],
    Machines: [['Machine', 'Model', 'Type', 'SWP', 'Pre-start', 'Last booked', 'Last pre-start', 'Notes']]
  };
};
