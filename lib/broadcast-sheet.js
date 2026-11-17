// Kênh phát sóng do biên tập viên chọn (tối đa 2 kênh/trận), đọc từ sheet 2 tab:
//   "Theo giải": mặc định cho cả giải (league_id, Kênh 1, Kênh 2)  -> chọn 1 lần cho hàng trăm trận
//   "Trận":      ngoại lệ cho từng trận (fixture_id, Kênh 1, Kênh 2) -> thắng mặc định theo giải
// Nguồn: Google Sheet nếu có BROADCAST_SHEET_ID (sửa là có hiệu lực sau ≤60 giây, không cần deploy),
// không thì file data/kenh-phat-song.xlsx.
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const FILE = path.join(__dirname, '..', 'data', 'kenh-phat-song.xlsx');
const CHANNEL_OPTIONS = ['FPT Play', 'TV360', 'K+ SPORT 1', 'K+ SPORT 2', 'ON Sports', 'ON Football', 'VTVcab', 'VTV3', 'VTV5', 'HTV Thể Thao', 'SCTV15'];
const MAX_CHANNELS = 2;
const TTL_MS = 60 * 1000;
const EMPTY = { byMatch: new Map(), byLeague: new Map() };
let cache = { at: 0, mtime: 0, data: EMPTY };

function pickChannels(row) {
  return [row['Kênh 1'], row['Kênh 2']].map(c => String(c ?? '').trim()).filter((c, i, a) => c && a.indexOf(c) === i).slice(0, MAX_CHANNELS);
}

function toMap(rows, key) {
  const map = new Map();
  for (const row of rows) {
    const id = Number(row[key]);
    const channels = pickChannels(row);
    if (id && channels.length) map.set(id, channels);
  }
  return map;
}

// workbook: { 'Trận': rows[], 'Theo giải': rows[] }
const parse = tabs => ({ byMatch: toMap(tabs['Trận'] || [], 'fixture_id'), byLeague: toMap(tabs['Theo giải'] || [], 'league_id') });

function readFile(file = FILE) {
  const wb = XLSX.readFile(file);
  const tabs = {};
  for (const name of ['Trận', 'Theo giải']) if (wb.Sheets[name]) tabs[name] = XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: '' });
  return parse(tabs);
}

async function readGoogle(id) {
  const tabs = {};
  for (const name of ['Trận', 'Theo giải']) {
    const res = await fetch(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Google Sheet ${name}: ${res.status}`);
    tabs[name] = XLSX.utils.sheet_to_json(XLSX.read(await res.text(), { type: 'string' }).Sheets.Sheet1, { defval: '' });
  }
  return parse(tabs);
}

// Lấy dữ liệu (cache 60 giây). Lỗi mạng/file: giữ bản tốt gần nhất, chưa có thì rỗng (trận không hiện kênh).
async function getBroadcastData() {
  const id = process.env.BROADCAST_SHEET_ID;
  try {
    if (id) {
      if (Date.now() - cache.at < TTL_MS) return cache.data;
      cache = { ...cache, at: Date.now(), data: await readGoogle(id) };
    } else {
      const mtime = fs.statSync(FILE).mtimeMs;
      if (cache.mtime !== mtime) cache = { at: Date.now(), mtime, data: readFile() };
    }
  } catch (e) {
    console.error('Không đọc được sheet kênh phát sóng:', e.message);
  }
  return cache.data;
}

// Gắn kênh vào trận: channels (tối đa 2) và broadcast (kênh đầu, giữ tương thích code cũ).
function withBroadcast(match, data, leagueId = match.league_meta?.id) {
  leagueId = Number(leagueId);
  const channels = data.byMatch.get(Number(match.fixture_id)) || data.byLeague.get(leagueId) || [];
  return { ...match, channels, broadcast: channels[0] || null };
}

module.exports = { CHANNEL_OPTIONS, MAX_CHANNELS, FILE, readFile, getBroadcastData, withBroadcast };
