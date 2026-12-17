/**
 * 청첩장 방명록 + 참석여부 저장용 Google Apps Script
 * 사용법은 README.md 의 "방명록·참석여부 연결" 참고
 */
function sheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(headers); sh.setFrozenRows(1); }
  return sh;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function clean_(s, max) { return String(s || '').replace(/[<>]/g, '').slice(0, max); }

function doGet(e) {
  if (e.parameter.action === 'guestbook') {
    var sh = sheet_('방명록', ['일시', '이름', '메시지', '숨김']);
    var rows = sh.getDataRange().getValues().slice(1);
    var items = rows.filter(function (r) { return !r[3]; }).reverse().map(function (r) {
      return { date: Utilities.formatDate(new Date(r[0]), 'Asia/Seoul', 'yyyy.MM.dd'), name: r[1], message: r[2] };
    });
    return json_({ items: items });
  }
  return json_({ ok: true });
}

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (d.type === 'guestbook') {
      sheet_('방명록', ['일시', '이름', '메시지', '숨김'])
        .appendRow([new Date(), clean_(d.name, 20), clean_(d.message, 300), '']);
    } else if (d.type === 'rsvp') {
      sheet_('참석여부', ['일시', '구분', '참석', '성함', '인원', '식사'])
        .appendRow([new Date(), clean_(d.side, 5), clean_(d.attend, 5), clean_(d.name, 20), clean_(d.count, 10), clean_(d.meal, 5)]);
    }
  } finally { lock.releaseLock(); }
  return json_({ ok: true });
}
