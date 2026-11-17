# Graph Report - all-new-ltd-full  (2026-11-17)

## Corpus Check
- 56 files · ~798,261 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 77 file(s) not represented in the graph (top: .woff2 54, .css 18, (none) 2)

## Summary
- 1215 nodes · 3008 edges · 60 communities (48 shown, 12 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6341c581`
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
- renderLeagueTabs
- applyTeamIds
- loadFixtures
- lgViewListBody
- updateActiveTeamsBanner
- team-detail.js
- Dynamic workflows with `run_workflow`
- renderFixturesMatchesByRound
- renderScheduleMatches
- buildEmbeddedWidgetData
- renderTeamDateMenu
- resetLeagueDays
- tpl
- buildEmbeddedWidgetData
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
- VnExpress Design System (VDS) 0.5.0
- Dựng thẻ VDS phía server
- add_chart.py
- usage
- server.js
- generate_stats.js
- VdsTags
- channels/README.md
- vds-0.5.0/README.md
- TASKS.md
- Hiển thị đội đang lọc trong Lịch thi đấu
- article.js
- toast.js

## God Nodes (most connected - your core abstractions)
1. `loadFixtures()` - 35 edges
2. `mdTpl()` - 32 edges
3. `mdSlot()` - 28 edges
4. `renderScheduleMatches()` - 24 edges
5. `tpl()` - 24 edges
6. `loadScheduleFixtures()` - 23 edges
7. `lgTpl()` - 22 edges
8. `renderTeamFilter()` - 21 edges
9. `loadRangeFixtures()` - 21 edges
10. `VdsTags` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Bàn giao trạng thái hiện tại` --references--> `Chỉ mục lịch sử bàn giao`  [EXTRACTED]
  HANDOFF.md → docs/handoff-archive.md
- `Hướng dẫn dự án AGENTS` --references--> `Tài liệu chuẩn cấu trúc HTML`  [EXTRACTED]
  AGENTS.md → docs/chuan-cau-truc-html.md
- `Bàn giao trạng thái hiện tại` --references--> `Tài liệu chuẩn cấu trúc HTML`  [EXTRACTED]
  HANDOFF.md → docs/chuan-cau-truc-html.md
- `renderManager()` --indirect_call--> `teamSearchRank()`  [INFERRED]
  public/js/home-rail.js → public/js/app.js
- `renderMobileScheduleManager()` --indirect_call--> `teamSearchRank()`  [INFERRED]
  public/js/home-rail.js → public/js/app.js

## Import Cycles
- None detected.

## Communities (60 total, 12 thin omitted)

### Community 0 - "match-detail.js"
Cohesion: 0.05
Nodes (101): applyMatchState(), bindTeamNameElement(), collapse(), fetchRealFixture(), goToTeamDetail(), initHeaderClock(), initMatchDetailApp(), initStandingsCollapse() (+93 more)

### Community 1 - "app.js"
Cohesion: 0.05
Nodes (67): calLeagueListNodes(), calLeagueLogo(), calNorm(), calRoundAnchor(), calRoundBody(), calRoundKey(), channelBadgeEl(), channelInfo() (+59 more)

### Community 2 - "auth.js"
Cohesion: 0.07
Nodes (26): announce(), closeDialog(), closeMenu(), completeLogin(), connectProvider(), ensureDialog(), focusCode(), focusFirst() (+18 more)

### Community 3 - "server.js"
Cohesion: 0.08
Nodes (32): app, buildFullTeamSquad(), bundesligaNews, cache, cors, crawlAllLeaguesRealtime(), decodeNewsEntities(), express (+24 more)

### Community 4 - "home-rail.js"
Cohesion: 0.08
Nodes (54): afterPick(), baseKey(), closeFavManager(), commitManagerOrder(), computeStats(), dayLabel(), detachFavoriteManager(), ensureBase() (+46 more)

### Community 5 - "design-system.js"
Cohesion: 0.09
Nodes (43): buildRequest(), buildSlots(), buildTokenIndex(), compDiffCount(), compMeasured(), COMPONENTS, ds, DS_PAGES (+35 more)

### Community 6 - "league-detail.js"
Cohesion: 0.07
Nodes (32): getLeagueBannerTheme(), initHeaderClock(), initLeagueDetailApp(), initLeaguePickerShell(), LEAGUE_BANNER_THEME_BY_SLUG, leagueDaysExpanded, leaguePickerHooks, LG_STANDINGS_ZONES (+24 more)

### Community 7 - "addDaysIso"
Cohesion: 0.14
Nodes (29): addDaysIso(), calCounts(), calDaySet(), calGridBody(), calKey(), calWeekListBody(), closeCalendar(), computeRange() (+21 more)

### Community 8 - "lgTpl"
Cohesion: 0.13
Nodes (33): changeNewsPage(), getArticleUrl(), goToMatchDetail(), goToTeamDetail(), lgEmptyRow(), lgEmptyState(), lgGroupEl(), lgMatchRowEl() (+25 more)

### Community 9 - "renderLeagueTabs"
Cohesion: 0.19
Nodes (16): clearAllFavorites(), clearTeamFilterUndo(), commitFavOrder(), positionLeagueMore(), refreshFavMatches(), renderLeagueMore(), renderLeagueTabs(), revealActiveLeagueTab() (+8 more)

### Community 10 - "applyTeamIds"
Cohesion: 0.08
Nodes (51): applyMatchStatus(), applyTeamIds(), clearFilters(), clearMatchStatus(), clearStripFilters(), clearTeamFilter(), closeModal(), closeModalOnBackdrop() (+43 more)

### Community 11 - "loadFixtures"
Cohesion: 0.11
Nodes (32): applyFavFilter(), checkLiveMatches(), chooseCalLeague(), ensureCalRounds(), ensureMatchDays(), fetchFixtures(), fetchTeamFilterFixtures(), filterScheduleMatches() (+24 more)

### Community 12 - "lgViewListBody"
Cohesion: 0.14
Nodes (28): clearViewTeams(), leagueDayData(), leagueOffsetDay(), lgDraftTeams(), lgFavTeamIds(), lgMondayOf(), lgNode(), lgRefreshTeamList() (+20 more)

### Community 13 - "updateActiveTeamsBanner"
Cohesion: 0.16
Nodes (18): applyFixturesView(), applyViewTeams(), closeFixturesView(), lgApplyTeams(), lgFavoritesActive(), lgFavoriteTeamNames(), lgFrag(), lgSyncViewToggle() (+10 more)

### Community 14 - "team-detail.js"
Cohesion: 0.09
Nodes (24): closeTeamFilterModal(), closeTeamModalOnOverlay(), goToMatchDetail(), goToTeamDetail(), initHeaderClock(), initLeagueDetailApp(), modalTempSelectedTeams, parseUrlRoute() (+16 more)

### Community 15 - "Dynamic workflows with `run_workflow`"
Cohesion: 0.20
Nodes (9): Agents that keep their context, Behavior to know, Calling tools from the script, Dynamic workflows with `run_workflow`, Example, Primitives, Reading earlier conversation steps, Script rules (+1 more)

### Community 16 - "renderFixturesMatchesByRound"
Cohesion: 0.14
Nodes (27): clearAllSelectedTeams(), confirmTeamFilterSelection(), formatRoundName(), getFixturesRounds(), getLeagueFutureMatches(), getLeagueResultRounds(), removeSelectedTeam(), renderFixturesMatchesByDate() (+19 more)

### Community 17 - "renderScheduleMatches"
Cohesion: 0.10
Nodes (48): activeSpan(), applyPastCollapse(), applyRangePreset(), captureSchedulePosition(), currentMatchDaysKey(), dowOf(), fetchScheduleMatches(), fmtDM() (+40 more)

### Community 18 - "buildEmbeddedWidgetData"
Cohesion: 0.38
Nodes (10): escapeHtml(), getLeagueFixtures(), getTodayYmd(), renderFootballMatches(), renderFootballPage(), renderHomeFootballMatches(), resolveTeam(), scheduleKind() (+2 more)

### Community 19 - "renderTeamDateMenu"
Cohesion: 0.20
Nodes (16): formatFullVietnameseDate(), matchMatchesSelectedTeams(), renderTeamDateMenu(), renderTeamMatchesByDate(), revealTeamFixtureDate(), setTeamFixtureFilterMode(), setTeamFixtureWeekGrid(), stepTeamFixtureMonth() (+8 more)

### Community 20 - "resetLeagueDays"
Cohesion: 0.22
Nodes (18): clearAllSelectedTeams(), closeTeamFilterModal(), closeTeamModalOnOverlay(), confirmTeamFilterSelection(), formatRoundName(), getFixturesRounds(), getLeagueFutureMatches(), getLeagueResultRounds() (+10 more)

### Community 21 - "tpl"
Cohesion: 0.11
Nodes (37): activeTeamFilterIds(), currentFilterLabel(), favoriteFilterOption(), favoritesFilterActive(), favTeamPool(), getArticleUrl(), isFavTeam(), isPresetActive() (+29 more)

### Community 22 - "buildEmbeddedWidgetData"
Cohesion: 0.50
Nodes (5): buildEmbeddedWidgetData(), formatRoundName(), formatVietnameseDate(), scheduleDay(), selectLeagueWidgetMatches()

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
Cohesion: 0.27
Nodes (10): activeTeamMatchTarget(), applyTeamFixtureFilter(), closeTeamFixtureFilter(), renderUpcomingFixtures(), resetTabToDefault(), resetTeamFixtureFilter(), switchLeagueTab(), teamFilterElement() (+2 more)

### Community 35 - "loadLeagueDetailData"
Cohesion: 0.16
Nodes (25): changeNewsPage(), getArticleUrl(), loadLeagueDetailData(), positionOverviewSchedule(), renderFullStandingsPage(), renderNewsCardHtml(), renderNewsSection(), renderPredictionWidget() (+17 more)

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

### Community 60 - "Hiển thị đội đang lọc trong Lịch thi đấu"
Cohesion: 0.50
Nodes (3): Căn cứ, Hiển thị đội đang lọc trong Lịch thi đấu, Kiểm với người dùng

### Community 61 - "article.js"
Cohesion: 0.16
Nodes (13): getArticleUrl(), initArticlePage(), parseArticleUrl(), postComment(), renderArticle(), renderComments(), renderEmbeddedMatchWidget(), renderRelatedNews() (+5 more)

## Knowledge Gaps
- **49 isolated node(s):** `Bộ chọn giải trên desktop và mobile`, `Chuẩn cấu trúc HTML và JS`, `Graphify trong dự án`, `Quy trình bàn giao giữa AI`, `Ràng buộc triển khai UI` (+44 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 271 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `teamSearchRank()` connect `tpl` to `app.js`, `home-rail.js`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **What connects `Bộ chọn giải trên desktop và mobile`, `Chuẩn cấu trúc HTML và JS`, `Graphify trong dự án` to the rest of the system?**
  _49 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `match-detail.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05157493942540672 - nodes in this community are weakly interconnected._
- **Why does `leagueSearchRank()` connect `tpl` to `app.js`, `home-rail.js`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04807017543859649 - nodes in this community are weakly interconnected._
- **Why does `Bàn giao trạng thái hiện tại` connect `Bàn giao trạng thái hiện tại` to `Hướng dẫn dự án AGENTS`, `Tài liệu chuẩn cấu trúc HTML`, `Prompt tiếp nhận dự án`, `Chỉ mục lịch sử bàn giao`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Should `auth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._