# Dominion v5.0 — Defect Register

Severity per roadmap 8.11: **P0** critical · **P1** major · **P2** moderate · **P3** minor.
Status: OPEN · IN PROGRESS · FIXED (with regression test) · WONTFIX (with creator approval) · NOT A DEFECT.
Every FIXED entry names its regression test. Never delete an entry; close it.

| ID | Sev | Area | Summary | Found | Status | Evidence / regression test |
|---|---|---|---|---|---|---|
| D-001 | P1 (native) / P3 (PWA) | Networking, App Review | `v30-net.js` imports `trystero@0.26.0` at runtime from `https://esm.run`. A native App Store build must not download executable code (App Review Guideline 2.5.2). The PWA's private duel also fails if the CDN is unreachable, even when the game itself is cached offline. | CP-001 | OPEN | `v472_rtc_browser_qa` fails in this sandbox with "ICE timed out" because esm.run is unreachable (403 from the sandbox proxy). Fix: vendor the library and its licence into the repo; add a guard that no runtime `import('https://…')` remains. |
| D-002 | P2 (candidate) | Campaign difficulty | First story mission **v1 "First Footsteps"** (assault, 24 rounds) is the hardest Tier-1 encounter for the heuristic bot at new-player card rank 1: **5/24 wins**, most losses are round-limit timeouts with the enemy Core at ~18.6 HP. At rank 4 it is 21/24, and v2/v3 are 94–100% at all ranks. A brand-new player meets v1 at rank 1. | CP-001 | OPEN — investigate | `qa-evidence/v50_seeded_battles.json` (perMission v1 = 0.36 overall). The bot is not a human player; confirm with onboarding work and human-style probes before changing balance (roadmap 5.2 / 2.3: adjust only with documented evidence). |
| D-003 | P3 | QA hygiene | Nine historical test scripts fail because they assert superseded states (40/44/52-card collections, `v458`/`v460` cache names, a v4.5.4 staging route). They are history, not current gates. | CP-001 | OPEN | Listed in `QA_EVIDENCE.md` §1. Plan: mark them historical in a test index rather than weaken or delete them; current gates are the v464/v470/v471/v472 set plus v50 suites. |
| D-004 | P3 | QA hygiene | Browser QA suites write screenshots into `art/`, which leaves untracked files beside real game assets after a local run. | CP-001 | FIXED (mitigated) | `.gitignore` now ignores `art/v4*-*px.png`. Moving output to `qa-evidence/` is a later cleanup. |
