/**
 * Saves the survey's answers in this Google Sheet, and gives them to the results page.
 * Setup: README.md. Set the script property RESULTS_KEY (Project Settings > Script properties): the results page asks for it.
 *
 * Sheets (each made on its first answer):
 *   Responses: one row per person who answered the questions (part "main").
 *   Names:     one row per person who then helped with the names (part "names"), with the same id.
 *   Duels:     one row per pair of names shown, with the name picked ("none": can't decide).
 */

var RESPONSE_COLUMNS = [
  'received', 'id', 'lang', 'role', 'ref', 'seconds',
  'students', 'tools', 'hassle', 'features', 'money', 'payMethods', 'price', 'find', 'wants', 'wouldUse', 'extras',
  'suggestion', 'contact'
];
var ANSWER_KEYS = ['students', 'tools', 'hassle', 'features', 'money', 'payMethods', 'price', 'find', 'wants', 'wouldUse', 'extras'];
var NAMES_COLUMNS = ['received', 'id', 'lang', 'role', 'ref', 'seconds', 'hardest', 'nameIdea', 'contact'];
var DUEL_COLUMNS = ['received', 'id', 'lang', 'role', 'left', 'right', 'picked', 'ms'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = (e && e.postData && e.postData.contents) || '';
    if (body.length > 20000) return json_({ ok: false, error: 'too_big' });
    var d = JSON.parse(body);
    if (d.website) return json_({ ok: true });            // the hidden field: a bot
    if (!d.id || !/^[\w-]{8,64}$/.test(String(d.id))) return json_({ ok: false, error: 'bad_id' });
    var part = d.part === 'names' ? 'names' : 'main';

    lock.waitLock(10000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var now = new Date();
    var head = [now, code_(d.id, 64), code_(d.lang, 4), code_(d.role, 12), code_(d.ref, 30), Math.min(Number(d.seconds) || 0, 86400)];

    if (part === 'main') {
      var responses = sheet_(ss, 'Responses', RESPONSE_COLUMNS);
      if (seen_(responses, String(d.id))) return json_({ ok: true, duplicate: true });
      var a = d.answers && typeof d.answers === 'object' ? d.answers : {};
      var row = head.slice();
      ANSWER_KEYS.forEach(function (k) { row.push(Array.isArray(a[k]) ? a[k].slice(0, 12).map(function (x) { return code_(x, 20); }).join(',') : code_(a[k], 20)); });
      row.push(text_(d.suggestion, 500), text_(d.contact, 120));
      responses.appendRow(row);
      return json_({ ok: true });
    }

    var names = sheet_(ss, 'Names', NAMES_COLUMNS);
    if (seen_(names, String(d.id))) return json_({ ok: true, duplicate: true });
    names.appendRow(head.concat([code_(d.hardest, 20), text_(d.nameIdea, 80), text_(d.contact, 120)]));
    var duels = sheet_(ss, 'Duels', DUEL_COLUMNS);
    var rows = (Array.isArray(d.duels) ? d.duels : []).slice(0, 16).map(function (x) {
      return [now, code_(d.id, 64), code_(d.lang, 4), code_(d.role, 12), code_(x.a, 20), code_(x.b, 20), code_(x.pick, 20), Math.min(Number(x.ms) || 0, 600000)];
    });
    if (rows.length) duels.getRange(duels.getLastRow() + 1, 1, rows.length, DUEL_COLUMNS.length).setValues(rows);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (e2) { /* not held */ }
  }
}

/** The results page: everything but contact details, only with the key. */
function doGet(e) {
  var key = PropertiesService.getScriptProperties().getProperty('RESULTS_KEY');
  if (!key || !e || !e.parameter || e.parameter.key !== key) return json_({ ok: false, error: 'key' });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var noContact = function (r) { delete r.contact; return r; };
  return json_({
    ok: true,
    responses: rows_(ss.getSheetByName('Responses')).map(noContact),
    names: rows_(ss.getSheetByName('Names')).map(noContact),
    duels: rows_(ss.getSheetByName('Duels'))
  });
}

function sheet_(ss, name, columns) {
  var s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name);
    s.getRange(1, 1, 1, columns.length).setValues([columns]).setFontWeight('bold');
    s.setFrozenRows(1);
    // Plain text after the date: otherwise Sheets reads an answer such as "3-4" as a date
    s.getRange(1, 2, s.getMaxRows(), columns.length - 1).setNumberFormat('@');
  }
  return s;
}

function seen_(s, id) {
  var last = s.getLastRow();
  if (last < 2) return false;
  return s.getRange(2, 2, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext() !== null;
}

function rows_(s) {
  if (!s || s.getLastRow() < 2) return [];
  var values = s.getDataRange().getValues();
  var head = values.shift();
  return values.map(function (v) {
    var o = {};
    head.forEach(function (h, i) { o[h] = v[i] instanceof Date ? v[i].toISOString() : v[i]; });
    return o;
  });
}

/** A short code such as "tutor" or "4to10": letters, digits, - + and _ only. */
function code_(v, max) {
  return String(v == null ? '' : v).replace(/[^\w+\-]/g, '').slice(0, max);
}

/** Free text. A cell that starts with = + - or @ would be read as a formula, so it gets a ' in front. */
function text_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
