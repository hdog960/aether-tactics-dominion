# Dominion v5.0 — QA Evidence

Every entry states **what ran, where, on which commit, and the result**. Labels follow roadmap 8.13: PASS, FAIL, NOT TESTED. Distinguish: *local sandbox* (Linux, headless) · *GitHub Actions* · *macOS CI* · *StoreKit local* · *Apple sandbox* · *physical device*. A test not performed is NOT TESTED, never PASS. Any later change to tested functionality invalidates the affected rows.

## 1. CP-001 baseline regression — local sandbox

- Commit under test: `a327b2c` (unchanged game source; CP-001 adds only docs, a test and a workflow).
- Environment: Linux sandbox, Node 22.23.5, Playwright 1.63.0 with headless Chromium (CI pins Playwright 1.58.2), local `python3 -m http.server 8000`.
- Date: 2026-12-11.

### Current-version gates

| Test | Result | Notes |
|---|---|---|
| `tools/v464_rules_qa.mjs` | PASS | Chronicle 12/12, Flux 18/18, all prior rule suites (v45 12, v453 13, v454 14, v455 15, v456 19, v457 16, v458 16, v460 20, v461 14, v462 17, vault 8), bosses 7/7, preparation plans 30/30, 3×60 battles 0 errors |
| `tools/v470_network_qa.mjs` | PASS | 24 checks |
| `tools/v471_network_qa.mjs` | PASS | 35 checks |
| `tools/v464_release_guard.mjs`, `v470_…`, `v471_…`, `v472_release_guard.mjs` | PASS | |
| `cmp v45-engine.js v45-qa-engine.js`, `cmp v45-scene.js v45-qa-scene.js` | PASS | byte-identical |
| Rules suites v454–v463 (`*_rules_qa.mjs`) | PASS | 10 scripts |
| `tools/v456_release_guard.mjs`, `v457_release_guard.mjs` | PASS | |
| `tools/v456_save_compatibility_qa.mjs` | PASS | |
| Browser: `v460`–`v464_browser_qa.mjs`, `v470_browser_qa.mjs`, `v471_browser_qa.mjs` | PASS | 390px/320px mobile-size Chromium |
| Browser: `v472_handshake_browser_qa.mjs` | PASS | mock transport |
| Browser: `v458_real_art_acceptance.mjs` | PASS | |
| Browser: `v472_rtc_browser_qa.mjs` | NOT TESTED (environment) | Fails here with "ICE timed out": the sandbox cannot reach `esm.run`, so Trystero never loads. Passed in GitHub Actions on 2026-11-06. See D-001, DB-03. |
| `v472_cross_runner_smoke`, `v472_public_relay_smoke`, `v472_webkit_smoke` | NOT TESTED (environment) | Need public relays / WebKit; run in GitHub Actions only. |

### Historical tests (superseded expectations — not current gates, D-003)

| Test | Result | Reason |
|---|---|---|
| `v453/v454/v455/v457_browser_qa`, `v456_browser_safety_qa`, `v456_real_art_acceptance` | FAIL (expected) | Assert 40/44/48/52-card collections; the release has 60. |
| `v458_release_guard` | FAIL (expected) | Asserts cache name `aether-dominion-v458…`; now `v472`. |
| `v460`–`v463_release_guard` | FAIL (expected) | Assert `?v=460` asset pins superseded by v464. |
| `v454_staging_check` | FAIL (expected) | Checks a v4.5.4 staging scene route that no longer exists. |

### Asset integrity

| Check | Result |
|---|---|
| All 151 service-worker precache entries exist on disk | PASS (0 missing) |
| All `index.html` script/style references exist | PASS |
| All `art/` references in current JS exist | PASS |

## 2. Seeded solo battle suite — local sandbox

`node tools/v50_seeded_battle_suite.mjs` → `qa-evidence/v50_seeded_battles.json`

| Measure | Result |
|---|---|
| Battles | **10,800** (10 decks × ranks 1/4/8 × 15 encounters × 2 plans × 12 seeds) |
| Invalid board states | **0** (engine invariants each turn: no overlap, bounds, HP>0, shield 0–5, Aeth 0–10, Core 0–36, ≤8 units/team, round monotonic) |
| Unfinished battles | **0** |
| Runtime errors | **0** |
| Cards present in tested decks | **60/60** |
| Bot win rate | 71.6% overall (heuristic bot, not a human) |
| Runtime | ~26 s |
| Reproducibility | Seed rule recorded in the evidence file; engine SHA-256 recorded. |

Per-encounter bot win rate (all decks and ranks): v1 0.36 · v2 0.94 · v3 1.00 · f1 1.00 · f2 0.86 · f3 0.96 · e1 0.61 · e2 1.00 · e3 0.58 · r1 0.55 · r2 0.73 · r3 0.71 · t1 0.51 · t2 0.48 · t3 0.45. Boss HP rises 13 → 16 → 23 → 25 → 28 → 31 → 36 across v3…t3. v1 at rank 1 is logged as D-002.

## 3. Known coverage gaps (to close in Phase VIII)

- Per-card rule tests exist for the 28 cards added in v4.5.x and for spell batches; the **original 32 cards** are exercised by simulations and older suites but lack a one-test-per-card rule matrix (8.2 requires 60/60).
- Battle simulations report "cards in tested decks", not "cards actually played"; a played-card counter is needed.
- No multiplayer fault-injection count yet toward the 100-scenario target (existing: 24 + 35 network checks, mock-peer browser runs).
- No physical-device, WebKit-on-iOS, StoreKit, ads or native tests exist yet.
