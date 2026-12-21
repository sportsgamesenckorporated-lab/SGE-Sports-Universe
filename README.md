# SGE Sports Universe — Alpha 0.6 Commissioner Edition

Upgrade from Alpha 0.5. All twelve sports, original four established engines, same browser storage database/key and schema. The Commissioner adds administrative tools and optional recurring series, without replacing individual sport workflows.

## Install / update
1. In Alpha 0.5, export your JSON backup from Saved Universes.
2. Extract this ZIP. Upload its contents to the root of the same GitHub Pages repository, including all folders, index.html, service-worker.js and .nojekyll. Keep the directory structure intact.
3. Commit. Open the existing Pages URL, Apply update when prompted, and reload. Keep the same URL/origin and do not clear browser data. If data does not appear, restore the exported JSON backup.
4. Select Commissioner, then Create starter seasons if desired. Existing competitions are not overwritten. Enable missing sports at Sports → Enable all sports first.
5. Set which sports should auto-simulate and choose Day, Week, Month/30 days, Year/365 days, or Season + playoff window. Manual events and unchecked sport fixtures remain pending; booked boxing bouts can block date advance. Resume live contests before advancing.

## Commissioner features
- Persistent per-universe, per-sport simulation switches (the original Calendar switches remain synchronized).
- Calendar explorer for a selected date and 1/7/30/365-day view, sport filter, including pending and completed events.
- Starter schedule generator for all eight additional sport engines plus collegiate and professional football and basketball (up to eight playable entrants per competition, not official full league schedules). Existing competitions are skipped for their sport/league; use Make recurring to adopt an existing competition.
- Optional recurring series; manual rollover or automatic rollover after completion. New seasons preserve previous records and competition format, and begin near the original annual date (four-year cycle for Olympics). If overdue, the new season starts no earlier than the current universe date. Pause/resume recurring series without removing competition histories.
- Seeded top-four single-elimination playoffs in Baseball, Hockey, Tennis and MMA (top two in leagues with 2–3 competitors), optional for newly created leagues. Regular season standings exclude playoffs. MMA playoff draws advance the higher seed under a provisional house rule. Group sports retain existing tour/event scoring. Earlier competitions are unchanged.
- Championship archive for completed supported competitions, boxing title lineages and tracked soccer cup finals. Soccer regular league table winners remain in the soccer module.
- Football, Basketball, Soccer and Boxing simulation engines remain unchanged; Boxing uses existing booked bouts and Living World settings; Soccer uses tracked competitions and its existing replay engine. Soccer and boxing do not get newly invented recurring schedule templates.
- Season + playoff window advances through the current latest scheduled fixture plus 28 days, bounded to 366 days. Dynamic brackets and delayed fixtures may require another advance. The commissioner advances in seven-day transactions in memory and commits only the final validated universe. Existing backlog caps remain in force.
- Before a date advance, starter generation, series registration or rollover, a one-slot full-save recovery checkpoint is written to IndexedDB (localStorage fallback). Restore checkpoint replaces the entire universe collection, only after confirmation. Export a separate JSON backup before updating or restoring. This checkpoint is not cloud sync and does not replace external backup.
- Existing Alpha 0.5 saves gain optional commissioner metadata; unchanged historical schedules, results, modules and prior saves are kept. No auto-started schedules upon upgrade.

## Quality checks
13 Node-based test suites: previous 11 regression suites plus commissioner integration and mock UI tests. The commissioner test created 12 starter schedules, simulated 282 contests, completed 12 competitions and rolled each into a new season, with the input world unchanged. Tested checkpoint creation/restoration, playoff seeding, calendar filters and live-game safeguards. Browser/device testing was not available; the iPhone installation workflow has not been physically verified.

## Earlier release notes
# SGE Sports Universe — Alpha 0.5 All Sports Edition

Twelve playable sports, one master calendar and save system. This is an alpha expansion, not a claim of complete professional rules or licensed rosters. Alpha 0.4's Boxing 1.1/Elo 2.0, World Cup Soccer 0.8.0, Drive Time Football (college/pro), and SGE Basketball (college/pro) game files are unchanged.

## Getting started (GitHub Pages / iPhone)
1. Export a JSON backup from your existing universe's Saved universes screen **before** updating.
2. Unzip this package. Upload the contents (including index.html, js, css, sports, assets and service-worker.js) to the root of the **same** GitHub Pages repository. Keep the directory structure intact. Commit; do not delete your browser storage.
3. On GitHub, go to Settings → Pages → Deploy from a branch, select main and / (root), then save. Open your existing Pages address after deployment. If upgrading, use Apply update when offered and reload. On iPhone Safari, Share → Add to Home Screen.
4. Existing enabled sports and manual records remain. Click Sports → Enable all sports to activate any missing sports in your existing universe. New universes default to all twelve. Save isolation remains per universe. To move between differently hosted URLs or devices, export and restore JSON manually.
5. Pick a sport, create a league or campaign, start an exhibition or play a due fixture. On the hub calendar, check the relevant auto-simulation options, then advance the date. A paused live contest prevents date advancement until completed or explicitly discarded.

## New playable engines
| Sport | Implemented |
|---|---|
| Baseball | Original nine-inning plate-appearance engine, base state, hits, walks, strikeouts, extra innings with a runner on second, team statistics; separate Quick Play V3.5 Detroit prototype using the published 4-3-1 charts and ten 16-game blocks |
| Hockey | Original minute-by-minute engine, goals, shots, penalties, power plays, 5-minute sudden-death overtime and paired shootout |
| Golf | SGE VSU Phase 4-style 2d6 hole resolution, ratings, four rounds, configurable cut, 10-event tour, hole and round campaign points |
| Tennis | Original point-by-point singles, best of three sets, games and tiebreaks, service/return ratings |
| Motorsports | Original 20-lap races with pace, pit stops, incident delays and six-race points championship |
| MMA | Original three/five-round sports simulation with strikes/takedowns, judges, stoppages and decisions |
| Track & Field | SGE Decathlon Strategy lookup-based ten-event dice edition: source athlete performance bands, 3d6 strategies, meet form, 2d6 modifier, energy and scoring formula |
| Olympics | Original six-event simulated international festival, event marks, gold/silver/bronze tally and medal table |

Each new sport supports contest progression and automatic simulation, completed results and logs, fixtures and standings, and autosaved live contests. Team/athlete/nation ratings and names are editable except the source-specific decathlon mark tables; added fictional entrants are allowed in all other engines. Duel sports offer single/double round robin. Group sports offer a tour, race season, meet or festival. The new leagues do not yet implement playoffs, finances, drafts, trades, full player rosters, historical schedules, or an advanced Elo model; the established four sport modules retain their existing features.

## Source fidelity & assumptions
- Quick Play Baseball V3.5: the fixed Detroit eight-person prototype is the user's original rulebook lineup, not a verified current MLB roster. Statistical blocks are separate from the nine-inning match engine; no invented per-game results are inferred from block totals. No final two-game 162-game extension.
- Golf: source VSU workbook and Phase 4 module supplied the campaign names, hole score engine and point approach. Course layout uses a generic par-72 layout, not actual course holes, and the default configurable 145-stroke cut is provisional. Tied low totals resolve by roster order; no playoff.
- Decathlon: athlete lookup, constants, modifier increments and dice bands are taken from the user's finished lookup workbook and Rulebook v2.2. This is a simplified edition with six starting/max energy for all participants, shared strategy selection or automatic strategies, no FAC deck or rare-event/athlete-specific risk charts. No claim that missing cards have been reproduced.
- Hockey, Tennis, Motorsports, MMA, Olympics and baseball match play are original SGE-style prototype engines, not copies of third-party rules/games. These use fictional or demo ratings; Olympics real nation labels do not imply verified athlete ratings. Tie-order fallbacks and simplified sport rules are intentional alpha assumptions.
- New sports' live saves are stored alongside previous modules under the existing storage key and schema 1. All prior enabled manual fixtures remain recorded. New sport data is initialized only when missing. Existing worlds are not automatically expanded without the user selecting Enable all sports.
- Offline caching requires successful initial page load and a compatible browser/HTTPS. The package was tested with Node engine and UI bridge mocks, not on physical iPhone hardware. No actual GitHub deployment was performed.

## Test commands
From extracted folder: `for f in tests/*.cjs; do node "$f" || exit 1; done`.
The earlier release notes below are retained for reference.
# SGE Sports Universe — Alpha 0.4: Basketball Universe

A static, mobile-first sports universe hub. Four simulation engines are included: SGE Basketball, Drive Time Football, SGE Boxing 1.1 with Elo 2.0, and the original SGE World Cup Soccer Alpha 0.8.0 Postseason Edition. Other sports continue to provide manual calendar/results tracking.

## Alpha 0.4 upgrade
- Back up Alpha 0.3 first. Upload to the **same** GitHub Pages location. Existing Boxing, Soccer, Football, manual basketball fixtures and all other master state are unchanged; Basketball initializes only for enabled worlds. Available from Sports → Play Basketball.
- Existing SGE Basketball Alpha 1.0.5 full-game one-card d100 team edition and 108-FAC deck, loaded directly from the gameplay-ready source workbook, with the original team event / defense bands, shooting ratings and player finder ranges. The source full-game sheets explicitly omit rotations; the browser implementation uses dedicated FAC d100 finder draws. The six source-calibrated NBA teams use their locked assist/steal/block and supplemental ORB parameters, with Boston/Denver full-game 005E2 usage weights. The other teams lack calibrated AST/STL thresholds; those credits are omitted, not invented. NBA individual turnovers, fouls, blocks and steals without a finder stay team-only. Personal foul-outs and rotation minutes are not implemented in this full-game edition.
- 30 professional cards (29 playable; Milwaukee missing ORB and DREB finders), and all 18 NCAA Big Ten 2025–26 cards (18 playable). NCAA uses the v1.0 card tables, all 18 source ORB trigger percentages and final-validation pace values, plus four v17 candidate attribution parameter sets. NBA has four 12-minute quarters, NCAA two 20-minute halves, with overtime and source bonus rules. College live rebound/putback and free-throw rebounds use the source calibration. NBA statistical ORBs are kept separate from live putbacks. This is the full-game card edition, not an exact reproduction of rotation-based simulation or a new statistically certified engine. The dedicated d100 finder/clock implementation requires further distribution validation.
- Exhibitions, next possession, simulate game, period and player/team box scores, game review. In-progress game state stores FAC permutation, position, scores and logs. No external requests/CDN.
- Seasons: choose NBA or NCAA, team subsets, generated round-robin rounds, optional up-to-16-team single-elimination postseason. Not official NBA series or NCAA national tournament formats. Calendar tracks all generated fixtures. Auto Basketball simulates due games, limited to 350 per advancement; shorter intervals recommended. Live games block master calendar advancement. Results post to the hub and exports.
- Source archive includes verified workbook playtest logs, original rotation/finder tables, and earlier test-save references from conversation history, not the original serialized saves (unavailable). Archive is separate from active game results. No standalone browser data was accessed or altered.
- Source references: Alpha1.0.5_005E2_GAMEPLAY_READY.xlsx; Alpha1.0.5_All_30_One_Card_Teams_d100.pdf; Alpha1.0.5_Rules_and_Game_Flow.pdf; NCAA Big Ten Team Cards v1.0; Big Ten Regenerated OFF Inputs and 76500 Game Final Validation CSVs; NCAA College Engine v17 Attribution Repair; Human Playtest 1 DEN BOS workbook. These are user project sources.
- Same IndexedDB and localStorage keys preserve Alpha 0.1–0.3 hub state. Backup before updates; the app is local-first, not cloud-synced.

## Alpha 0.3 features preserved
- Back up Alpha 0.2 first and upload this version to the same GitHub Pages location. Existing master universes, Boxing and Soccer saves and manual football fixtures remain unchanged. Football is initialized only for worlds that already enabled it; otherwise add Football from Sports.
- Football is a JavaScript port of the original Drive Time Football workbook (VBA phases 18.1, 21, 27.2 and 27.3), using its 100 FACs, team charts, red-zone tables, extra possession and clock ratings, player finders, scoring-play length tables and return TD rolls. It is not Excel/VBA running in the browser. Modern return ratings use their own matching set, where the original VBA restricted return checks to Greatest Teams.
- 314 team cards are retained: 146 historical NFL (all playable), 136 FBS 2025 (89 playable), 32 NFL 2025 (16 playable). The 63 incomplete charts are visible but disabled, not guessed. Modern ratings are provisional/source-unverified. The draft 2026 calibration workbook is not a playable release.
- Sports → Play Football → Game day: choose a set, road and home, step through drive opportunities or simulate the game. Live games autosave and resume. Review drive and player ledgers. Unresolved player ranges remain unassigned; scoring-play yards do not represent total offense.
- Seasons: choose teams, weeks and optional playoffs. Weekly schedules are generated (not historical official schedules); postseason is an up-to-eight-team seeded knockout, with paired-possession overtime for playoff ties. These are explicitly new house rules rather than exact NFL/CFP formats. Advance the master calendar to play fixtures, or check auto Football to simulate due games (350 per advance).
- Excel archive: import the bundled source workbook history as a read-only snapshot inside the universe, preview worksheets and export full JSON. It preserves the available saved source records, but does not resume an active VBA game or automatically merge spreadsheet records into new season standings. Original workbook is untouched.
- Hub history, CSV exports and backups include new Football results and active games. All three sports share one master date.

## Alpha 0.2 features preserved
- Export your Alpha 0.1 full JSON backup first. Upload this package to the **same** GitHub Pages repository and keep the same URL. The app retains the original IndexedDB database and localStorage key and migrates existing worlds by adding a Soccer module only if the sport is enabled and no module exists. Boxing and all existing manual fixtures, including old soccer results, are left intact.
- A new world includes Soccer among the default sports. Open Sports → Play Soccer to enter the original game, including the FAC deck, team collections and player finders, goal/assist summary, standings, career and single-game records, World Cups, custom competitions, MLS Cup and UCL postseason. No replacement score simulator is used.
- In Sports → Soccer competitions on master calendar, select competitions to track. The 2026 World Cup is tracked by default for new Soccer modules; all other competitions are available inside the game and opt-in for the hub calendar. Toggle tracking without removing results. Original historical fixture dates and order remain in the Soccer UI; the master calendar projects them from the date when tracking is activated. Undated fixtures use matchday/round intervals. Dynamic knockouts are added when competitors qualify. A tracked competition can be replayed independently of its original real-world year. Friendlies are unscheduled.
- Check **Simulate due fixtures in tracked soccer competitions** and advance to simulate with the same FAC engine, original tournament/league rules, player statistics and playoffs. A maximum of 350 soccer fixtures per advance protects the browser; use shorter intervals for large leagues. Soccer can also be played manually before its planned date; completed results use the current master date rather than silently advancing Boxing. Overdue soccer fixtures remain playable. A live soccer match must be finished or discarded before master advancement or opening Boxing.
- The original soccer module's full seasons JSON backup/import features remain available. Saved universes → Import existing Soccer save imports an exported SGE_SEASONS_1 database into the current world if no soccer module exists, otherwise a new master universe, preserving competitions and saved statistics. Historical games without dates are placed on the import date (not inferred historical dates). Full hub restores migrate Alpha 0.1 backups. Standalone soccer browser storage is not read or overwritten by the integrated game.
- Manual legacy soccer fixtures remain visible, recordable and cancellable; new soccer matches should use the actual engine.
- The embedded soccer module snapshots its in-progress match and FAC order when playing manually or returning to the hub. Browser closure during batch simulation may lose the most recent uncommitted writes; export backups regularly.

## Install on GitHub Pages
1. Create a new GitHub repository, e.g. `SGE-Sports-Universe`.
2. Extract this ZIP. Upload its **contents** (index.html, css/, js/, sports/, assets/, manifest.json, service-worker.js and README.md) to the repository root. Do not upload only the ZIP.
3. In Settings → Pages choose Deploy from a branch, then main / (root). Save.
4. Open the generated HTTPS Pages URL in Safari. Use Share → Add to Home Screen.
5. Wait for the first successful online load to cache the app, before using it offline.
A local HTTP server can be used for testing: `python -m http.server 8000` run from the extracted root, then visit http://localhost:8000. Opening index.html directly from a filesystem is not the recommended deployment mode: same-origin iframe/browser storage and service workers need an HTTP origin.

## Getting started
- Create a named universe and set its starting date. The initial five sports are preselected; you may customize the selection.
- Sports → Play Boxing loads the full original Boxing 1.1 interface with the current master universe's boxing state. Its own game date updates the master date. Return using the hub's top bar. The parent hub is the source of truth for saves; embedded boxing universe creation/deletion/import and local checkpoints are intentionally disabled.
- Schedule boxing bouts through Boxing itself. For manual sports, use Calendar → Schedule manual event. Advance the master date to the event, then record its result.
- The calendar does not simulate manual sports. Their unfinished fixtures become overdue. Enable “Simulate booked boxing bouts and enabled Living World events” to resolve due boxing fights and run AI cycles if Living World is enabled. Without this, the master date cannot go past pending fights. In-progress fights must be finished inside Boxing. Each hub advance is limited to 366 days and runs on a cloned state before commit, so failures do not partly advance the world.
- Latest results and the calendar include actual boxing bouts and manual events. CSV exports include both.
- Each world has independent sports and saves. Switch between them in the top selector. Add sports at any time. A sport added after the start begins at the current world date.
- Export a full hub JSON backup regularly. Importing a full hub backup replaces all hub universes after confirmation. IndexedDB is primary storage; smaller states have a localStorage recovery mirror. No server or cloud synchronization is used.
- Import a full Boxing 1.1 backup (its active universe, or first if none selected) or individual Boxing universe export in Saved universes. This creates a separate master universe with that boxing calendar and original Elo mode, and does not overwrite the old game or backup file. Individual exports containing custom fighters require a full game backup. An import is checked against the original boxing integrity audit. Other worlds in a full Boxing backup remain in that original file; they are not silently merged. Use independent exports to migrate additional worlds.
- The hub is not a replacement for the standalone Boxing app. Existing standalone browser storage is not automatically read or overwritten.

## Architecture for next releases
- `js/core.js`: date, world schema, sport adapter registry, event aggregation, manual fixtures, transactional calendar advancement.
- `js/store.js`: centralized versioned save storage and write queue.
- `js/boxing-adapter.js`: create, validate, advance, events, summary methods; same boxing fight engine, original Elo module, world/career/promoter hooks.
- `sports/boxing/`: original Boxing 1.1 game files adapted to embedded state bridge; separate UI retains boxing-specific broadcast, roster, title, career, living and promoter features.
- Add future sport adapters with the same five required functions. If manual fixtures already exist, a future adapter should define a migration rather than silently dropping them.
- `js/app.js`: hub views, import/export, secure escaped display, same-origin module bridge.
- `service-worker.js`: scoped cache of the app and all Boxing assets, including the portrait sprite.
- No external CDN dependencies or API keys. In this first alpha, the calendar and result archive are the cross-sport data services; there is no universal athlete or team database yet.

## Tests and limitations
```
node tests/core.test.cjs
node tests/bridge.test.cjs
node tests/storage.test.cjs
node tests/soccer.test.cjs
node tests/soccer-ui.test.cjs
node tests/postseason.test.cjs
node tests/football.test.cjs
node tests/basketball.test.cjs
node tests/basketball-ui.test.cjs
```
Core test verifies true Boxing 1.1 simulation and archive, blocked-advance rollback, world isolation, manual results and schema integrity. Bridge test loads the original Boxing UI scripts in a mock browser, simulates a bout and resumes from parent state without writing legacy saves. Storage test checks IndexedDB and fallback persistence. PWA asset manifest and ZIP integrity are verified at build time. Real Chromium browser testing was blocked by the unavailable executable; layout, installation, offline runtime and iOS Safari behavior require device acceptance testing. This is an Alpha, not a published commercial release. Football, Boxing, Soccer and Basketball have simulation engines in this version.
