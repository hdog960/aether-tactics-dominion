# Dominion v5.0 — Release Blockers

Two kinds of blocker, kept apart so an owner gate never hides developer work (roadmap 1.4):

- **Owner-controlled gates** need the creator's account, money, device, signature or approval. They never block unrelated development.
- **Developer blockers** are things the developer must solve or escalate.

## Owner-controlled gates

| ID | Gate | Why the creator | Blocks | Prepared so far |
|---|---|---|---|---|
| B-01 | Apple Developer Program enrollment (US$99/yr) | Paid enrollment and identity verification in the creator's name | Signing, TestFlight, App Store Connect products, sandbox purchase tests | Nothing yet. Instructions will go in the owner-action checklist (Phase VI.5). |
| B-02 | Paid Applications Agreement, tax and banking in App Store Connect | Financial agreement and personal data | Any real or sandbox in-app purchase | — |
| B-03 | Rewarded-ad provider account (e.g. Google AdMob) and payment profile | Account in the creator's name; financial details | Production ad units, server-side reward verification keys | — |
| B-04 | Optional backend account (trusted time, ad reward verification, purchase-notification ledger) | Creates a hosted account and possible cost; must be approved under principle 15 | Phase IV.6 trusted time, V.4 server-side verification | Not started. A no-cost design will be proposed with its free-tier limits before anything is created. |
| B-05 | Physical two-iPhone multiplayer acceptance (roadmap 9.2) | Real devices on real networks | Phase IX, v4.7 acceptance | Checklist exists in `V47_REAL_IPHONE_ACCEPTANCE.md`; v5 version comes in Phase IX. |
| B-06 | Final approval to submit and to release (manual release) | Creator retains final authority | Public release | — |
| B-07 | Commercial-rights confirmation for generated artwork | The creator supplied the generated source paintings in `art/sources/`; only they know the tool and its terms. Copyright protection for AI-generated images is limited and depends on human authorship; this is a question for the creator and, if needed, a lawyer (not legal advice). | App Store submission (Phase VII.3 audit) | Inventory started in `DEVELOPMENT_CHECKPOINT.md`. |

## Developer blockers

| ID | Blocker | Impact | Plan |
|---|---|---|---|
| DB-01 | **Cosmetic artwork volume.** The roadmap requires ≥118 original cosmetics (24 card backs, 30 alternate card arts, 8 battlefields, 20 portraits, 24 frames, 12 effects) in the established painted style. The existing painted pipeline starts from creator-supplied generated source sheets; the creator has repeatedly rejected code-drawn or geometric placeholder art. | Phase III cannot be completed to the creator's standard by code-drawn art alone. | Decision needed from the creator on the art source (see `HANDOFF.md`, "Decisions needed"). Meanwhile build the cosmetic system, manifests and pipeline with clearly labelled placeholder slots that never ship. |
| DB-02 | No macOS or Xcode in the developer sandbox, and no package installs (`npm install` is blocked there). | Native project generation and compilation cannot run locally. | Use GitHub-hosted macOS runners (free for this public repo) to generate the Capacitor project and compile unsigned. Results are read back through the GitHub API. |
| DB-03 | Live WebRTC tests cannot reach `esm.run` or public relays from the developer sandbox. | `v472_rtc_browser_qa`, cross-runner smoke cannot run locally. | Run them in GitHub Actions (they passed there on 2026-11-06); fixing D-001 removes the CDN part. |
