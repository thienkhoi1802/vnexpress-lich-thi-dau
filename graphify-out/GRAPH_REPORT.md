# Graph Report - all-new-ltd-full  (2026-11-19)

## Corpus Check
- 63 files · ~939,046 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 82 file(s) not represented in the graph (top: .woff2 54, .css 21, (none) 2)

## Summary
- 1379 nodes · 3361 edges · 71 communities (59 shown, 12 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 110 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `59490568`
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
- loadScheduleFixtures
- lgTpl
- renderSidebarFilters
- tpl
- tpl
- lgViewListBody
- updateActiveTeamsBanner
- team-detail.js
- Dynamic workflows with `run_workflow`
- renderFixturesMatchesByRound
- loadScheduleFixtures
- buildEmbeddedWidgetData
- renderTeamDateMenu
- resetLeagueDays
- renderLineupsTab
- sendScheduleFixtures
- Chỉ mục lịch sử bàn giao
- updateActiveTeamsBanner
- vds/vds-components.js
- toggleViewFavTeam
- Hướng dẫn dự án AGENTS
- Tài liệu chuẩn cấu trúc HTML
- Kiểm kê thành phần UI ngày 11/11/2026
- Bàn giao trạng thái hiện tại
- renderTeamModalGrid
- VnExpress Football README
- renderLeagueDayMatches
- renderPastResults
- loadLeagueDetailData
- Prompt tiếp nhận dự án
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
- Danh sách vùng đặc tả bóng đá
- toast.js
- mdRenderNewsSummary
- mdTpl
- loadMatchDetailData
- mdApplyState
- mdUpcomingMatchEl
- renderScheduleMatches
- tmMsg
- article.js
- specs-doc-sync.mjs

## God Nodes (most connected - your core abstractions)
1. `loadFixtures()` - 38 edges
2. `mdTpl()` - 33 edges
3. `mdSlot()` - 28 edges
4. `loadScheduleFixtures()` - 26 edges
5. `renderScheduleMatches()` - 26 edges
6. `tpl()` - 25 edges
7. `h()` - 22 edges
8. `openRegion()` - 22 edges
9. `lgTpl()` - 22 edges
10. `renderTeamFilter()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `5. Mẫu CH-10 và chỉ dẫn khi thêm trang` --references--> `regionTopics()`  [INFERRED]
  docs/SPECS-HUONG-DAN.md → public/js/dev-specs.js
- `2. Xem từng vùng ngay trên trang` --references--> `regionTopics()`  [INFERRED]
  docs/SPECS-HUONG-DAN.md → public/js/dev-specs.js
- `2. Xem từng vùng ngay trên trang` --references--> `sourcePath()`  [INFERRED]
  docs/SPECS-HUONG-DAN.md → public/js/dev-specs-data.js
- `renderFootballPage()` --calls--> `readFile()`  [EXTRACTED]
  server.js → lib/broadcast-sheet.js
- `sendScheduleFixtures()` --calls--> `getBroadcastData()`  [EXTRACTED]
  server.js → lib/broadcast-sheet.js

## Import Cycles
- None detected.

## Communities (71 total, 12 thin omitted)

### Community 0 - "match-detail.js"
Cohesion: 0.07
Nodes (33): collapse(), initHeaderClock(), initMatchDetailApp(), initStandingsCollapse(), loadMatchNews(), MD_COMMENTS, MD_DEMO_OPTS, MD_LIVEDONE_LABELS (+25 more)

### Community 1 - "app.js"
Cohesion: 0.05
Nodes (65): calendarMobile, calLeagueListNodes(), calLeagueLogo(), calNorm(), calRoundAnchor(), calRoundBody(), channelBadgeEl(), channelInfo() (+57 more)

### Community 2 - "auth.js"
Cohesion: 0.07
Nodes (26): announce(), closeDialog(), closeMenu(), completeLogin(), connectProvider(), ensureDialog(), focusCode(), focusFirst() (+18 more)

### Community 3 - "server.js"
Cohesion: 0.08
Nodes (31): app, buildFullTeamSquad(), bundesligaNews, cache, cors, crawlAllLeaguesRealtime(), decodeNewsEntities(), express (+23 more)

### Community 4 - "home-rail.js"
Cohesion: 0.08
Nodes (59): leagueSearchRank(), normalizeSearch(), searchNameRank(), TEAM_SEARCH_NAMES, teamSearchRank(), afterPick(), baseKey(), closeFavManager() (+51 more)

### Community 5 - "design-system.js"
Cohesion: 0.09
Nodes (43): buildRequest(), buildSlots(), buildTokenIndex(), compDiffCount(), compMeasured(), COMPONENTS, ds, DS_PAGES (+35 more)

### Community 6 - "league-detail.js"
Cohesion: 0.07
Nodes (32): getLeagueBannerTheme(), initHeaderClock(), initLeagueDetailApp(), initLeaguePickerShell(), LEAGUE_BANNER_THEME_BY_SLUG, leagueDaysExpanded, leaguePickerHooks, LG_STANDINGS_ZONES (+24 more)

### Community 7 - "loadScheduleFixtures"
Cohesion: 0.12
Nodes (34): addDaysIso(), calCounts(), calDaySet(), calGridBody(), calKey(), calWeekListBody(), closeCalendar(), computeRange() (+26 more)

### Community 8 - "lgTpl"
Cohesion: 0.13
Nodes (33): changeNewsPage(), getArticleUrl(), goToMatchDetail(), goToTeamDetail(), lgEmptyRow(), lgEmptyState(), lgGroupEl(), lgMatchRowEl() (+25 more)

### Community 9 - "renderSidebarFilters"
Cohesion: 0.08
Nodes (52): applyFavFilter(), applyMatchStatus(), calRoundKey(), checkLiveMatches(), clearFilters(), clearMatchStatus(), clearStripFilters(), clearTeamFilter() (+44 more)

### Community 10 - "tpl"
Cohesion: 0.23
Nodes (18): favoriteFilterOption(), getArticleUrl(), leagueFilterRow(), loadNews(), otherLeagueList(), renderLeagueMoreList(), renderMobileLeagueChips(), renderNewsPagination() (+10 more)

### Community 11 - "tpl"
Cohesion: 0.07
Nodes (61): activeTeamFilterIds(), applyTeamIds(), clearAllFavorites(), clearTeamFilterUndo(), closeModal(), closeModalOnBackdrop(), closeTeamFilter(), closeTeamFilterOnBackdrop() (+53 more)

### Community 12 - "lgViewListBody"
Cohesion: 0.14
Nodes (28): clearViewTeams(), leagueDayData(), leagueOffsetDay(), lgDraftTeams(), lgFavTeamIds(), lgMondayOf(), lgNode(), lgRefreshTeamList() (+20 more)

### Community 13 - "updateActiveTeamsBanner"
Cohesion: 0.16
Nodes (18): applyFixturesView(), applyViewTeams(), closeFixturesView(), lgApplyTeams(), lgFavoritesActive(), lgFavoriteTeamNames(), lgFrag(), lgSyncViewToggle() (+10 more)

### Community 14 - "team-detail.js"
Cohesion: 0.10
Nodes (24): getLeagueFutureMatches(), goToMatchDetail(), goToTeamDetail(), initHeaderClock(), initLeagueDetailApp(), modalTempSelectedTeams, parseUrlRoute(), readTeamPageFavorites() (+16 more)

### Community 15 - "Dynamic workflows with `run_workflow`"
Cohesion: 0.20
Nodes (9): Agents that keep their context, Behavior to know, Calling tools from the script, Dynamic workflows with `run_workflow`, Example, Primitives, Reading earlier conversation steps, Script rules (+1 more)

### Community 16 - "renderFixturesMatchesByRound"
Cohesion: 0.17
Nodes (21): clearAllSelectedTeams(), closeTeamFilterModal(), closeTeamModalOnOverlay(), confirmTeamFilterSelection(), formatRoundName(), getFixturesRounds(), getLeagueResultRounds(), matchMatchesSelectedTeams() (+13 more)

### Community 17 - "loadScheduleFixtures"
Cohesion: 0.18
Nodes (19): chooseCalLeague(), ensureCalRounds(), fetchScheduleMatches(), filterScheduleMatches(), loadCalDays(), loadScheduleFixtures(), resultWindowMatches(), roundKeysByDate() (+11 more)

### Community 18 - "buildEmbeddedWidgetData"
Cohesion: 0.42
Nodes (9): escapeHtml(), footballTemplate(), getTodayYmd(), renderFootballMatches(), renderFootballPage(), renderHomeFootballMatches(), resolveTeam(), scheduleKind() (+1 more)

### Community 19 - "renderTeamDateMenu"
Cohesion: 0.21
Nodes (15): formatFullVietnameseDate(), renderTeamDateMenu(), renderTeamMatchesByDate(), revealTeamFixtureDate(), selectFixturesDate(), setTeamFixtureFilterMode(), setTeamFixtureWeekGrid(), stepTeamFixtureMonth() (+7 more)

### Community 20 - "resetLeagueDays"
Cohesion: 0.22
Nodes (18): clearAllSelectedTeams(), closeTeamFilterModal(), closeTeamModalOnOverlay(), confirmTeamFilterSelection(), formatRoundName(), getFixturesRounds(), getLeagueFutureMatches(), getLeagueResultRounds() (+10 more)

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

### Community 26 - "toggleViewFavTeam"
Cohesion: 0.33
Nodes (7): lgReadFavoriteIds(), lgRefreshFavoritesFilter(), lgSaveFavTeamIds(), lgShowFavToast(), syncLeaguePageFavorite(), toggleLeaguePageFavorite(), toggleViewFavTeam()

### Community 27 - "Hướng dẫn dự án AGENTS"
Cohesion: 0.22
Nodes (10): Bộ chọn giải trên desktop và mobile, Chuẩn cấu trúc HTML và JS, Graphify trong dự án, Hướng dẫn dự án AGENTS, Quy trình bàn giao giữa AI, Ràng buộc triển khai UI, Thẻ component VDS, Tra cứu mã nguồn theo phạm vi (+2 more)

### Community 28 - "Tài liệu chuẩn cấu trúc HTML"
Cohesion: 0.22
Nodes (10): Chuẩn cấu trúc HTML đích, Khảo sát cấu trúc cũ ngày 08/11/2026, Kế hoạch chuyển đổi đề xuất, Markup hàng trận và nhóm giải, Quy tắc bắt buộc cho HTML và JS, Tham chiếu Travel Awards, Thí điểm chuẩn hóa trang chủ, Tài liệu chuẩn cấu trúc HTML (+2 more)

### Community 29 - "Kiểm kê thành phần UI ngày 11/11/2026"
Cohesion: 0.20
Nodes (10): Cột trạng thái trận, Kiểm kê thành phần UI ngày 11/11/2026, Logo đội, Nút chọn ngày, Nút chọn vòng, Sai khác giữa trang chủ trang giải và trang đội, Tiêu đề chính khối lịch, Tiêu đề nhóm ngày (+2 more)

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
Cohesion: 0.14
Nodes (22): closeFixturesFilter(), formatFullVietnameseDate(), leagueAnchorDay(), leagueDayToggleNode(), leagueFocusDay(), leagueToday(), renderFixturesDateMenu(), renderFixturesMatchesByDate() (+14 more)

### Community 34 - "renderPastResults"
Cohesion: 0.31
Nodes (9): activeTeamMatchTarget(), applyTeamFixtureFilter(), closeTeamFixtureFilter(), resetTabToDefault(), resetTeamFixtureFilter(), switchLeagueTab(), teamFilterElement(), toggleTeamFixtureFilter() (+1 more)

### Community 35 - "loadLeagueDetailData"
Cohesion: 0.15
Nodes (26): changeNewsPage(), getArticleUrl(), loadLeagueDetailData(), positionOverviewSchedule(), renderFullStandingsPage(), renderNewsCardHtml(), renderNewsSection(), renderPredictionWidget() (+18 more)

### Community 36 - "Prompt tiếp nhận dự án"
Cohesion: 0.50
Nodes (4): Chốt mốc bàn giao, Prompt tiếp nhận dự án, Quy tắc sửa UI và xác minh, Tiếp nhận trong ba bước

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
Nodes (47): ancestors(), buildPins(), closePanel(), componentAnatomy(), copyBtn(), deviceSwitch(), dock(), fillTag() (+39 more)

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

### Community 62 - "Danh sách vùng đặc tả bóng đá"
Cohesion: 0.04
Nodes (37): 1. Tài liệu đầy đủ, 2. Xem từng vùng ngay trên trang, 3. Cách viết nội dung, 4. Việc cần nhớ, 5. Mẫu CH-10 và chỉ dẫn khi thêm trang, 6. Quy trình phối hợp các skill khi chỉnh Specs, Cách đọc và sửa tài liệu đặc tả, Design handoff còn dùng được ở đâu? (+29 more)

### Community 64 - "mdRenderNewsSummary"
Cohesion: 0.27
Nodes (11): bindTeamNameElement(), initStatsReveal(), mdFormBadgeEl(), mdFormResult(), mdMatchStandingsTables(), mdRenderMatchStandingsTable(), mdRenderNewsSummary(), mdRowsGroupEl() (+3 more)

### Community 65 - "mdTpl"
Cohesion: 0.17
Nodes (23): mdEmptyEl(), mdEnrichGoals(), mdIsLaLiga(), mdLimitRelatedMatches(), mdLiveBlocks(), mdLiveSort(), mdPositionStandingsPoints(), mdRelItemEl() (+15 more)

### Community 66 - "loadMatchDetailData"
Cohesion: 0.14
Nodes (16): applyMatchState(), fetchRealFixture(), loadMatchDetailData(), mdApplyRelVisibility(), mdDemoBuild(), mdDemoHeaderText(), mdDemoInit(), mdDemoSet() (+8 more)

### Community 67 - "mdApplyState"
Cohesion: 0.22
Nodes (13): mdApplyFinished(), mdApplyState(), mdChannelItemEl(), mdChannelPills(), mdCountdown(), mdHeaderText(), mdScoreFill(), mdScorePlainFrag() (+5 more)

### Community 68 - "mdUpcomingMatchEl"
Cohesion: 0.29
Nodes (10): goToTeamDetail(), mdCalendarIcs(), mdKickoffDate(), mdKickoffText(), mdOpenCalendar(), mdRecentMatchEl(), mdTeamSideLink(), mdUpcomingMatchEl() (+2 more)

### Community 69 - "renderScheduleMatches"
Cohesion: 0.12
Nodes (37): activeSpan(), applyPastCollapse(), applyRangePreset(), captureSchedulePosition(), currentMatchDaysKey(), dowOf(), formatDayLabel(), generateDateTabsCore() (+29 more)

### Community 71 - "tmMsg"
Cohesion: 0.40
Nodes (6): renderFixturesNews(), renderPastResults(), renderResultsNews(), tmMsg(), tmResultsNewsEl(), updateHubSchemaMarkup()

### Community 72 - "article.js"
Cohesion: 0.16
Nodes (13): getArticleUrl(), initArticlePage(), parseArticleUrl(), postComment(), renderArticle(), renderComments(), renderEmbeddedMatchWidget(), renderRelatedNews() (+5 more)

### Community 73 - "specs-doc-sync.mjs"
Cohesion: 0.20
Nodes (19): body, CHIP, doc, esc(), item(), list(), matchExamples(), more() (+11 more)

## Knowledge Gaps
- **49 isolated node(s):** `Bộ chọn giải trên desktop và mobile`, `Chuẩn cấu trúc HTML và JS`, `Graphify trong dự án`, `Quy trình bàn giao giữa AI`, `Ràng buộc triển khai UI` (+44 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 329 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Bàn giao trạng thái hiện tại` connect `Bàn giao trạng thái hiện tại` to `Hướng dẫn dự án AGENTS`, `Tài liệu chuẩn cấu trúc HTML`, `Prompt tiếp nhận dự án`, `Chỉ mục lịch sử bàn giao`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **What connects `Bộ chọn giải trên desktop và mobile`, `Chuẩn cấu trúc HTML và JS`, `Graphify trong dự án` to the rest of the system?**
  _49 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `match-detail.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07317073170731707 - nodes in this community are weakly interconnected._
- **Why does `teamSearchRank()` connect `home-rail.js` to `app.js`, `tpl`, `tpl`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04528158295281583 - nodes in this community are weakly interconnected._
- **Why does `Tài liệu chuẩn cấu trúc HTML` connect `Tài liệu chuẩn cấu trúc HTML` to `Hướng dẫn dự án AGENTS`, `Bàn giao trạng thái hiện tại`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **Should `auth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._