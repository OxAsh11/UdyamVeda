/**
 * Udyam Veda - waitlist web hook.
 * Receives the website's waitlist pop-up (via /api/waitlist on our server) and
 * appends one row to the tab "website" of "Udyam Veda - Waitlist responses".
 * The Google Form keeps writing to its own tab ("waitlist"); both tabs use the
 * same question columns, so they download as matching CSVs.
 *
 * Setup (once):
 *  1. script.google.com > New project, paste this file.
 *  2. Project Settings > Script properties > add WEBHOOK_SECRET = a long random
 *     string. Put the same string in Vercel as WAITLIST_SHEET_WEBHOOK_SECRET.
 *  3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *     Copy the URL ending in /exec into Vercel as WAITLIST_SHEET_WEBHOOK_URL.
 * "Anyone" only lets the URL be called; without the secret nothing is written.
 */
var SHEET_ID = '1eDuLZp4nYuSS-dOa73X-lLScPIh0z6M9sE2ok4fGW10';
var TAB = 'website';

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET');
    if (!secret || body.secret !== secret) return reply({ ok: false, error: 'unauthorized' });
    if (!Array.isArray(body.columns) || !Array.isArray(body.row) || body.row.length !== body.columns.length) {
      return reply({ ok: false, error: 'bad_row' });
    }

    lock.waitLock(10000);
    var sheet = SpreadsheetApp.openById(SHEET_ID);
    var tab = sheet.getSheetByName(TAB) || sheet.insertSheet(TAB);
    if (tab.getLastRow() === 0) {
      tab.appendRow(body.columns);
      tab.setFrozenRows(1);
    }
    tab.appendRow(body.row.map(asText));
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'failed' });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

/** Store answers as plain text, so "=…" or "+91…" can never run as a formula. */
function asText(value) {
  var text = String(value == null ? '' : value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
