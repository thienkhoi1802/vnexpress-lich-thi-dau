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

window.markFixtureScoreLead = function (homeScore, awayScore, homeSide, awaySide, goals, penalties) {
  const margin = ([home, away]) =>
    /^\d+$/.test(String(home ?? '')) && /^\d+$/.test(String(away ?? '')) ? Number(home) - Number(away) : 0;
  const lead = margin(goals) || margin(penalties);
  if (!lead) return;

  const homeLeads = lead > 0;
  const [leader, trailer] = homeLeads ? [homeScore, awayScore] : [awayScore, homeScore];
  leader.classList.add('is-lead');
  trailer.classList.add('is-trail');
  (homeLeads ? homeSide : awaySide).classList.add('is-win');
  (homeLeads ? awaySide : homeSide).classList.add('is-lose');

  const marker = document.createElement('vds-icon');
  marker.className = 'fixture-score-lead-marker';
  marker.setAttribute('name', 'Caret__Left__Filled__12');
  marker.setAttribute('aria-hidden', 'true');
  leader.append(marker);
};
