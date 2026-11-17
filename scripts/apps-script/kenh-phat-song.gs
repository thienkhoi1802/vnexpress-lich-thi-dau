/**
 * Kênh phát sóng — Google Apps Script gắn vào Google Sheet "Kênh phát sóng - Lịch thi đấu VnExpress".
 * Cài: Tiện ích mở rộng > Apps Script, dán file này, lưu, chạy setup() một lần (cấp quyền),
 *      rồi chạy installTriggers() một lần để tự đồng bộ mỗi giờ.
 *
 * Tab "Trận" là CỬA SỔ TRƯỢT: chỉ giữ trận trong DAYS_AHEAD ngày tới (không đưa cả mùa vào).
 * Giải có mặc định ở tab "Theo giải" thì trận xa hơn vẫn có kênh, không cần dòng riêng.
 * Website chỉ đọc cột fixture_id, Kênh 1, Kênh 2 (Kênh 1/2 tự tính từ ô tích, tối đa 2).
 */
const API_URL = 'https://vnexpress-lich-thi-dau.vercel.app/api/fixtures?view=schedule&match_days=all';
const DAYS_AHEAD = 14;       // cửa sổ trượt (ngày)
const ARCHIVE_AFTER_H = 24;  // trận bắt đầu quá N giờ thì chuyển sang tab Lưu trữ
const MAX_CHANNELS = 2;
const TAB = 'Trận', ARCH = 'Lưu trữ', CH = 'Kênh', LG = 'Theo giải';
const FIXED = 8;             // A..H: fixture_id, Ngày giờ, Giải, Chủ nhà, Khách, Kênh 1, Kênh 2, Web đang hiện
const TICK = 20;             // I..AB: tối đa 20 kênh (mỗi kênh một cột ô tích)

// ---- Hàm thuần (có test trong node) ----
function pickWindow_(matches, nowSec, days, known) {
  return matches
    .filter(m => !known.has(Number(m.fixture_id)) && m.event_timestamp >= nowSec - 3 * 3600 && m.event_timestamp <= nowSec + days * 86400)
    .sort((a, b) => a.event_timestamp - b.event_timestamp)
    .map(m => [Number(m.fixture_id), String(m.event_date || '').replace('T', ' ').slice(0, 16),
      (m.league_meta && (m.league_meta.vnName || m.league_meta.name)) || '', (m.home_team && m.home_team.team_name) || '', (m.away_team && m.away_team.team_name) || '']);
}

function newLeagues_(matches, knownIds) {
  const out = new Map();
  matches.forEach(m => { const l = m.league_meta; if (l && l.id && !knownIds.has(Number(l.id))) out.set(Number(l.id), l.vnName || l.name); });
  return [...out];
}

// ---- Sheet ----
const col_ = n => { let s = ''; for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
const TICK_RANGE = r => `$${col_(FIXED + 1)}${r}:$${col_(FIXED + TICK)}${r}`;
const TICK_HEAD = `$${col_(FIXED + 1)}$1:$${col_(FIXED + TICK)}$1`;

function formulas_(r) {
  const pick = k => `=IFERROR(INDEX(FILTER(${TICK_HEAD},${TICK_RANGE(r)}=TRUE),1,${k}),"")`;
  const lg = c => `INDEX('${LG}'!${c}:${c},MATCH(C${r},'${LG}'!B:B,0))`;
  const web = `=IF(F${r}<>"",F${r}&IF(G${r}<>""," + "&G${r},""),IFERROR(${lg('C')}&IF(${lg('D')}<>""," + "&${lg('D')},""),""))`;
  return [pick(1), pick(2), web];
}

function channels_(ss) {
  return ss.getSheetByName(CH).getRange(2, 1, 59, 1).getValues().map(r => String(r[0]).trim()).filter(Boolean).slice(0, TICK);
}

// Cột ô tích = danh sách ở tab Kênh. Thêm kênh vào tab Kênh -> chạy lại (tự chạy mỗi giờ) là có cột mới.
function refreshChannels_(tr, ss) {
  const names = channels_(ss), last = Math.max(tr.getLastRow(), 2);
  const head = tr.getRange(1, FIXED + 1, 1, TICK);
  head.setValues([Array.from({ length: TICK }, (_, i) => names[i] || '')]).setFontWeight('bold');
  const body = tr.getRange(2, FIXED + 1, last - 1, TICK);
  body.clearDataValidations();
  if (names.length) tr.getRange(2, FIXED + 1, last - 1, names.length).insertCheckboxes();
  if (names.length < TICK) tr.getRange(2, FIXED + names.length + 1, last - 1, TICK - names.length).clearContent();
  return names;
}

function ids_(sh) {
  const n = sh ? sh.getLastRow() - 1 : 0;
  return n > 0 ? sh.getRange(2, 1, n, 1).getValues().map(r => Number(r[0])).filter(Boolean) : [];
}

function setup() {
  const ss = SpreadsheetApp.getActive();
  const tr = ss.getSheetByName(TAB);
  // Giữ lựa chọn kênh cũ: đọc Kênh 1/2 hiện có rồi tích lại theo tên kênh
  const n = Math.max(tr.getLastRow() - 1, 0);
  const old = new Map(n ? tr.getRange(2, 1, n, 7).getValues().map(r => [Number(r[0]), [r[5], r[6]].map(v => String(v).trim()).filter(Boolean)]) : []);
  const f = tr.getFilter(); if (f) f.remove(); // bộ lọc trên header có thể ẩn dòng; BTV dùng "Chế độ xem bộ lọc" thay thế
  tr.getRange(1, 1, 1, FIXED).setValues([['fixture_id', 'Ngày giờ (GMT+7)', 'Giải', 'Chủ nhà', 'Khách', 'Kênh 1', 'Kênh 2', 'Web đang hiện']]).setFontWeight('bold');
  tr.setFrozenRows(1);
  let arch = ss.getSheetByName(ARCH);
  if (!arch) {
    arch = ss.insertSheet(ARCH);
    arch.getRange(1, 1, 1, 8).setValues([['fixture_id', 'Ngày giờ (GMT+7)', 'Giải', 'Chủ nhà', 'Khách', 'Kênh 1', 'Kênh 2', 'Ngày lưu']]).setFontWeight('bold');
    arch.setFrozenRows(1);
  }
  const names = refreshChannels_(tr, ss);
  if (n) {
    tr.getRange(2, 6, n, 3).setFormulas(Array.from({ length: n }, (_, i) => formulas_(i + 2)));
    const ticks = tr.getRange(2, FIXED + 1, n, TICK).getValues();
    old.forEach((chs, id) => {
      const i = ids_(tr).indexOf(id);
      if (i >= 0) chs.forEach(c => { const k = names.indexOf(c); if (k >= 0) ticks[i][k] = true; });
    });
    tr.getRange(2, FIXED + 1, n, TICK).setValues(ticks);
  }
  SpreadsheetApp.getUi().alert('Đã thiết lập. Chạy installTriggers() một lần để tự đồng bộ mỗi giờ.');
}

function installTriggers() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'syncMatches').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('syncMatches').timeBased().everyHours(1).create();
}

function syncMatches() {
  const ss = SpreadsheetApp.getActive(), tr = ss.getSheetByName(TAB);
  const res = UrlFetchApp.fetch(API_URL, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('API lịch trả ' + res.getResponseCode()); // lỗi thì giữ nguyên sheet
  const matches = JSON.parse(res.getContentText()).matches || [];
  const known = new Set([...ids_(tr), ...ids_(ss.getSheetByName(ARCH))]);
  addLeagues_(ss, matches);
  const rows = pickWindow_(matches, Date.now() / 1000, DAYS_AHEAD, known);
  if (rows.length) {
    const start = Math.max(tr.getLastRow(), 1) + 1;
    tr.getRange(start, 1, rows.length, 5).setValues(rows);
    tr.getRange(start, 6, rows.length, 3).setFormulas(rows.map((_, i) => formulas_(start + i)));
    tr.getRange(2, 1, tr.getLastRow() - 1, FIXED + TICK).sort(2); // theo ngày giờ; công thức cùng dòng đi theo
  }
  refreshChannels_(tr, ss);
  archive_(ss, tr);
}

function addLeagues_(ss, matches) {
  const lg = ss.getSheetByName(LG), rows = newLeagues_(matches, new Set(ids_(lg)));
  if (!rows.length) return;
  const start = lg.getLastRow() + 1;
  lg.getRange(start, 1, rows.length, 2).setValues(rows);
  const rule = SpreadsheetApp.newDataValidation().requireValueInRange(ss.getSheetByName(CH).getRange('A2:A60'), true).setAllowInvalid(true).build();
  lg.getRange(start, 3, rows.length, 2).setDataValidation(rule);
}

// Trận bắt đầu quá ARCHIVE_AFTER_H giờ: chép sang Lưu trữ (giữ kênh đã dùng) rồi xoá khỏi tab Trận
function archive_(ss, tr) {
  const n = tr.getLastRow() - 1;
  if (n < 1) return;
  const cutoff = Utilities.formatDate(new Date(Date.now() - ARCHIVE_AFTER_H * 3600 * 1000), 'GMT+7', 'yyyy-MM-dd HH:mm');
  const vals = tr.getRange(2, 1, n, 7).getValues();
  const old = vals.map((r, i) => [i + 2, r]).filter(([, r]) => r[0] && String(r[1]) < cutoff);
  if (!old.length) return;
  const saved = Utilities.formatDate(new Date(), 'GMT+7', 'yyyy-MM-dd HH:mm');
  const arch = ss.getSheetByName(ARCH);
  arch.getRange(arch.getLastRow() + 1, 1, old.length, 8).setValues(old.map(([, r]) => [...r, saved]));
  old.map(([row]) => row).reverse().forEach(row => tr.deleteRow(row));
}

// Tối đa MAX_CHANNELS ô tích mỗi trận: tích kênh thứ 3 thì tự bỏ và báo
function onEdit(e) {
  const s = e.range.getSheet();
  if (s.getName() !== TAB || e.range.getRow() < 2 || e.range.getColumn() <= FIXED || e.value !== 'TRUE') return;
  const n = s.getRange(e.range.getRow(), FIXED + 1, 1, TICK).getValues()[0].filter(v => v === true).length;
  if (n > MAX_CHANNELS) { e.range.setValue(false); e.source.toast('Mỗi trận tối đa ' + MAX_CHANNELS + ' kênh', 'Kênh phát sóng', 4); }
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Kênh phát sóng')
    .addItem('Tìm trận…', 'searchMatch').addItem('Nhảy tới hôm nay', 'jumpToday')
    .addItem('Đồng bộ trận mới ngay', 'syncMatches').addItem('Cập nhật cột kênh', 'refreshMenu').addToUi();
}

function refreshMenu() { const ss = SpreadsheetApp.getActive(); refreshChannels_(ss.getSheetByName(TAB), ss); }

// Tô sáng mọi dòng khớp (không ẩn dòng, để website luôn đọc đủ dữ liệu)
function searchMatch() {
  const ui = SpreadsheetApp.getUi(), s = SpreadsheetApp.getActive().getSheetByName(TAB);
  const r = ui.prompt('Tìm trận', 'Gõ tên đội hoặc giải:', ui.ButtonSet.OK_CANCEL);
  const q = r.getResponseText().trim();
  if (r.getSelectedButton() !== ui.Button.OK || !q) return;
  const rows = [...new Set(s.getRange(2, 3, Math.max(s.getLastRow() - 1, 1), 3).createTextFinder(q).matchCase(false).findAll().map(c => c.getRow()))];
  if (!rows.length) return ui.alert('Không thấy trận nào.');
  s.setActiveRangeList(s.getRangeList(rows.map(n => `A${n}:H${n}`)));
}

function jumpToday() {
  const s = SpreadsheetApp.getActive().getSheetByName(TAB);
  const today = Utilities.formatDate(new Date(), 'GMT+7', 'yyyy-MM-dd');
  const d = s.getRange(2, 2, Math.max(s.getLastRow() - 1, 1), 1).getValues().map(r => String(r[0]));
  const i = d.findIndex(v => v >= today);
  s.setActiveRange(s.getRange((i < 0 ? d.length - 1 : i) + 2, 1));
}
