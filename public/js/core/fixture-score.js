// Ưu tiên cặp số luân lưu riêng, sau đó dùng chuỗi tỷ số đầy đủ từ nguồn.
window.fixturePenaltyScores = function (match) {
  const home = String(match.penalty_home ?? '').trim();
  const away = String(match.penalty_away ?? '').trim();
  if (/^\d+$/.test(home) && /^\d+$/.test(away)) return [home, away];

  const pair = typeof match.score?.penalty === 'string'
    ? match.score.penalty.match(/^\s*(\d+)\s*[-–]\s*(\d+)\s*$/)
    : null;
  return pair ? [pair[1], pair[2]] : [null, null];
};
