# Dominion v5.0 — Development Handoff

**Read this first.** It is the entry point for any developer session (Claude or Codex) resuming the Version 5.0 release work.

## The assignment

`MASTER_RELEASE_ROADMAP.md` is the creator-approved master assignment (verbatim). It supersedes the "STOP after v4.7" rule in `CLAUDE_HANDOFF.md` and `DOMINION_ROADMAP.md`: v5.0 work is authorized. The permanent game principles in its section 2 are binding (free to play, all 60 cards earnable, no pay-to-win, no forced or in-battle ads, no paid loot boxes, never erase saves, no spending or accounts without creator approval, no public release without explicit approval).

## Where things are

| What | Where |
|---|---|
| v5 development | branch `release/v5.0` |
| Live PWA (must keep working) | `main` → https://hdog960.github.io/aether-tactics-dominion/ (v4.7.2). Do not merge v5 work into `main` without a tested, deliberate PWA release. |
| Latest checkpoint | `DEVELOPMENT_CHECKPOINT.md` |
| Progress (weighted, honest) | `RELEASE_PROGRESS.json` |
| Defects | `DEFECT_REGISTER.md` |
| Test evidence | `QA_EVIDENCE.md`, `qa-evidence/` |
| Blockers (owner vs developer) | `RELEASE_BLOCKERS.md` |
| Architecture and preservation rules | `CLAUDE_HANDOFF.md` (still accurate for the game itself) |

## How to resume

1. `git fetch origin release/v5.0 && git checkout release/v5.0`. Confirm nobody else is pushing (one writer at a time).
2. Read `DEVELOPMENT_CHECKPOINT.md` → "Remaining work". Take item 1.
3. Before changing game code, run the current gates (below). After changing, run them again plus targeted new tests.
4. Keep `v45-engine.js` ≡ `v45-qa-engine.js` and `v45-scene.js` ≡ `v45-qa-scene.js`. Bump `?v=` pins in both HTML entrypoints and `sw.js` for changed assets.
5. At the end of a session: rewrite `DEVELOPMENT_CHECKPOINT.md`, update `RELEASE_PROGRESS.json`, `DEFECT_REGISTER.md`, `QA_EVIDENCE.md`; commit; push.

## Current gates (run from the repo root)

```bash
node tools/v464_rules_qa.mjs
node tools/v470_network_qa.mjs && node tools/v471_network_qa.mjs
node tools/v464_release_guard.mjs && node tools/v470_release_guard.mjs && node tools/v471_release_guard.mjs && node tools/v472_release_guard.mjs
cmp v45-engine.js v45-qa-engine.js && cmp v45-scene.js v45-qa-scene.js
node tools/v50_seeded_battle_suite.mjs          # 10,800 seeded battles, ~30 s
# browser suites need: python3 -m http.server 8000 --bind 127.0.0.1 &  and Playwright
node tools/v464_browser_qa.mjs && node tools/v471_browser_qa.mjs && node tools/v472_handshake_browser_qa.mjs
```

CI runs the same set on every push to `release/**` (`.github/workflows/v50-release-gates.yml`).

Sandbox notes for Claude sessions: Playwright is preinstalled but ESM can't see it; link it with `ln -sfn /opt/npm-tools/node_modules node_modules` style symlinks (`node_modules` is git-ignored) and set `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`. `npm install` and public CDNs are blocked there; use GitHub Actions for anything needing them.

## Decisions needed from the creator

These change what gets built. Everything else is decided by the roadmap.

1. **Cosmetic artwork source (DB-01).** 118+ painted cosmetics are required. Options: (a) the creator supplies generated source sheets as for the v4.5.x creatures, and the repo's build tools cut and validate them; (b) the developer draws them in code, which the creator has rejected for cards before; (c) commission or license art (costs money; needs approval).
2. **Commercial rights for existing generated art (B-07).** Which tool produced `art/sources/*`, and do its terms allow commercial use?

## Owner-only actions

See `RELEASE_BLOCKERS.md` → owner-controlled gates B-01 … B-07. The full step-by-step owner-action checklist is a Phase VI/VII deliverable and will replace this short list.
