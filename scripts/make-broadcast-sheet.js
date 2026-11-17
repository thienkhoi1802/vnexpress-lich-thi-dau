// Tạo/làm mới data/kenh-phat-song.xlsx: tab "Theo giải" (mặc định cả giải) + tab "Trận" (ngoại lệ, chỉ trận sắp tới).
// Chạy: node scripts/make-broadcast-sheet.js   (cần server chạy ở BASE, mặc định http://localhost:3000)
// Giữ nguyên lựa chọn kênh đã có. DAYS = số ngày tới đưa vào tab "Trận" (mặc định 14).
const ExcelJS = require('exceljs');
const { CHANNEL_OPTIONS, FILE } = require('../lib/broadcast-sheet');

const BASE = process.env.BASE || 'http://localhost:3000';
const DAYS = Number(process.env.DAYS) || 14;

async function existing() {
  const wb = new ExcelJS.Workbook();
  const keep = { 'Trận': new Map(), 'Theo giải': new Map() };
  const firstCol = { 'Trận': 6, 'Theo giải': 3 }; // cột Kênh 1 của mỗi tab
  try { await wb.xlsx.readFile(FILE); } catch (e) { return keep; }
  for (const [tab, map] of Object.entries(keep)) {
    wb.getWorksheet(tab)?.eachRow((row, n) => { if (n > 1 && row.getCell(1).value) map.set(Number(row.getCell(1).value), [row.getCell(firstCol[tab]).value, row.getCell(firstCol[tab] + 1).value]); });
  }
  return keep;
}

function addSheet(wb, name, columns) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = columns;
  ws.getRow(1).font = { bold: true };
  return ws;
}

(async () => {
  const res = await fetch(`${BASE}/api/fixtures?view=schedule&match_days=all`);
  if (!res.ok) throw new Error(`Không tải được lịch (${res.status})`);
  const { matches } = await res.json();
  const keep = await existing();
  const now = Date.now() / 1000;
  const upcoming = matches.filter(m => m.event_timestamp >= now - 3 * 3600 && m.event_timestamp <= now + DAYS * 86400)
    .sort((a, b) => a.event_timestamp - b.event_timestamp);
  const leagues = [...new Map(matches.map(m => [m.league_meta?.id, m.league_meta]).filter(([id]) => id)).values()];

  const wb = new ExcelJS.Workbook();
  const lg = addSheet(wb, 'Theo giải', [
    { header: 'league_id', key: 'id', width: 11 }, { header: 'Giải', key: 'name', width: 34 }, { header: 'Kênh 1', key: 'c1', width: 18 }, { header: 'Kênh 2', key: 'c2', width: 18 }
  ]);
  leagues.forEach(l => { const k = keep['Theo giải'].get(Number(l.id)) || []; lg.addRow({ id: Number(l.id), name: l.vnName || l.name, c1: k[0] || '', c2: k[1] || '' }); });
  const tr = addSheet(wb, 'Trận', [
    { header: 'fixture_id', key: 'id', width: 12 }, { header: 'Ngày giờ (GMT+7)', key: 'at', width: 18 }, { header: 'Giải', key: 'league', width: 26 },
    { header: 'Chủ nhà', key: 'home', width: 24 }, { header: 'Khách', key: 'away', width: 24 }, { header: 'Kênh 1', key: 'c1', width: 18 }, { header: 'Kênh 2', key: 'c2', width: 18 }
  ]);
  upcoming.forEach(m => {
    const k = keep['Trận'].get(Number(m.fixture_id)) || [];
    tr.addRow({ id: Number(m.fixture_id), at: String(m.event_date || '').replace('T', ' ').slice(0, 16), league: m.league_meta?.vnName || m.league_meta?.name || '',
      home: m.home_team?.team_name, away: m.away_team?.team_name, c1: k[0] || '', c2: k[1] || '' });
  });
  tr.autoFilter = 'A1:G1'; lg.autoFilter = 'A1:D1';

  const list = wb.addWorksheet('Kênh');
  list.getCell('A1').value = 'Danh sách kênh (thêm kênh mới: gõ tiếp xuống dưới; cần thêm logo trong public/img/channels)';
  CHANNEL_OPTIONS.forEach((c, i) => { list.getCell(`A${i + 2}`).value = c; });
  list.getColumn(1).width = 30;
  const rule = { type: 'list', allowBlank: true, formulae: ['Kênh!$A$2:$A$60'], showErrorMessage: true, errorStyle: 'warning', errorTitle: 'Kênh chưa có trong danh sách', error: 'Vẫn dùng được; nên thêm kênh vào tab Kênh.' };
  for (const [ws, cols] of [[lg, 'CD'], [tr, 'FG']]) {
    const last = ws.rowCount + 200; // tính trước: getCell tạo thêm dòng làm rowCount tăng
    for (let r = 2; r <= last; r++) for (const c of cols) ws.getCell(`${c}${r}`).dataValidation = rule;
  }
  await wb.xlsx.writeFile(FILE);
  console.log(`Đã ghi ${leagues.length} giải, ${upcoming.length} trận sắp tới (${DAYS} ngày) vào ${FILE}`);
})().catch(e => { console.error(e.message); process.exit(1); });
