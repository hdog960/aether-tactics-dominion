# Dominion v5.0 — Development Checkpoint

This file is rewritten at every checkpoint. A fresh session (Claude or Codex) must be able to resume from it alone. Read `HANDOFF.md` first, then this file, then `RELEASE_BLOCKERS.md`.

## Checkpoint CP-001 — Phase I baseline (2026-12-11)

| Field | Value |
|---|---|
| Developer this checkpoint | Claude (claude.ai session), acting under `MASTER_RELEASE_ROADMAP.md` |
| Branch | `release/v5.0` (created from `main`) |
| Base commit | `a327b2c48ff2f579035de8c0aaefafab7b6fdb36` (main, 2026-11-06, "Dominion Claude handoff: export full game repository and documented source") |
| Live site | `main` → GitHub Pages, still serving v4.7.2. **Untouched by this checkpoint.** |
| Writer lock | One writer at a time. Whoever resumes must confirm no other agent is pushing to `release/v5.0`. |

### Completed and verified this checkpoint

1. **Repository recovery (roadmap 1.1).** Read `CLAUDE_HANDOFF.md`, `README.md`, `DOMINION_ROADMAP.md`, `V47_REAL_IPHONE_ACCEPTANCE.md`, the v4.7.x network QA docs, workflows and test modules. The repository matches the roadmap's stated starting point (v4.7.2 source, v4.7.3 QA). No work exists after 2026-11-06.
2. **Baseline recorded (roadmap 1.2).** See "Baseline inventory" below.
3. **Full existing regression run (local, this sandbox).** Results in `QA_EVIDENCE.md` §1. Every *current-version* gate passes. Failures are confined to older tests pinned to superseded card counts or cache names, plus the live-WebRTC test, which cannot reach its CDN from this sandbox.
4. **New seeded solo battle suite (roadmap 8.2, first deliverable).** `tools/v50_seeded_battle_suite.mjs`, run locally: **10,800 seeded battles, 0 invalid board states, 0 unfinished battles, 0 runtime errors**, all 60 cards present in tested decks, 8 presets + 2 generated coverage decks × ranks 1/4/8 × 15 encounters × 2 preparation plans × 12 seeds. Evidence: `qa-evidence/v50_seeded_battles.json`.
5. **Continuity files created (roadmap 1.4):** `MASTER_RELEASE_ROADMAP.md` (creator's roadmap, verbatim), this file, `RELEASE_PROGRESS.json`, `DEFECT_REGISTER.md`, `QA_EVIDENCE.md`, `RELEASE_BLOCKERS.md`, `HANDOFF.md`.
6. **CI gate for the v5 branch:** `.github/workflows/v50-release-gates.yml` runs the current rules, network, guard, mirror and seeded-battle gates plus current browser suites on every push to `release/**`.

### Baseline inventory

- **Production entrypoints:** `index.html` (primary), `v30.html` (alternate). Isolated QA route `qa-v39.html` (in-memory storage shim).
- **Runtime authority:** `v45-engine.js` (rules, AI, progression, campaign, duel host authority). Mirror `v45-qa-engine.js` must stay byte-identical (currently identical). Scene `v45-scene.js` mirrored by `v45-qa-scene.js` (identical). Transport `v30-net.js` (Trystero 0.26.0 loaded at runtime from `https://esm.run`). Campaign data `v30-campaign-data.js`. Shell `v30-shell.js`. Gauntlet UI `v46-gauntlet.js`.
- **Deployment:** GitHub Pages from `main`. Service worker `sw.js`, cache `aether-dominion-v472-peer-handshake-20261102`, 151 precached assets, **0 missing** (checked).
- **Cards:** 60 (`CARD_KEYS` in `v45-engine.js`), all present in the live Grimoire.
- **Preset decks (8):** Balanced, Assault, Fortress, Arcane, Skirmish, Echo, Ritual, Astral. Custom loadout slots: 3.
- **Campaign:** 15 encounters — v1 v2 v3 (Verdant), f1 f2 f3 (Frost), e1 e2 e3 (Ember), r1 r2 r3 (Rift), Crown Trials t1 t2 t3. 7 signature bosses (v3, f3, e3, r3, t1, t2, t3). 30 preparation choices (2 per encounter). Rounds 16–24.
- **Save keys (preserve exactly):** `aether-dominion-profile-v21`, `aether-dominion-v04`, `aether-dominion-deck-v20`, `aether-dominion-loadouts-v452`.
- **Tests:** 50 scripts in `tools/`, 31 workflows in `.github/workflows/`.
- **Third-party runtime code:** `trystero@0.26.0` (MIT), fetched from a CDN at runtime. No other runtime libraries. QA-only: Playwright.
- **Fonts:** system fonts only (Georgia, system-ui). No font files, so no font licences to clear.
- **Artwork:** self-hosted in `art/` (34 MB). Character and spell paintings come from source sheets in `art/sources/` that were *generated* and imported by the creator, then built by `tools/v45x_build_*.py`. Older items are SVG/code-drawn. Commercial-rights review is flagged in `RELEASE_BLOCKERS.md` (B-07).
- **Native iOS packaging:** none exists. No Xcode project, Capacitor config, StoreKit, ads SDK or backend.

### Remaining work (next executable assignments, in order)

1. **D-001 — bundle Trystero locally** (vendor `trystero@0.26.0` with its MIT licence; load it from the app bundle, not `esm.run`). Required before any native build: an App Store app must not fetch executable code at runtime, and the PWA gains offline-safe duel loading. Requires adding the package through CI or a vendored file, because this sandbox cannot run `npm install`.
2. **Save export/import (roadmap 1.3).** Versioned, checksummed export string covering the four save keys; import validates, never grants paid entitlements, and never overwrites without confirmation. Tests for corrupt, old and tampered imports.
3. **Phase II.1:** re-read v4.7 multiplayer requirements against code; add the missing automated fault-injection scenarios toward the 100-scenario target (8.9).
4. **Phase II.3:** investigate D-002 (first-mission difficulty for new players) with onboarding design; don't rebalance on bot evidence alone.
5. **Phase II.2:** per-card rule coverage for the original 32 cards (current rule suites cover the 28 cards added in v4.5.x plus spells; see `QA_EVIDENCE.md` §3 gap).
6. **Phase VI scaffold via CI:** Capacitor iOS project generated and compiled unsigned on a GitHub-hosted macOS runner (free for this public repo).

### Blockers

See `RELEASE_BLOCKERS.md`. None block items 1–5 above.
