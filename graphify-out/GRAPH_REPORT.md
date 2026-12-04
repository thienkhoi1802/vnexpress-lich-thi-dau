# Graph Report - all-new-ltd-full  (2026-11-26)

## Corpus Check
- 66 files · ~878,231 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 83 file(s) not represented in the graph (top: .woff2 54, .css 22, (none) 2)

## Summary
- 1385 nodes · 3403 edges · 75 communities (60 shown, 15 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 110 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a2d7c01f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- match-detail.js
- app.js
- auth.js
- server.js
- home-rail.js
- design-system.js
- league-detail.js
- renderMatches
- lgTpl
- loadFixtures
- tpl
- tpl
- lgViewListBody
- updateActiveTeamsBanner
- team-detail.js
- Dynamic workflows with `run_workflow`
- renderFixturesMatchesByRound
- renderScheduleMatches
- buildEmbeddedWidgetData
- setTeamFixtureFilterMode
- resetLeagueDays
- renderLineupsTab
- sendScheduleFixtures
- Chỉ mục lịch sử bàn giao
- updateActiveTeamsBanner
- vds/vds-components.js
- specs-doc-sync.mjs
- Hướng dẫn dự án AGENTS
- Tài liệu chuẩn cấu trúc HTML
- Kiểm kê thành phần UI ngày 11/11/2026
- Bàn giao trạng thái hiện tại
- renderTeamModalGrid
- VnExpress Football README
- renderLeagueDayMatches
- switchLeagueTab
- loadLeagueDetailData
- loadRangeFixtures
- vds-core.mjs
- components/vds-components.js
- VdsTags
- package.json
- icons/manifest.json
- generate_stats.js
- dev-specs.js
- VnExpress Design System (VDS) 0.5.0
- Dựng thẻ VDS phía server
- add_chart.py
- usage
- server.js
- broadcast-sheet.js
- VdsTags
- channels/README.md
- vds-0.5.0/README.md
- TASKS.md
- Hiển thị đội đang lọc trong Lịch thi đấu
- article.js
- Danh sách vùng đặc tả bóng đá
- Vùng con cần đối chiếu khi chuẩn hóa
- loadMatchDetailData
- mdTpl
- loadMatchDetailData
- mdApplyState
- mdUpcomingMatchEl
- scrollScheduleDateIntoView
- quy-trinh-ai.md
- Toàn bộ vùng Specs và mẫu
- SPECS-KIEM-KE.md
- SPECS-KIEM-KE.md

## God Nodes (most connected - your core abstractions)
1. `loadFixtures()` - 38 edges
2. `mdTpl()` - 33 edges
3. `renderScheduleMatches()` - 31 edges
4. `mdSlot()` - 28 edges
5. `loadScheduleFixtures()` - 27 edges
6. `tpl()` - 26 edges
7. `h()` - 22 edges
8. `lgTpl()` - 22 edges
9. `openRegion()` - 21 edges
10. `renderTeamFilter()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `renderFootballPage()` --calls--> `readFile()`  [EXTRACTED]
  server.js → lib/broadcast-sheet.js
- `sendScheduleFixtures()` --calls--> `getBroadcastData()`  [EXTRACTED]
  server.js → lib/broadcast-sheet.js
- `Bàn giao trạng thái hiện tại` --references--> `Chỉ mục lịch sử bàn giao`  [EXTRACTED]
  HANDOFF.md → docs/handoff-archive.md
- `Hướng dẫn dự án AGENTS` --references--> `Tài liệu chuẩn cấu trúc HTML`  [EXTRACTED]
  AGENTS.md → docs/chuan-cau-truc-html.md
- `Bàn giao trạng thái hiện tại` --references--> `Tài liệu chuẩn cấu trúc HTML`  [EXTRACTED]
  HANDOFF.md → docs/chuan-cau-truc-html.md

## Import Cycles
- None detected.

## Communities (75 total, 15 thin omitted)

### Community 0 - "match-detail.js"
Cohesion: 0.07
Nodes (33): collapse(), initHeaderClock(), initMatchDetailApp(), initStandingsCollapse(), loadMatchNews(), MD_COMMENTS, MD_DEMO_OPTS, MD_LIVEDONE_LABELS (+25 more)

### Community 1 - "app.js"
Cohesion: 0.05
Nodes (68): calCounts(), calendarMobile, calKey(), calLeagueListNodes(), calLeagueLogo(), calNorm(), calRoundAnchor(), calRoundBody() (+60 more)

### Community 2 - "auth.js"
Cohesion: 0.07
Nodes (24): announce(), closeDialog(), closeMenu(), completeLogin(), connectProvider(), ensureDialog(), focusFirst(), h() (+16 more)

### Community 3 - "server.js"
Cohesion: 0.08
Nodes (31): app, buildFullTeamSquad(), bundesligaNews, cache, cors, crawlAllLeaguesRealtime(), decodeNewsEntities(), express (+23 more)

### Community 4 - "home-rail.js"
Cohesion: 0.08
Nodes (60): afterPick(), animateFavoriteTeamStar(), baseKey(), closeFavManager(), commitManagerOrder(), computeStats(), dayLabel(), detachFavoriteManager() (+52 more)

### Community 5 - "design-system.js"
Cohesion: 0.09
Nodes (43): buildRequest(), buildSlots(), buildTokenIndex(), compDiffCount(), compMeasured(), COMPONENTS, ds, DS_PAGES (+35 more)

### Community 6 - "league-detail.js"
Cohesion: 0.07
Nodes (39): getLeagueBannerTheme(), goToMatchDetail(), initHeaderClock(), initLeagueDetailApp(), LEAGUE_BANNER_THEME_BY_SLUG, leagueDaysExpanded, leaguePickerHooks, LG_STANDINGS_ZONES (+31 more)

### Community 7 - "renderMatches"
Cohesion: 0.25
Nodes (11): channelBadgeEl(), channelInfo(), formatMatchItemTime(), formatTemplateDateOnly(), getMatchBroadcast(), isLiveMatch(), matchTs(), mergeByLeaguePriority() (+3 more)

### Community 8 - "lgTpl"
Cohesion: 0.15
Nodes (29): changeNewsPage(), getArticleUrl(), goToTeamDetail(), initLeaguePickerShell(), lgEmptyRow(), lgEmptyState(), lgGroupEl(), lgMsg() (+21 more)

### Community 9 - "loadFixtures"
Cohesion: 0.10
Nodes (46): applyMatchStatus(), applyRangePreset(), checkLiveMatches(), clearFilters(), clearMatchStatus(), clearStripFilters(), clearTeamFilter(), closeCalendarForSelection() (+38 more)

### Community 10 - "tpl"
Cohesion: 0.12
Nodes (30): favoriteFilterOption(), getArticleUrl(), goToMatchDetail(), leagueFilterRow(), leagueSearchRank(), loadNews(), matchDetailHref(), matchRowEl() (+22 more)

### Community 11 - "tpl"
Cohesion: 0.08
Nodes (60): activeTeamFilterIds(), applyTeamIds(), clearAllFavorites(), clearTeamFilterUndo(), closeModal(), closeModalOnBackdrop(), closeTeamFilter(), closeTeamFilterOnBackdrop() (+52 more)

### Community 12 - "lgViewListBody"
Cohesion: 0.14
Nodes (28): clearViewTeams(), leagueDayData(), leagueOffsetDay(), lgDraftTeams(), lgFavTeamIds(), lgMondayOf(), lgNode(), lgRefreshTeamList() (+20 more)

### Community 13 - "updateActiveTeamsBanner"
Cohesion: 0.16
Nodes (18): applyFixturesView(), applyViewTeams(), closeFixturesView(), lgApplyTeams(), lgFavoritesActive(), lgFavoriteTeamNames(), lgFrag(), lgSyncViewToggle() (+10 more)

### Community 14 - "team-detail.js"
Cohesion: 0.09
Nodes (27): closeTeamFilterModal(), closeTeamModalOnOverlay(), goToMatchDetail(), goToTeamDetail(), initHeaderClock(), initLeagueDetailApp(), modalTempSelectedTeams, parseUrlRoute() (+19 more)

### Community 15 - "Dynamic workflows with `run_workflow`"
Cohesion: 0.20
Nodes (9): Agents that keep their context, Behavior to know, Calling tools from the script, Dynamic workflows with `run_workflow`, Example, Primitives, Reading earlier conversation steps, Script rules (+1 more)

### Community 16 - "renderFixturesMatchesByRound"
Cohesion: 0.16
Nodes (22): clearAllSelectedTeams(), confirmTeamFilterSelection(), formatRoundName(), getFixturesRounds(), getLeagueFutureMatches(), getLeagueResultRounds(), matchMatchesSelectedTeams(), removeSelectedTeam() (+14 more)

### Community 17 - "renderScheduleMatches"
Cohesion: 0.08
Nodes (59): activeSpan(), addDaysIso(), applyPastCollapse(), calDaySet(), calGridBody(), calWeekListBody(), captureSchedulePosition(), computeRange() (+51 more)

### Community 18 - "buildEmbeddedWidgetData"
Cohesion: 0.42
Nodes (9): escapeHtml(), footballTemplate(), getTodayYmd(), renderFootballMatches(), renderFootballPage(), renderHomeFootballMatches(), resolveTeam(), scheduleKind() (+1 more)

### Community 19 - "setTeamFixtureFilterMode"
Cohesion: 0.18
Nodes (18): formatFullVietnameseDate(), renderTeamDateMenu(), renderTeamMatchesByDate(), revealTeamFixtureDate(), selectFixturesDate(), setTeamFixtureFilterMode(), setTeamFixtureWeekGrid(), stepTeamFixtureMonth() (+10 more)

### Community 20 - "resetLeagueDays"
Cohesion: 0.17
Nodes (22): clearAllSelectedTeams(), closeTeamFilterModal(), closeTeamModalOnOverlay(), confirmTeamFilterSelection(), formatRoundName(), getFixturesRounds(), getLeagueFutureMatches(), getLeagueResultRounds() (+14 more)

### Community 21 - "renderLineupsTab"
Cohesion: 0.29
Nodes (8): mdPitchRowEl(), mdRosterEl(), mdRosterMore(), mdSetRosterButton(), mdSetRosterExpanded(), renderLineupsTab(), switchMobileRoster(), toggleMatchRoster()

### Community 22 - "sendScheduleFixtures"
Cohesion: 0.20
Nodes (12): withBroadcast(), buildEmbeddedWidgetData(), formatRoundName(), formatVietnameseDate(), getArticleDetail(), getArticleUrl(), getLeagueFixtures(), gzipFixtures (+4 more)

### Community 23 - "Chỉ mục lịch sử bàn giao"
Cohesion: 0.12
Nodes (16): Chỉ mục lịch sử bàn giao, 0. Cách đọc & cách làm việc (dành cho AI), Trạng thái hiện tại (cập nhật khi chốt nhóm thay đổi hoặc bàn giao), 1. Dự án là gì, 2. Cấu trúc thư mục, 3. Quy ước CSS (QUAN TRỌNG), 4. Logic nghiệp vụ đã chốt với người dùng (đừng đổi tuỳ tiện), 5. Cách kiểm tra giao diện (+8 more)

### Community 24 - "updateActiveTeamsBanner"
Cohesion: 0.43
Nodes (8): deselectAllModalTeams(), getLeagueAllTeams(), onTeamModalSearch(), openTeamFilterModal(), renderTeamModalGrid(), selectAllModalTeams(), toggleModalTeam(), updateModalSelectedCount()

### Community 25 - "vds/vds-components.js"
Cohesion: 0.35
Nodes (13): chipRadios(), commitCode(), focusCell(), init(), normalizeTabs(), onCodeInput(), onCodeKey(), onRadioKey() (+5 more)

### Community 26 - "specs-doc-sync.mjs"
Cohesion: 0.16
Nodes (14): assignedIds, doc, end, esc(), LEGACY_ANCHORS, renderRegion(), SAMPLE, sampleUrl() (+6 more)

### Community 27 - "Hướng dẫn dự án AGENTS"
Cohesion: 0.15
Nodes (14): Bộ chọn giải trên desktop và mobile, Chuẩn cấu trúc HTML và JS, Graphify trong dự án, Hướng dẫn dự án AGENTS, Quy trình bàn giao giữa AI, Ràng buộc triển khai UI, Thẻ component VDS, Tra cứu mã nguồn theo phạm vi (+6 more)

### Community 28 - "Tài liệu chuẩn cấu trúc HTML"
Cohesion: 0.29
Nodes (8): Chuẩn cấu trúc HTML đích, Khảo sát cấu trúc cũ ngày 08/11/2026, Kế hoạch chuyển đổi đề xuất, Quy tắc bắt buộc cho HTML và JS, Tham chiếu Travel Awards, Thí điểm chuẩn hóa trang chủ, Tài liệu chuẩn cấu trúc HTML, Đặt tên class theo vai trò

### Community 29 - "Kiểm kê thành phần UI ngày 11/11/2026"
Cohesion: 0.17
Nodes (12): Markup hàng trận và nhóm giải, Cột trạng thái trận, Hàng trận dùng chung, Kiểm kê thành phần UI ngày 11/11/2026, Logo đội, Nút chọn ngày, Nút chọn vòng, Sai khác giữa trang chủ trang giải và trang đội (+4 more)

### Community 30 - "Bàn giao trạng thái hiện tại"
Cohesion: 0.22
Nodes (10): Backend Express và API bóng đá, Bàn giao trạng thái hiện tại, Bản đồ mã nguồn lịch bóng đá, Bố cục bộ lọc desktop v2, JavaScript dùng chung và thứ tự CSS, Ngày Hôm qua trong Lịch thi đấu, Switch quản lý yêu thích, Trạng thái production (+2 more)

### Community 31 - "renderTeamModalGrid"
Cohesion: 0.43
Nodes (8): deselectAllModalTeams(), getLeagueAllTeams(), onTeamModalSearch(), openTeamFilterModal(), renderTeamModalGrid(), selectAllModalTeams(), toggleModalTeam(), updateModalSelectedCount()

### Community 32 - "VnExpress Football README"
Cohesion: 0.36
Nodes (8): API fixtures theo khoảng ngày, API fixtures theo ngày có trận, Chạy ứng dụng Express cục bộ, Header và tìm kiếm đội giải, Timeline kết quả cuộn liên tục, Trang chi tiết giải đấu, Trang chủ Lịch thi đấu và Kết quả, VnExpress Football README

### Community 33 - "renderLeagueDayMatches"
Cohesion: 0.15
Nodes (22): closeFixturesFilter(), formatFullVietnameseDate(), leagueAnchorDay(), leagueDayToggleNode(), leagueFocusDay(), leagueToday(), renderFixturesDateMenu(), renderFixturesMatchesByDate() (+14 more)

### Community 34 - "switchLeagueTab"
Cohesion: 0.31
Nodes (9): activeTeamMatchTarget(), applyTeamFixtureFilter(), closeTeamFixtureFilter(), resetTabToDefault(), resetTeamFixtureFilter(), switchLeagueTab(), teamFilterElement(), toggleTeamFixtureFilter() (+1 more)

### Community 35 - "loadLeagueDetailData"
Cohesion: 0.17
Nodes (25): getArticleUrl(), loadLeagueDetailData(), positionOverviewSchedule(), renderFixturesNews(), renderNewsCardHtml(), renderNewsSection(), renderPastResults(), renderPredictionWidget() (+17 more)

### Community 36 - "loadRangeFixtures"
Cohesion: 0.16
Nodes (20): applyFavFilter(), fetchFixtures(), fetchLeagueWindow(), fetchScheduleMatches(), fetchScheduleRange(), fetchTeamFilterFixtures(), filterScheduleMatches(), labelNextMatchDay() (+12 more)

### Community 40 - "vds-core.mjs"
Cohesion: 0.09
Nodes (31): block, claude, target, applyAttrs(), ASSET_NAME, ASSET_TAG, ATTR, ATTRS (+23 more)

### Community 41 - "components/vds-components.js"
Cohesion: 0.13
Nodes (31): applyAttrs(), assetSvg(), buildLists(), chipRadios(), commitCode(), expandComponents(), expandOnce(), findAsset() (+23 more)

### Community 42 - "VdsTags"
Cohesion: 0.12
Nodes (3): {closure#1}(), {closure#3}(), VdsTags

### Community 43 - "package.json"
Cohesion: 0.11
Nodes (21): author, dependencies, cors@^2.8.6, exceljs@^4.4.0, express@^5.3.0, jpeg-js@^0.4.4, xlsx@^0.18.5, description (+13 more)

### Community 44 - "icons/manifest.json"
Cohesion: 0.14
Nodes (13): counts, files, names, figmaGroups, grouping, groups, icons, keywords (+5 more)

### Community 46 - "dev-specs.js"
Cohesion: 0.12
Nodes (50): ancestors(), apiReferenceLink(), buildPins(), closeCompanion(), closePanel(), companionLink(), deviceSwitch(), dockPanel() (+42 more)

### Community 47 - "VnExpress Design System (VDS) 0.5.0"
Cohesion: 0.29
Nodes (6): Component: viết bằng thẻ VDS, Cách làm việc, Quy tắc bắt buộc, Tra cứu (bản Markdown), Trước khi giao, VnExpress Design System (VDS) 0.5.0

### Community 48 - "Dựng thẻ VDS phía server"
Cohesion: 0.29
Nodes (6): Dữ liệu, Dựng một thẻ, Dựng thẻ VDS phía server, expand(html), Icon, logo, Mẫu

### Community 50 - "usage"
Cohesion: 0.33
Nodes (5): logos, usage, dark, light, themeable

### Community 51 - "server.js"
Cohesion: 0.33
Nodes (5): functions, server.js, $schema, includeFiles, maxDuration

### Community 52 - "broadcast-sheet.js"
Cohesion: 0.15
Nodes (14): cache, CHANNEL_OPTIONS, EMPTY, FILE, fs, getBroadcastData(), parse(), path (+6 more)

### Community 60 - "Hiển thị đội đang lọc trong Lịch thi đấu"
Cohesion: 0.50
Nodes (3): Căn cứ, Hiển thị đội đang lọc trong Lịch thi đấu, Kiểm với người dùng

### Community 61 - "article.js"
Cohesion: 0.16
Nodes (13): getArticleUrl(), initArticlePage(), parseArticleUrl(), postComment(), renderArticle(), renderComments(), renderEmbeddedMatchWidget(), renderRelatedNews() (+5 more)

### Community 62 - "Danh sách vùng đặc tả bóng đá"
Cohesion: 0.15
Nodes (13): Danh sách vùng đặc tả bóng đá, Kiểm lượt 2, Kết quả chuẩn hóa 18/11/2026, Lượt 3 – 18/11/2026: trang Trận và trang Lịch chi tiết hơn, Lượt chi tiết hóa 18/11/2026 (lượt 2), Phần kiểm riêng khi triển khai, Phần tử chung và riêng, Quy tắc và QC ở đầu Specs (+5 more)

### Community 63 - "Vùng con cần đối chiếu khi chuẩn hóa"
Cohesion: 0.29
Nodes (7): Chi tiết giải, Chi tiết trận, Chi tiết đội, Dùng chung, Kết quả cần xử lý khi rà Specs, Lịch/Kết quả/Live, Vùng con cần đối chiếu khi chuẩn hóa

### Community 64 - "loadMatchDetailData"
Cohesion: 0.25
Nodes (8): applyMatchState(), fetchRealFixture(), initStatsReveal(), loadMatchDetailData(), mdStatRowEl(), renderLeagueHeader(), renderStatsTab(), updateTabLinks()

### Community 65 - "mdTpl"
Cohesion: 0.17
Nodes (23): mdEmptyEl(), mdEnrichGoals(), mdIsLaLiga(), mdLimitRelatedMatches(), mdLiveBlocks(), mdLiveSort(), mdPositionStandingsPoints(), mdRelItemEl() (+15 more)

### Community 66 - "loadMatchDetailData"
Cohesion: 0.20
Nodes (11): mdApplyRelVisibility(), mdDemoBuild(), mdDemoHeaderText(), mdDemoInit(), mdDemoSet(), mdDemoSync(), mdHasLineups(), mdHasRecentForm() (+3 more)

### Community 67 - "mdApplyState"
Cohesion: 0.22
Nodes (13): mdApplyFinished(), mdApplyState(), mdChannelItemEl(), mdChannelPills(), mdCountdown(), mdHeaderText(), mdScoreFill(), mdScorePlainFrag() (+5 more)

### Community 68 - "mdUpcomingMatchEl"
Cohesion: 0.18
Nodes (18): bindTeamNameElement(), goToTeamDetail(), mdCalendarIcs(), mdFormBadgeEl(), mdFormResult(), mdKickoffDate(), mdKickoffText(), mdMatchStandingsTables() (+10 more)

### Community 69 - "scrollScheduleDateIntoView"
Cohesion: 0.67
Nodes (4): dateStripScroller(), scrollScheduleDateIntoView(), slideDates(), updateDateNavigation()

### Community 72 - "Toàn bộ vùng Specs và mẫu"
Cohesion: 0.40
Nodes (5): Chi tiết giải, Chi tiết trận, Chi tiết đội, Lịch thi đấu · Kết quả · Live, Toàn bộ vùng Specs và mẫu

### Community 74 - "SPECS-KIEM-KE.md"
Cohesion: 0.22
Nodes (7): Chọn skill theo phần việc, Khi nào dùng taskflow, Viết và rà soát Specs bóng đá, Đối chiếu rồi viết, Cách đọc và cập nhật Specs, Cập nhật nội dung, Mở Specs

## Knowledge Gaps
- **49 isolated node(s):** `Bộ chọn giải trên desktop và mobile`, `Chuẩn cấu trúc HTML và JS`, `Graphify trong dự án`, `Quy trình bàn giao giữa AI`, `Ràng buộc triển khai UI` (+44 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 334 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Bàn giao trạng thái hiện tại` connect `Bàn giao trạng thái hiện tại` to `SPECS-KIEM-KE.md`, `Hướng dẫn dự án AGENTS`, `Tài liệu chuẩn cấu trúc HTML`, `Chỉ mục lịch sử bàn giao`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `Bộ chọn giải trên desktop và mobile`, `Chuẩn cấu trúc HTML và JS`, `Graphify trong dự án` to the rest of the system?**
  _49 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `match-detail.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07317073170731707 - nodes in this community are weakly interconnected._
- **Why does `Hướng dẫn dự án AGENTS` connect `Hướng dẫn dự án AGENTS` to `Tài liệu chuẩn cấu trúc HTML`, `Bàn giao trạng thái hiện tại`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.047207207207207204 - nodes in this community are weakly interconnected._
- **Why does `Tài liệu chuẩn cấu trúc HTML` connect `Tài liệu chuẩn cấu trúc HTML` to `Hướng dẫn dự án AGENTS`, `Kiểm kê thành phần UI ngày 11/11/2026`, `Bàn giao trạng thái hiện tại`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `auth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07191961924907457 - nodes in this community are weakly interconnected._