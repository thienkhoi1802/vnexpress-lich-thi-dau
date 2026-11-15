# Graph Report - all-new-ltd-full  (2026-11-15)

## Corpus Check
- 57 files · ~804,638 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 78 file(s) not represented in the graph (top: .woff2 54, .css 19, (none) 2)

## Summary
- 1227 nodes · 3038 edges · 61 communities (50 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 87 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e096c5a3`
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
- addDaysIso
- lgTpl
- player-detail.js
- renderLeagueTabs
- loadFixtures
- renderSidebarFilters
- renderFixturesView
- team-detail.js
- Dynamic workflows with `run_workflow`
- renderFixturesMatchesByRound
- generateDateTabs
- article.js
- renderTeamDateMenu
- resetLeagueDays
- tpl
- getLeagueNews
- Chỉ mục lịch sử bàn giao
- updateActiveTeamsBanner
- vds/vds-components.js
- leagueDayData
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
- player-service.js
- crawlAllLeaguesRealtime
- VnExpress Design System (VDS) 0.5.0
- Dựng thẻ VDS phía server
- add_chart.py
- usage
- server.js
- generate_stats.js
- VdsTags
- channels/README.md
- vds-0.5.0/README.md
- scripts
- TASKS.md
- Hiển thị đội đang lọc trong Lịch thi đấu

## God Nodes (most connected - your core abstractions)
1. `loadFixtures()` - 34 edges
2. `mdTpl()` - 32 edges
3. `mdSlot()` - 28 edges
4. `renderScheduleMatches()` - 24 edges
5. `tpl()` - 24 edges
6. `loadScheduleFixtures()` - 22 edges
7. `tmTpl()` - 22 edges
8. `loadRangeFixtures()` - 21 edges
9. `lgTpl()` - 21 edges
10. `VdsTags` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Bàn giao trạng thái hiện tại` --references--> `Chỉ mục lịch sử bàn giao`  [EXTRACTED]
  HANDOFF.md → docs/handoff-archive.md
- `Hướng dẫn dự án AGENTS` --references--> `Tài liệu chuẩn cấu trúc HTML`  [EXTRACTED]
  AGENTS.md → docs/chuan-cau-truc-html.md
- `Bàn giao trạng thái hiện tại` --references--> `Tài liệu chuẩn cấu trúc HTML`  [EXTRACTED]
  HANDOFF.md → docs/chuan-cau-truc-html.md
- `renderResults()` --indirect_call--> `leagueSearchRank()`  [INFERRED]
  public/js/home-rail.js → public/js/app.js
- `renderResults()` --indirect_call--> `teamSearchRank()`  [INFERRED]
  public/js/home-rail.js → public/js/app.js

## Import Cycles
- None detected.

## Communities (61 total, 11 thin omitted)

### Community 0 - "match-detail.js"
Cohesion: 0.05
Nodes (101): applyMatchState(), bindTeamNameElement(), collapse(), fetchRealFixture(), goToTeamDetail(), initHeaderClock(), initMatchDetailApp(), initStandingsCollapse() (+93 more)

### Community 1 - "app.js"
Cohesion: 0.05
Nodes (64): calLeagueListNodes(), calLeagueLogo(), calNorm(), calRoundAnchor(), calRoundBody(), calRoundKey(), channelBadgeEl(), channelInfo() (+56 more)

### Community 2 - "auth.js"
Cohesion: 0.07
Nodes (26): announce(), closeDialog(), closeMenu(), completeLogin(), connectProvider(), ensureDialog(), focusCode(), focusFirst() (+18 more)

### Community 3 - "server.js"
Cohesion: 0.10
Nodes (25): app, buildEmbeddedWidgetData(), buildFullTeamSquad(), bundesligaNews, cache, cors, express, FEATURED_TEAMS (+17 more)

### Community 4 - "home-rail.js"
Cohesion: 0.09
Nodes (52): afterPick(), appendFavoriteLogin(), baseKey(), closeFavManager(), commitManagerOrder(), computeStats(), dayLabel(), detachFavoriteManager() (+44 more)

### Community 5 - "design-system.js"
Cohesion: 0.09
Nodes (43): buildRequest(), buildSlots(), buildTokenIndex(), compDiffCount(), compMeasured(), COMPONENTS, ds, DS_PAGES (+35 more)

### Community 6 - "league-detail.js"
Cohesion: 0.08
Nodes (32): changeNewsPage(), closeTeamFilterModal(), closeTeamModalOnOverlay(), getArticleUrl(), getLeagueBannerTheme(), initHeaderClock(), initLeagueDetailApp(), LEAGUE_BANNER_THEME_BY_SLUG (+24 more)

### Community 7 - "addDaysIso"
Cohesion: 0.12
Nodes (32): addDaysIso(), calCounts(), calDaySet(), calGridBody(), calKey(), calWeekListBody(), closeCalendar(), computeRange() (+24 more)

### Community 8 - "lgTpl"
Cohesion: 0.14
Nodes (28): formatPredictionDate(), formatWidgetMatchDate(), goToMatchDetail(), goToTeamDetail(), lgEmptyRow(), lgEmptyState(), lgGroupEl(), lgMatchRowEl() (+20 more)

### Community 9 - "player-detail.js"
Cohesion: 0.23
Nodes (15): changePlayerNewsPage(), getArticleUrl(), loadPlayerDetailData(), newsItemEl(), renderCompactStatsWidget(), renderDeepStatCategories(), renderNewsFeed(), renderPlayerHero() (+7 more)

### Community 10 - "renderLeagueTabs"
Cohesion: 0.07
Nodes (51): clearAllFavorites(), closeModal(), closeModalOnBackdrop(), commitFavOrder(), ensureAllTeams(), favGripButton(), favoriteAddedMessage(), filterIsMobile() (+43 more)

### Community 11 - "loadFixtures"
Cohesion: 0.13
Nodes (35): applyFavFilter(), applyRangePreset(), checkLiveMatches(), ensureMatchDays(), fetchFixtures(), fetchScheduleMatches(), fetchTeamFilterFixtures(), filterScheduleMatches() (+27 more)

### Community 12 - "renderSidebarFilters"
Cohesion: 0.16
Nodes (26): applyMatchStatus(), applyTeamIds(), clearFilters(), clearMatchStatus(), clearStripFilters(), clearTeamFilter(), closeTeamFilter(), closeTeamFilterOnBackdrop() (+18 more)

### Community 13 - "renderFixturesView"
Cohesion: 0.11
Nodes (32): applyViewTeams(), clearViewTeams(), closeFixturesView(), lgDraftTeams(), lgFavoritesActive(), lgFavoriteTeamNames(), lgFavTeamIds(), lgNode() (+24 more)

### Community 14 - "team-detail.js"
Cohesion: 0.09
Nodes (26): changeNewsPage(), closeTeamFilterModal(), closeTeamModalOnOverlay(), getArticleUrl(), initHeaderClock(), initLeagueDetailApp(), modalTempSelectedTeams, parseUrlRoute() (+18 more)

### Community 15 - "Dynamic workflows with `run_workflow`"
Cohesion: 0.20
Nodes (9): Agents that keep their context, Behavior to know, Calling tools from the script, Dynamic workflows with `run_workflow`, Example, Primitives, Reading earlier conversation steps, Script rules (+1 more)

### Community 16 - "renderFixturesMatchesByRound"
Cohesion: 0.13
Nodes (28): clearAllSelectedTeams(), confirmTeamFilterSelection(), formatRoundName(), getFixturesRounds(), getLeagueFutureMatches(), getLeagueResultRounds(), matchMatchesSelectedTeams(), removeSelectedTeam() (+20 more)

### Community 17 - "generateDateTabs"
Cohesion: 0.12
Nodes (35): activeSpan(), applyPastCollapse(), captureSchedulePosition(), currentMatchDaysKey(), dowOf(), formatDayLabel(), generateDateTabsCore(), hasMatchFilter() (+27 more)

### Community 18 - "article.js"
Cohesion: 0.16
Nodes (13): getArticleUrl(), initArticlePage(), parseArticleUrl(), postComment(), renderArticle(), renderComments(), renderEmbeddedMatchWidget(), renderRelatedNews() (+5 more)

### Community 19 - "renderTeamDateMenu"
Cohesion: 0.19
Nodes (17): formatFullVietnameseDate(), getFixturesDates(), renderTeamDateMenu(), renderTeamMatchesByDate(), revealTeamFixtureDate(), setTeamFixtureFilterMode(), setTeamFixtureWeekGrid(), stepTeamFixtureMonth() (+9 more)

### Community 20 - "resetLeagueDays"
Cohesion: 0.19
Nodes (23): clearAllSelectedTeams(), confirmTeamFilterSelection(), formatRoundName(), getFixturesRounds(), getLeagueFutureMatches(), getLeagueResultRounds(), initLeaguePickerShell(), leagueMatchTimestamp() (+15 more)

### Community 21 - "tpl"
Cohesion: 0.13
Nodes (33): activeTeamFilterIds(), currentFilterLabel(), favoriteFilterOption(), favoritesFilterActive(), favTeamPool(), getArticleUrl(), isFavTeam(), leagueFilterRow() (+25 more)

### Community 22 - "getLeagueNews"
Cohesion: 0.33
Nodes (6): decodeNewsEntities(), fetchBundesligaNewsPage(), getLeagueNews(), parseBundesligaNews(), refreshBundesligaNews(), selectLeagueNews()

### Community 23 - "Chỉ mục lịch sử bàn giao"
Cohesion: 0.12
Nodes (16): Chỉ mục lịch sử bàn giao, 0. Cách đọc & cách làm việc (dành cho AI), Trạng thái hiện tại (cập nhật khi chốt nhóm thay đổi hoặc bàn giao), 1. Dự án là gì, 2. Cấu trúc thư mục, 3. Quy ước CSS (QUAN TRỌNG), 4. Logic nghiệp vụ đã chốt với người dùng (đừng đổi tuỳ tiện), 5. Cách kiểm tra giao diện (+8 more)

### Community 24 - "updateActiveTeamsBanner"
Cohesion: 0.43
Nodes (8): deselectAllModalTeams(), getLeagueAllTeams(), onTeamModalSearch(), openTeamFilterModal(), renderTeamModalGrid(), selectAllModalTeams(), toggleModalTeam(), updateModalSelectedCount()

### Community 25 - "vds/vds-components.js"
Cohesion: 0.35
Nodes (13): chipRadios(), commitCode(), focusCell(), init(), normalizeTabs(), onCodeInput(), onCodeKey(), onRadioKey() (+5 more)

### Community 26 - "leagueDayData"
Cohesion: 0.23
Nodes (13): leagueDayData(), leagueOffsetDay(), leagueToday(), lgMondayOf(), lgShiftMonth(), lgShortDate(), lgViewGridBody(), lgViewListBody() (+5 more)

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
Cohesion: 0.13
Nodes (20): applyFixturesView(), closeFixturesFilter(), formatFullVietnameseDate(), leagueAnchorDay(), leagueDayToggleNode(), leagueFocusDay(), pickFixturesViewDay(), pickFixturesViewRound() (+12 more)

### Community 34 - "renderPastResults"
Cohesion: 0.23
Nodes (12): activeTeamMatchTarget(), applyTeamFixtureFilter(), closeTeamFixtureFilter(), renderHubSidebarScorers(), renderPastResults(), resetTeamFixtureFilter(), switchLeagueTab(), switchResultsViewMode() (+4 more)

### Community 35 - "loadLeagueDetailData"
Cohesion: 0.15
Nodes (27): formatPredictionDate(), formatWidgetMatchDate(), goToMatchDetail(), goToTeamDetail(), loadLeagueDetailData(), renderFullStandingsPage(), renderFullTopScorersPage(), renderMiniTopScorers() (+19 more)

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
Cohesion: 0.13
Nodes (18): author, dependencies, cors@^2.8.6, exceljs@^4.4.0, express@^5.3.0, jpeg-js@^0.4.4, xlsx@^0.18.5, description (+10 more)

### Community 44 - "icons/manifest.json"
Cohesion: 0.14
Nodes (13): counts, files, names, figmaGroups, grouping, groups, icons, keywords (+5 more)

### Community 45 - "player-service.js"
Cohesion: 0.29
Nodes (8): fs, generatePlayerData(), generatePlayerNews(), getLeagueVnName(), getRealYamalData(), parseApiFile(), path, toSlug()

### Community 46 - "crawlAllLeaguesRealtime"
Cohesion: 0.25
Nodes (9): crawlAllLeaguesRealtime(), getArticleDetail(), getArticleUrl(), getFootballNews(), getLeagueFixtures(), getLeagueStandings(), getLeagueTopscorers(), preload() (+1 more)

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

### Community 57 - "scripts"
Cohesion: 0.67
Nodes (3): scripts, start, test

### Community 60 - "Hiển thị đội đang lọc trong Lịch thi đấu"
Cohesion: 0.50
Nodes (3): Căn cứ, Hiển thị đội đang lọc trong Lịch thi đấu, Kiểm với người dùng

## Knowledge Gaps
- **49 isolated node(s):** `Bộ chọn giải trên desktop và mobile`, `Chuẩn cấu trúc HTML và JS`, `Graphify trong dự án`, `Quy trình bàn giao giữa AI`, `Ràng buộc triển khai UI` (+44 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 268 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `initApp()` connect `renderLeagueTabs` to `app.js`, `loadFixtures`, `renderSidebarFilters`, `generateDateTabs`, `tpl`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **What connects `Bộ chọn giải trên desktop và mobile`, `Chuẩn cấu trúc HTML và JS`, `Graphify trong dự án` to the rest of the system?**
  _49 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `match-detail.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05157493942540672 - nodes in this community are weakly interconnected._
- **Why does `formatTemplateDateTime()` connect `renderLeagueTabs` to `app.js`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04890453834115806 - nodes in this community are weakly interconnected._
- **Should `auth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07272727272727272 - nodes in this community are weakly interconnected._
- **Should `server.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09686609686609686 - nodes in this community are weakly interconnected._