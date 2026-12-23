# SGE Sports Universe — Alpha 0.17 History & Honors

The Alpha 0.6 Commissioner edition remains intact. Track & Field now uses the user's historical Decathlon Strategy source data and original FAC cards. This release focuses on track and field, not the broader planned Dynamic Sports World.

## Alpha 0.17 — History & Honors
- Public record book at `public/history.html`: league competition histories, team and individual competitor profiles, attributed player career totals, annual awards, Hall of Fame and team dynasties. Search/filter by sport and calendar year. Public profile links use opaque aliases.
- Export a fresh edition from the existing Public Portal screen and replace `public/universe.json` to publish the additional records. Older editions remain readable. No save schema, engine or storage changes; nothing publishes automatically.
- Annual awards are transparent derived honors for closed years only, with at least three decided/recorded events. Group competitors use 60% win rate plus 40% podium rate; ties share awards. Player leaders require actual additive metrics, not invented appearances. Historic dates marked estimated in the source may be used.
- Hall qualification requires three closed active years, ten decided/recorded events and 100 honor points under the formulas shown on the portal. Retirement is not required. Championships match known names/competitions only, and dynasty summaries are grouped by sport. Award ceremony is animated score graphics, not actual footage.

## Alpha 0.16 — Public Sports Network

Visit `public/` for a distinct, read-only publication with scoreboards, daily newspaper archives, standings, championship history and animated simulation highlights. The public site has no simulator or save controls and reads only the static `public/universe.json`. Visitors cannot update the shared edition without GitHub repository write access. The simulator itself remains available at the existing root URL and runs against each browser's own saves.

From **Public Portal** in your commissioner app, select the active universe, set a public name and download `universe.json`. Review it and use the upload link to replace **public/universe.json** on main, then commit. GitHub Pages publishes the update. Repeat as desired; no token or browser-save synchronization is used. The initial empty publication is intentional. Only engine-derived fixtures/results, game-related archived stories and highlights, standings and champion data are projected. Career/contract details, raw save objects, manual results and settings are excluded. Names and game context you enter can still be public; check the file before publishing. The most recent 250 broadcasts are included. Standings use retained results, not league-specific official tie-break rules.

The public downloads section links to actual base team/player chart data and engine files, a printable and JSON-downloadable card catalog across all twelve sports, a concise original rules guide, and the whole repository ZIP. Individual JavaScript engine files may require companion data; the full ZIP includes dependencies. Existing saves and engine logic are unchanged.

## Alpha 0.15 — Player Development & Dynamic Rosters

In Franchise Office → Player development, enable the optional system in each existing universe. Scout supplemental rookie classes (one per team sport/year), train healthy rostered players once per simulation month, archive annual preseason ratings, and review actual attributed player statistics from retained game logs. Existing Living Universe monthly progression and retirement remain available independently. Training uses modeled age and potential. Generated names, ages, contracts and scouting values are fictional.

Rating adjustments are opt-in per playable franchise. Healthy active players contribute (skill − 60) averaged over the sport's target slots (football 22, basketball 5, baseball 9, hockey 6; soccer 11 for scouting only). Unfilled slots are neutral. Baseball/hockey use original ratings plus delta / 12, clamped to 1–10; football selects an alternative legal result from the same FAC-controlled chart at bounded probability; basketball adjusts shot thresholds by 0.4 times the relative roster delta. Game-start snapshots preserve ongoing and completed contests. Player finders and original card attribution are unchanged. Soccer and management-only custom teams are still scouting/training only; fully new football, basketball and soccer charts are not included. Commissioner advances update ratings between calendar batches. Player career totals only count actual attributed metrics, not invented appearances.

## Alpha 0.14 — Franchise Office
- Opt-in league and franchise metadata for football, basketball, baseball, soccer and hockey, with customizable conferences/divisions, realignment, owners, general managers and win-percentage goals. Existing universes are unchanged until explicitly enabled.
- Custom baseball/hockey teams receive four original engine ratings and are playable in exhibitions and schedules. Existing teams can be affiliated with managed franchises in all five sports. Football/basketball require the same existing card set for a league schedule; soccer requires a common existing competition. Entirely custom football/basketball/soccer franchises are management-only until custom charts are implemented. Division labels do not change original league scheduling or playoff rules.
- Annual fictional salary caps, 1–5 year contracts, rookie expansion selections and free-agent signing, release and trades with cap enforcement. Contract expiry occurs on calendar advance. Existing team-card player performance ratings are not rewritten by contracts; trades and drafts update the career roster, not static charts. Living Universe management is enabled if not already active, with automatic monthly progression initially paused.
- Playable season creation, actual results and champions, franchise records, GM goal tracking, contract and league history, CSV export and coverage in Daily Sports and Sports Network. Historical game snapshots and original database/schema/URL remain intact.

## Alpha 0.13 — Living Sports Universe
- Opt-in career registry with modeled simulation ages/scouting skill, monthly development/decline, fictional injuries and dated recovery, retirements and annually generated four-person prospect classes. Existing worlds are not enrolled automatically.
- Golf, tennis and MMA rookies can be activated into the original playable roster. Development updates their existing roster rating arrays; optional injury penalties change future simulation ratings and clear after recovery. Original completed game snapshots and historical records remain untouched. Calendar changes apply before subsequent contests, so events simulated inside an advance interval are not retroactively changed.
- Team-card players observed in football, basketball and soccer scoring data, plus fictional prospects for enabled team sports, can be signed, transferred and released into free agency in the management registry. Fixed team cards do not yet consume these roster transactions; no historical players or chart values are rewritten. Athletic profiles are management-only; boxing retains its native career engine. Career retirement does not delete fixtures or remove historic athletes from the original sport roster.
- Head-to-head rivalries calculated from actual stored results across sports (excluding field competitions). Simulation stories flow into archived Daily Sports editions and Sports Network career broadcasts, with editorial impact scores rather than fake statistical results. Export career transactions to CSV.
- Existing storage key, database, schema, sport engines and saved results preserved. Optional career metadata is persisted with the universe.

## Alpha 0.12 — Records & Statistics Center
- Read-only standings across all 12 sports using completed engine events retained in the active universe. Win/loss/draw for duels; starts, wins, podiums and unclassified finishes for field events. Participant detail includes up to 50 recent results and recorded title-event wins.
- Record book with tied holders, date/competition and sport-specific measures (e.g. basketball points, football scoring-play yards, soccer goals and assists, boxing stoppages, baseball hits, golf 72-hole totals, athletics marks, motorsport race times and Olympic medals). Track times and other lower-is-better measures are handled correctly. Scoring formats and available league scopes remain separate.
- Statistical leaders sum additive recorded values; nonzero performances are counted separately from starts. Daily record milestones, date/competition filters, search, minimum starts and CSV export of the active table. Imported dates can be estimated. Historical engine records must still be retained; no fabricated statistics are added for unstructured results or missing records.
- No schema, sport engine or storage changes. Same GitHub Pages address and PWA installation.

## Alpha 0.11 — Sports Network
- Watch automatically assembled animated result recaps, archived games, and a daily roundup ordered by story impact. Recorded play logs and statistical leaders appear when available; generated graphics are clearly labeled simulation, not footage. No outcomes are resimulated. Use sport, date, or participant filters.
- Twelve curated official-publisher real-world YouTube videos, searchable by sport, with a watch-on-YouTube fallback. Add or remove your own YouTube links per universe. Videos require internet and may be region/embedding restricted.
- Playback, pause, seek, restart, transcript, optional device narration and silent video recording on browsers supporting canvas capture and MediaRecorder. No video files are embedded in saves. Existing database, IDs, and save schema remain unchanged.
- The same GitHub Pages URL and PWA installation are retained. Apply the update or reload; do not clear site data.

## Alpha 0.10 — Boxing Statistics
Read-only analytics from unique completed universe bouts (archive fallback for imported completed bouts). Division rates use the historical fight division and all completed bouts. Fighter rates can use wins, losses, or all appearances as denominator; draws and other results remain separate, and zero-denominator rates are shown as unavailable. Filter by division, search and sort fighters, view stoppages by round and export a CSV. No fight engine or storage changes; all existing results and rankings remain intact.

## Alpha 0.9
- Schedule Center creates playable schedules for all 12 sports. Select a roster/collection, format, date, cadence, and entrants; preview all fixtures (first 100 displayed) before committing. It creates schedules in the original engine rather than adding manual placeholders, and checkpoints the universe first.
- Football and basketball use original league-round scheduling and optional playoffs. Baseball, hockey, tennis and MMA support single/double round-robin with optional playoffs. Golf/motorsport keep their existing tour/race templates; athletics offers full decathlon or individual events; Olympics uses its festival format. Soccer can create a custom league or power-of-two cup, or track a previously untracked existing competition. Boxing generates a card of eligible ranked matchups using the promoter engine and may return fewer bouts if eligibility is limited.
- Recurrence and autosimulation are opt-in. Cadence applies to regular-season/tour fixtures, not dynamically generated postseason dates. Existing schedules remain unchanged. Soccer and boxing do not support automatic recurring series through the hub.
- Daily Sports includes a per-day summary, longer factual result reporting, score tables, recorded statistical leaders/marks, related headline perspectives, and a complete daily scoreboard. One lead per source event reduces duplication with all ranked perspectives available via related coverage/filter. Archived rating/headlines remain unchanged; newly created articles snapshot event facts and earlier-day records, older ones use available stored game details without inventing earlier records.
- Same storage and URL; back up the universe before switching devices or restoring. The browser-local save is not stored on GitHub.

## Alpha 0.8 — Daily Sports

Open **Daily Sports** in the main menu or dashboard. The live edition includes the completed results of the simulated calendar day. Advance the calendar, and each previous date becomes an archived edition, including quiet days. Select any archived date or use previous/next, filter by sport or impact direction, or print the edition.

Story Impact Index 1.0: `rating = 1 + direction × 0.50 × clamp((0.50 − P)/0.49, 0, 1)`, rounded to two decimals. Direction is +1 for positive news, −1 for negative news, 0 for neutral news; P is an estimated probability. The top headline is selected by absolute distance from 1.00 (ties have a stable ID ordering). Both 1.50 and 0.50 have maximum prominence. P = 0.25 produces 1.26 or 0.74; P = 0.10 produces 1.41 or 0.59.

Team/individual win expectations are based on smoothed earlier-day win/loss records (3 pseudo-wins + 3 pseudo-losses); field winners use normalized smoothed probabilities. Score margins and individual performance tails use earlier-day samples with an eight-observation smoothing prior. Five-result streak milestones use a rough independent-result probability estimate; draws break streaks. Championship and explicit adverse-event probabilities are editorial presets, not empirical estimates. New/rare statistics have conservative or sport-specific initial priors. Scores are comparable editorial indicators, not calibrated betting odds.

All 12 sports supply completed-result stories. Structured individual statistics include basketball scoring, football long scoring plays, available baseball Quick Play block metrics, and valid track-and-field event marks. Golf cuts and athletics withdrawals also receive adverse stories. Other sports use results and field standings rather than inventing missing player statistics. Manual legacy results are neutral unless structured outcome information exists; not every conceivable news event (injuries, transactions, media narratives) is simulated by the original engines. Equal good/bad results can generate separate perspectives. Up to six unusually strong or poor individual statistics per contest appear in the edition.

Existing universe schema and storage keys are unchanged. The archive is an additive per-universe field; Alpha 0.7 backup imports can reconstruct available historical results on first save. Undated imports are marked estimated; a result newly reported for a sealed date is published in the current edition as a late report. Archived story contents stay locked rather than being retroactively rescored. Quiet dates are represented compactly. Standard backup/export and recovery checkpoint include the archive. A restored checkpoint restores the earlier archive too. No data is sent to an external news source.

Deployment: extract the ZIP, upload the contents to the existing GitHub Pages repository root (not a containing folder), including all directories. Keep the existing Pages URL to preserve browser-local storage. Export a backup first. Refresh, then use Apply update if prompted. This release provides an offline-capable PWA.

## Play
Sports → Track & Field → Play → select competitors → choose Full decathlon or an individual event, FAC or Dice engine, and (for a decathlon) official formula or basic placement scoring. Start contest. Choose a strategy per athlete each event, or leave Automa enabled. Next event advances all competitors; Automa to finish resolves remaining events. Competitions supports scheduled meets and Commissioner simulation.

All ten disciplines: 100m, long jump, shot put, high jump, 400m, 110m hurdles, discus, pole vault, javelin, and 1500m. Full meets follow the two-day ten-event order. Individual long jump uses source standalone three-attempt rules, strategy band shift and takeoff foul check; other individual events use a single shared-core performance resolution. Individual contests rank valid marks; displayed points are reference formula equivalents.

## Sources and fidelity
- Official Rulebook v2.2: core sequence, strategy, energy, 13-card meet state, two scoring methods, Automa standing/urgency/energy rules and rare-event checks.
- DecathlonStrategy_Finished_Lookup.xlsx: eleven existing athlete marks, event increments and official scoring formulas.
- Core v2.1 Candidate and FAC Production Spec workbooks: nine additional athletes (20 total), country/era, independent historical catastrophe risks for O'Brien/Nool pole vault and Warner shot put/pole vault, and 10 energy cap used as a provisional common start/max because current individual energy values were not supplied. Energy carries between days per rulebook v2.2.
- Original FAC v2.3 Universal Modifier PNG ZIP: all 100 numbered cards transcribed from printed strategy bands and CSV manifest, including actual modifiers, Catastrophe card 064 and World Record Pace card 037. Actual Safe distribution is 5 Poor / 15 Below / 55 Typical / 20 Strong / 5 Exceptional, which differs from the later rulebook's stated distribution. Physical deck outcomes prevail; other strategy distributions match. Deck reshuffles when exhausted.
- Dice Engine Amendment v1.1: ordered 3d6 and modifier dice.
- Long Jump Standalone PDF: three attempts, strategy band shift and takeoff checks.
- The complete event-specific catastrophe and World Record Pace charts were not available. Historical risks are independent rolls; general Catastrophe trigger is logged with no invented automatic failure. For World Record Pace, manually enter the reference mark; Strong ties it and Exceptional improves by one source increment. Otherwise normal mark is retained. Entered references are not verified world records.
- Legal-height rounding uses workbook modifier increments; bespoke bar-height charts unavailable. Basic scoring shares tied placement points and compares event finishes for overall ties. Exact ties are shared in the displayed result, but the hub championship field stores the first tied entrant.
- Legacy simplified engine remains for resuming 0.6 live decathlon meets. Old completed results are unchanged. Roster migration appends missing nine historical profiles, retaining old IDs and marks. New contests default to FAC. The remaining eleven sports retain their old simulations; Olympics' separate national-event model is unchanged.
- Save format remains unchanged. Export a backup before replacing files. Upload the extracted root files and folders to the same GitHub repository; make sure sports/extra and sports/athletics retain their directory structure. Apply update when offered.

## Tests
15 Node suites including previous regression suites and new Decathlon integration and mock UI tests. 20 full meets across engines/scoring modes and ten individual events; verified score reconciliation, migration, unaffordable strategy safeguard, tied placements, reference record check, deck reshuffle and calendar integration. No physical iPhone/browser testing.

## Earlier release notes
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
