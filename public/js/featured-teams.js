// Đội được người đọc Việt Nam quan tâm (id API-Football). Dùng để chọn "Trận nổi bật" trong Lịch thi đấu / Kết quả.
(function () {
  const VIETNAM = [1542, 10964]; // Đội tuyển Việt Nam, U23 Việt Nam
  const EXCLUDED_IDS = new Set([2939, 9568]); // Al-Nassr, Inter Miami
  const IDS = new Set([
    ...VIETNAM,
    // V.League
    3670, 16400, 3681, 3674, 3671, 3672, 3673, 3678, 3680, 3669, 11134, 9160, 3668, 3677,
    // Đội tuyển ASEAN
    1564, 1571, 1538, 1546, 1555, 1543, 1558, 1556, 5537, 5538,
    // Đội tuyển châu Á
    12, 17, 20, 22, 23, 1566, 1568, 1569, 1567, 1548, 1563, 1552, 1547, 1562, 1554, 1537, 1551, 1565, 1536, 1560, 4460, 5535,
    // Đội tuyển châu Âu
    10, 2, 9, 25, 27, 24,
    // Ngoại hạng Anh
    33, 42, 40, 50, 49, 47,
    // CLB châu Âu khác
    541, 529, 157, 85, 530, 505, 496, 489,
    // Ả Rập Xê Út
    2938, 2929
  ]);
  // Trận nổi bật: có Việt Nam/U23, hoặc cả hai đội cùng thuộc danh sách.
  // loose = true (đang lọc theo một giải): chỉ cần một đội thuộc danh sách.
  function isFeaturedMatch(match, canonicalId, loose) {
    const norm = canonicalId || (id => Number(id));
    const home = norm(match?.home_team?.team_id);
    const away = norm(match?.away_team?.team_id);
    if (EXCLUDED_IDS.has(home) || EXCLUDED_IDS.has(away)) return false;
    if (VIETNAM.includes(home) || VIETNAM.includes(away)) return true;
    return loose ? IDS.has(home) || IDS.has(away) : IDS.has(home) && IDS.has(away);
  }
  window.VneFeatured = { ids: IDS, vietnam: VIETNAM, isFeaturedMatch };
})();
