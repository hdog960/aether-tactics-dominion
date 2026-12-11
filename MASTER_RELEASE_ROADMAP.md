# AETHER TACTICS: DOMINION
# VERSION 5.0 — THE ROAD TO RELEASE
## Official Master Development Roadmap

**Developer:** Codex  
**Authority:** Creator-approved master assignment  
**Repository:** https://github.com/hdog960/aether-tactics-dominion  
**Existing playable game:** https://hdog960.github.io/aether-tactics-dominion/  
**Starting milestone:** v4.7.2 production source / v4.7.3 multiplayer QA  
**Target milestone:** Version 5.0 App Store Release Candidate  
**Business model:** Free-to-play  
**Assignment type:** Comprehensive development, integration, qualification and finalization

---

## 1. PRIMARY DIRECTIVE

Take complete responsibility for finishing Aether Tactics: Dominion and preparing it for commercial release on the Apple App Store. This assignment authorizes development beyond the previous mandatory v4.7 stopping point.

Dominion must become a polished, reliable, commercially viable, free-to-play tactical fantasy card game capable of generating revenue through optional advertisements, cosmetic purchases, monthly seasonal passes and a Founder's Collection. The creator must not need to commission another major development roadmap before submitting the game to the App Store.

**Maximum-completion directive:** Take this project as far as absolutely possible before requesting creator involvement. Complete all implementation, content creation, integration, migration, automated qualification, build preparation, submission assets, and documentation that can be performed with the available authorized environment. Do not stop merely because an Apple account, signing credential, ad account or physical device is unavailable. Continue all independent work, use appropriate isolated test environments, and prepare every prerequisite for the blocked operation. Where authorized macOS CI or an existing signing environment is available, use it; otherwise provide an exact build and signing handoff. Do not purchase services, enter financial agreements, use unauthorized credentials, or bypass security requirements. Distinguish actual implementation, simulated testing, native compilation, sandbox testing, signed distribution and physical-device acceptance. Never present a simulated result as a real result.

The creator and a friend will personally perform the final physical two-iPhone multiplayer acceptance test after Codex has completed implementation and comprehensive internal debugging. Do not fabricate physical-device test results. Do not publish the game publicly to the App Store without explicit creator approval.

This is a development assignment, not a request to merely write another development plan. Execute it, maintain evidence, commit work, and preserve resumability across Codex sessions.

## 2. PERMANENT GAME PRINCIPLES

1. Dominion must remain free to download.
2. All 60 gameplay cards must be obtainable without spending money.
3. All existing campaign missions, bosses and gameplay modes must remain accessible without purchases.
4. No pay-to-win mechanics. Spending money must not increase competitive power.
5. No mandatory advertisements.
6. No advertisements interrupting battles.
7. No paid randomized loot boxes.
8. No exclusive paid gameplay abilities.
9. No competitive advantages from purchased cosmetics.
10. Preserve the established illustrated fantasy aesthetic.
11. Preserve existing player progression and saves wherever technically possible.
12. Never erase player data as a solution to a technical problem.
13. Never introduce deceptive purchase interfaces or artificial purchase pressure.
14. Avoid unnecessary recurring operating expenses.
15. Do not purchase services, enroll in paid programs or activate billable infrastructure without creator approval.
16. Do not unnecessarily expand the core game beyond the approved scope.
17. Prioritize quality, stability, accessibility and completion over additional feature growth.
18. No unresolved release-blocking defects may be knowingly shipped.

---

# PHASE I — PROJECT RECOVERY AND PRESERVATION

**Weight: 5%**

## 1.1 Repository discovery

Begin by examining the entire existing repository and authenticating the actual current development state. Mandatory reading:

- README.md
- CLAUDE_HANDOFF.md
- DOMINION_ROADMAP.md
- V47_REAL_IPHONE_ACCEPTANCE.md
- V473_REMOTE_CARD_PLAY_QA.md
- V472_PEER_HANDSHAKE_AND_RTC_QA.md
- V471_LOST_ACK_RECOVERY_QA.md
- V470_PRIVATE_DUEL_RELIABILITY.md
- V464_CHRONICLE_RELEASE_AND_QA.md
- All relevant historical development and QA documentation, GitHub Actions workflows and test modules.

Use the actual repository as the source of truth if its state has advanced beyond this roadmap.

## 1.2 Establish baseline

Record the current branch and exact commit SHA; production entrypoints; engine and renderer authority; deployment configuration; complete card catalogue; campaign encounters; gameplay systems; art and animation inventories; save schemas and storage keys; automated test coverage; existing defects and incomplete requirements; third-party libraries and licenses; and native iOS packaging status.

## 1.3 Preserve existing game

Protect the following established content:

- 60 playable cards; eight preset 24-card decks; three custom deck loadouts.
- Four illustrated world regions; twelve story missions; three Crown Trials; seven signature boss encounters; thirty campaign preparation choices.
- Forge and card upgrades; commander XP and progression.
- Rift Gauntlet; three Rift Paths; Rift Flux; Rift Chronicle.
- Card Masteries; six career contracts; private multiplayer duels.

Preserve the existing player data keys:

- `aether-dominion-profile-v21`
- `aether-dominion-v04`
- `aether-dominion-deck-v20`
- `aether-dominion-loadouts-v452`

Use additive, versioned, backward-compatible migrations when required. Do not assume Safari PWA storage can automatically transfer into a native iOS application. Provide an explicit, tested save export/import pathway for existing players where feasible. Paid entitlements must never be granted through an ordinary save import.

Maintain the existing playable PWA independently from the native application. Preserve current runtime authority and required production/QA parity, including engine and scene mirrors where applicable.

## 1.4 Development continuity

Create and maintain:

- MASTER_RELEASE_ROADMAP.md
- DEVELOPMENT_CHECKPOINT.md
- RELEASE_PROGRESS.json
- DEFECT_REGISTER.md
- QA_EVIDENCE.md
- RELEASE_BLOCKERS.md
- HANDOFF.md

Each development checkpoint must contain exact completed work, remaining work, test outcomes, commit references, current blockers and the next executable assignment. A fresh Codex conversation must be capable of resuming development without relying on the previous conversation. Separate owner-controlled gates from executable developer tasks. Do not allow an owner-controlled gate to block unrelated work.

---

# PHASE II — CORE GAME FINALIZATION

**Weight: 10%**

## 2.1 Complete existing v4.7 work

Inspect all remaining multiplayer reliability requirements. Preserve and strengthen host-authoritative combat, deck handshake reliability, immutable active-match decks, action sequence validation, duplicate action prevention, snapshot synchronization, lost acknowledgment recovery, guest reconnection, Safari foreground recovery, safe disconnect handling and stale session rejection.

Complete all reasonable automated multiplayer qualification before the final creator playtest. Ensure players receive clear connection, waiting, reconnecting, timeout and match-abandonment feedback. Test actual remote card actions, movement, attacks, spells, sacrifices, targeting and match completion, rather than only turn exchange.

Do not claim universal carrier or network compatibility based solely on browser simulation. If reliable connectivity requires TURN infrastructure, document the minimum necessary implementation, security requirements and expected costs. Do not embed permanent credentials in the client. Ranked matchmaking and public competitive ladders are outside this assignment.

## 2.2 Combat polish

Review every playable card for correct costs, targeting, movement, damage calculations, healing and shield limits, status interactions, ritual sacrifices, creature abilities, spell effects, death and defeat resolution, turn transitions, and victory and defeat conditions. Resolve actual defects without unnecessarily rewriting the combat system.

## 2.3 Campaign qualification

Review all fifteen encounters, including the three Crown Trials. Verify mission unlocks, encounter objectives, story scenes, preparation doctrines, reinforcements, environmental hazards, boss phases, victory and defeat rewards, replay behavior, save/resume and reward duplication protection. Ensure difficulty is intentional rather than the result of broken mechanics.

## 2.4 New-player experience

Develop a concise, replayable onboarding experience covering battlefield movement, Aeth generation, summoning, attacking, casting spells, spring control, terrain advantages, deck building, commander progression, Forge upgrades and campaign navigation. Do not introduce purchase prompts into the initial tutorial. Players must understand and enjoy Dominion before being presented with monetization.

## 2.5 Mobile usability

Resolve clipped text, small touch targets, accidental double taps, unwanted scrolling, safe-area and gesture conflicts, unresponsive controls, broken modal windows, unclear combat feedback, excessive loading times and inconsistent screen navigation. Preserve the existing detailed fantasy art direction.

---

# PHASE III — THE DOMINION MARKETPLACE

**Weight: 15%**

## 3.1 Cosmetic architecture

Develop a unified cosmetic system supporting ownership, unlock conditions, purchase entitlements, previews, equipping, unequipping, default appearances, purchase restoration, categories, bundles, seasonal rewards, offline access to previously verified permanent purchases, and versioned cosmetic manifests. Cosmetics must be completely independent from gameplay statistics and battle legality.

## 3.2 Launch cosmetic targets

| Cosmetic category | Minimum target |
|---|---:|
| Card backs | 24 |
| Alternate card appearances | 30 |
| Battlefield themes | 8 |
| Commander portraits | 20 |
| Profile frames | 24 |
| Combat effects | 12 |
| **Total** | **118** |

These are minimum launch catalogue targets. Seasonal content must be distributed meaningfully across the catalogue. Do not count identical recolors or trivial duplicates as substantial original content. Include appropriate free earnable cosmetics as well as premium cosmetics. Include any additional banners, titles and emblems needed for the approved seasonal and Founder rewards.

## 3.3 Card backs

Develop ornate fantasy card backs representing Dominion's regions, magical factions, creatures, materials and celestial themes. Support animated premium card backs where performance permits. Every design must remain readable, visually distinct and compatible with the existing interface.

Suggested price range: $0.99–$2.99.

## 3.4 Alternate card appearances

Develop at least thirty alternate appearances for existing cards. Creature cosmetics must preserve recognizable character identity and include corresponding battlefield appearances where appropriate. Spells must remain identifiable and must not obscure gameplay effects.

Suggested price range: $1.99–$4.99.

## 3.5 Battlefield themes

Create eight visually distinctive battlefield environments. Suggested themes:

1. Celestial Citadel.
2. Frozen Bastion.
3. Emerald Sanctuary.
4. Ashen Wastes.
5. Sunken Kingdom.
6. Hollow Realm.
7. Royal Dominion.
8. Astral Frontier.

These are cosmetic environments only. No battlefield purchase may alter tile coordinates, movement distances, elevation, cover, collision, line of sight, hazard identification or gameplay mechanics.

Suggested price range: $3.99–$6.99.

## 3.6 Commander customization

Create portraits, frames, banners, titles and emblems. Allow players to customize their commander identity without modifying gameplay strength.

Suggested individual prices: $0.99–$2.99.

## 3.7 Premium combat effects

Develop alternative summoning effects, spell effects, creature arrival animations, defeat effects and victory animations. Effects must not obscure essential tactical information or increase input latency.

Suggested price range: $1.99–$3.99.

## 3.8 Marketplace interface

Create a dedicated, polished Dominion Marketplace with featured collections, cosmetic categories, seasonal offerings, owned items, bundles, previews, purchase confirmation, equip controls, Restore Purchases, clear pricing and an ownership reference or purchase history where supported. Use localized prices returned by StoreKit rather than hardcoded production prices. Display purchases honestly. Never imply that free gameplay requires premium content.

## 3.9 Founder's Collection

Create a permanent one-time purchase priced at approximately $9.99. Contents:

- Founder commander title.
- Golden animated card back.
- Three exclusive alternate card appearances.
- Royal battlefield theme.
- Founder profile frame.
- Unique victory animation.

All benefits must be cosmetic. Owned Founder items must remain permanently available to their legitimate purchaser, subject to verified refunds or revocations. Prevent duplicate charges for already-owned permanent products.

---

# PHASE IV — THE DOMINION CHRONICLE

**Weight: 20%**

## 4.1 Seasonal progression

Develop a comprehensive recurring monthly seasonal system named **The Dominion Chronicle**. Each season must include a unique identity, illustrated banner, thirty progression tiers, free reward track, premium cosmetic reward track, daily challenges, weekly challenges, seasonal objectives, progress tracking, reward claim interface, end-date information and historical season records.

Premium season access should initially be approximately $4.99 per season as a manually purchased product, not an automatic recurring subscription. No unexpected recurring charges.

## 4.2 Twelve launch seasons

Prepare all twelve seasons before release.

| Calendar month | Season |
|---|---|
| January | The Frozen Dominion |
| February | The Crimson Covenant |
| March | Awakening of the Ancients |
| April | The Emerald Rebellion |
| May | War of the Celestials |
| June | The Eternal Inferno |
| July | The Sunken Kingdom |
| August | Rise of the Stormlords |
| September | The Hollow Crusade |
| October | Reign of the Forgotten |
| November | The Gilded Empire |
| December | The Astral Reckoning |

Create 360 fully configured progression tiers across the twelve seasons, each with free and premium reward track definitions. Each season must have thematic rewards and a meaningful visual identity.

## 4.3 Free progression

The free seasonal track may provide gold, commander XP, existing earnable cards, basic cosmetics, commander titles and cosmetic progression rewards. Free players must have a rewarding experience even if they never make a purchase.

## 4.4 Premium progression

The premium track should award premium card backs, alternate artwork, battlefield cosmetics, portraits, frames, banners, titles and combat effects. Premium rewards must not increase gameplay power. Purchasing premium access after progressing through a season must correctly unlock the premium rewards associated with already-completed tiers.

## 4.5 Challenge generation

Create a substantial reusable challenge library containing at least 50 daily challenge templates, 30 weekly challenge templates, 12 season-specific challenge collections, multiple difficulty categories, objective variation rules, progress verification and anti-duplication protections.

Challenges may involve completing campaign missions, winning solo battles, completing Gauntlets, controlling springs, summoning creatures, casting spells, using different cards, completing mastery milestones and achieving tactical objectives.

Challenges must not force purchases, advertisements or multiplayer participation. Avoid challenges requiring cards or missions unavailable to the player.

## 4.6 Automatic scheduling

Build an automated seasonal calendar. Season changes must occur without requiring the creator to manually update the game each month, activate new challenges, reset progression, distribute rewards, upload prepared artwork or publish a new App Store build solely to rotate prepared content.

Use trusted time and persisted cycle identifiers for reward eligibility. Handle month and year transitions, leap years, time zones, clock manipulation, offline play, interrupted sessions, missed reward claims, duplicate claims, returning players and reinstallation. Do not rely exclusively on the user's editable device clock for financially relevant decisions. Provide an offline fallback that preserves gameplay without granting fraudulent seasonal entitlements.

## 4.7 Season expiration and ownership

Purchased or earned cosmetics must not expire. Provide a clear policy for completed but unclaimed rewards and purchased unfinished seasonal tracks. Prefer an archived completion pathway for purchased seasons so players do not lose paid content solely because a calendar month ends.

Confirm the appropriate StoreKit product structure before implementing seasonal purchases. Do not reuse the same permanent product identifier for different entitlements.

## 4.8 Long-term operation

Allow the twelve prepared seasons to rotate or return automatically after the initial year, using explicitly documented rules. Returning seasons must preserve existing cosmetic ownership, avoid duplicate permanent purchases and clearly indicate previously earned rewards. Create a simple documented process for adding future seasons without rewriting the engine. Prepare an owner-facing seasonal calendar and content catalogue. The creator should not have to actively operate monthly events after launch.

---

# PHASE V — OPTIONAL REWARDED ADVERTISEMENTS

**Weight: 10%**

## 5.1 Advertising rules

Dominion must never contain forced interstitial advertisements, battle interruptions, advertisements between ordinary screens, persistent banners, advertisements during multiplayer, advertisements required to access core gameplay or misleading advertisement buttons. All advertisements must be voluntarily initiated.

## 5.2 Launch reward opportunities

| Advertisement opportunity | Initial reward |
|---|---|
| Daily bonus | 50 gold |
| Solo victory bonus | 50% additional earned gold |
| Cosmetic progression | Cosmetic progression points |
| Forge bonus | 25 commander XP |
| Daily reward chest | Fixed or clearly described bounded earnable rewards |

These values are starting balance targets. Adjust only when justified by documented economy testing. The combined limit should initially be five completed rewarded advertisements per player per day. Keep rewards outside competitive multiplayer advantages.

## 5.3 Advertisement integration

Select a reputable iOS rewarded-advertisement SDK that supports the chosen native architecture. Prioritize reliable rewarded callbacks, privacy compliance, age-appropriate advertisements, nonpersonalized availability, test advertisement support, reasonable integration costs and minimal effect on performance.

Document the selected provider and actual terms. Do not activate production placements using unauthorized accounts or credentials.

## 5.4 Reward security

Grant rewards only after authenticated or appropriately validated completion. Prevent duplicate rewards, fake client callbacks, rewards from abandoned or failed advertisements, repeated claims after restarts, manipulated daily limits and replayed reward events. Use server-side verification where supported and necessary. Keep reward grants idempotent.

## 5.5 Graceful failures

If advertisements are unavailable, the game must remain fully playable. The player must not lose existing rewards. Explain unavailability, avoid infinite loading or broken buttons, and do not depend on tracking permission. The PWA must not display fake advertisements or grant simulated rewards as though a real advertisement was completed.

---

# PHASE VI — NATIVE IOS APPLICATION AND COMMERCIAL INFRASTRUCTURE

**Weight: 10%**

## 6.1 Native architecture

Dominion currently exists as an HTML/CSS/JavaScript PWA. Evaluate a maintainable iOS architecture capable of preserving the established game. Consider a suitable native container, Capacitor or another justified approach with access to StoreKit, native advertising SDKs, application lifecycle events, secure storage, native networking where needed, crash diagnostics, audio management, application signing and App Store distribution.

Avoid rewriting the entire game unless demonstrably necessary. Bundle essential game code and assets locally so the application is a complete game rather than simply a remote website shortcut. Maintain the separate GitHub Pages build.

## 6.2 StoreKit integration

Implement actual Apple in-app purchase functionality supporting product catalogue retrieval, localized pricing, purchase initiation, verified transactions, interrupted purchases, pending purchases, canceled purchases, failed purchases, restoration, transaction reconciliation, refunds and revocations, previously purchased items, reinstallation and application restarts during purchases.

Use production-appropriate StoreKit APIs and verification. Never accept an unverified client flag as proof of purchase. Mock purchases may exist only inside explicitly isolated development environments. Prepare StoreKit local testing configuration and automated entitlement tests before creator-controlled account setup.

## 6.3 Entitlement persistence

Separate permanent cosmetic ownership from ordinary game saves. A legitimate player must be able to restore eligible purchases after reinstalling the application. Prevent modified local save files from granting premium ownership. Maintain a secure, idempotent entitlement ledger.

Implement a minimal backend if necessary for reliable seasonal entitlement management, trusted time and advertisement verification. Document every backend dependency, expected recurring cost, security requirement and free-tier limitation. Do not require unnecessary player accounts. If account creation is introduced, implement applicable account deletion and privacy requirements.

## 6.4 Privacy and diagnostics

Implement privacy-conscious crash and performance reporting. Collect only information necessary for operating and improving Dominion. Potential events include launch failure, unexpected termination, battle errors, purchase failures, advertisement failures, seasonal reward failures, network disconnections and performance issues. Do not collect private player information unnecessarily. Never log payment credentials, authentication tokens or other secrets.

## 6.5 Financial configuration

Prepare documented instructions for the creator to configure Apple Developer Program enrollment, paid applications agreement, tax information, banking information, in-app purchase products, advertisement provider account and payment details, and App Store Small Business Program enrollment if eligible.

Prepare all product identifiers, display names, descriptions, required metadata, test configurations and account-independent infrastructure in advance. Do not fabricate account enrollment, completed agreements or financial activation. Never enter financial agreements on the creator's behalf without permission.

---

# PHASE VII — APP STORE PREPARATION

**Weight: 10%**

## 7.1 Application build

Prepare the native iOS project for distribution. Include the Version 5.0 release candidate, application identifier, release build settings, application icon, launch screen, orientation configuration, safe-area support, required entitlements, appropriate permission descriptions, privacy manifests, native dependency documentation and reproducible build instructions.

Use Apple's currently required Xcode version, SDK and deployment target at implementation time. Do not assume Windows or Linux can independently produce a fully signed iOS release. Where macOS, Apple credentials or physical devices are necessary, clearly document the remaining handoff. Execute any available authorized native compilation, simulator testing and unsigned validation before handing off signing-dependent tasks.

## 7.2 App Store listing

Prepare complete submission assets: application name, subtitle, promotional text, full description, keywords, primary and secondary category recommendations, app icon, required device screenshots, optional preview video plan, support URL, privacy policy URL, copyright information, age-rating questionnaire guidance and App Review notes.

Use actual game screenshots. Do not present cosmetic concepts or unimplemented functionality as actual gameplay.

## 7.3 Legal and privacy preparation

Prepare accurate privacy policy, terms of use if necessary, support information, advertisement disclosures, in-app purchase disclosures, refund and restoration information, data collection and retention documentation, account deletion if applicable and third-party service documentation.

Audit commercial usage rights for artwork, audio, fonts, libraries and other assets. Identify materials lacking adequate commercial usage rights and resolve or explicitly flag release blockers. If tracking is performed, implement applicable App Tracking Transparency requirements. Denying tracking must not prevent ordinary gameplay.

Verify current official Apple App Review Guidelines, StoreKit requirements, privacy disclosures, SDK requirements, age ratings and advertising rules at implementation time. Complete documentation according to actual implementation, not generic assumptions.

## 7.4 App Store Connect readiness

Prepare the complete product identifier catalogue, suggested pricing, purchase descriptions, review screenshots, seasonal purchase structure, Founder product configuration, TestFlight instructions, reviewer access instructions, sandbox testing procedure and release instructions. Ensure reviewers can access functionality, including an appropriate way to evaluate private multiplayer and in-app purchases. Configure manual release rather than automatic public publication.

---

# PHASE VIII — THE GREAT DEBUGGING

**Weight: 15%**

## MANDATORY FULL-GAME QUALITY ASSURANCE

This phase is not optional. The creator has explicitly instructed that Dominion must not be released as a broken game. Do not finish development immediately after implementing monetization. Conduct a comprehensive debugging and qualification campaign after all approved features are integrated. Create a dedicated release-candidate testing branch and maintain a detailed defect ledger.

## 8.1 Full repository audit

Review production source, historical source authority, native application code, cosmetics, seasons, advertisements, purchase verification, saves and migration, networking, build configuration, third-party dependencies, service worker and asset references.

Identify dead production code, duplicate event handlers, memory leaks, unhandled exceptions, race conditions, invalid states, missing assets, broken references, exposed credentials, vulnerable dependencies and incorrect release configuration. Do not remove historical or protected source files without justification.

## 8.2 Gameplay regression suite

| Test category | Minimum target |
|---|---:|
| Playable card rule coverage | 60/60 |
| Campaign encounters | 15/15 |
| Campaign preparation choices | 30/30 |
| Signature boss mechanics | 7/7 |
| Preset deck validation | 8/8 |
| Custom deck slot validation | 3/3 |
| Career contracts | 6/6 |
| Mastery card coverage | 60/60 |
| Rift Path and Flux combinations | 6/6 |
| Automated seeded solo battles | 1,000+ |

Simulations must exercise varied cards, decks, spells, creature abilities, objectives, ranks and difficulty conditions. Record reproducible seeds for failures. Zero unexplained invalid battle states. Do not treat a test count as sufficient if meaningful gameplay pathways remain uncovered.

## 8.3 Cosmetic qualification

Validate every launch cosmetic: ownership enforcement, correct artwork and battlefield appearance, animation bounds, equipping and unequipping, persistence after reload, restoration, missing asset recovery, competitive neutrality, readability and performance. Test mixed cosmetic combinations and meaningful category interactions. Confirm that no cosmetic changes authoritative gameplay state.

## 8.4 Seasonal qualification

Test all twelve seasons and 360 progression tiers. Simulate every month transition, December-to-January, leap-year February, time-zone changes, daylight-saving changes, clock manipulation, offline progression, returning after several months, purchased season access, premium purchase after partial completion, duplicate claims, archived completion and returning seasons in subsequent years.

Run at least 1,000 simulated seasonal state transitions with reproducible conditions. No duplicate premium entitlement grants, duplicate seasonal rewards or unintended destruction of earned cosmetics.

## 8.5 Purchase qualification

Use StoreKit testing and Apple sandbox environments. Test every product class and validate all identifiers. Cover successful, canceled, pending, failed and interrupted purchases; termination during purchase; duplicate transaction; verification failure; restoration; reinstallation; refund; revocation; offline startup; already-owned product; and incorrect product configuration.

No unintended duplicate charges, false entitlement grants or lost permanent purchases. If actual Apple sandbox testing cannot occur until account configuration, preserve a mandatory pending acceptance gate. Complete all local StoreKit tests and other independent verification first.

## 8.6 Advertisement qualification

Use test advertisements, never production advertisements for automated testing. Verify successful reward, duplicate callback, skipped or closed-early advertisements, load failure, unavailability, network loss, backgrounding, termination, daily cap and reset, tracking denied and invalid reward events. Confirm advertisements cannot interrupt combat or become necessary for gameplay.

## 8.7 Save integrity qualification

Test fresh installation, existing save migration, older supported save versions, interrupted and corrupted saves, missing fields, unexpected values, export/import, termination, reinstallation, offline progression, full storage and duplicate reward attempts. Create recovery mechanisms that preserve valid data whenever possible. Do not silently overwrite a damaged save with a blank profile.

## 8.8 Performance and stability qualification

Test representative supported device sizes and hardware capability levels. Measure cold and warm startup, menu navigation, battle frame pacing, touch response, memory consumption, asset loading, background recovery, repeated battles, long-running sessions, and thermal and battery behavior on available physical devices.

Initial performance goals: responsive touch controls; smooth animations targeting 60 FPS on capable devices and stable playable performance on lower-supported devices; no persistent memory growth during repeated battles; no unexplained termination, sustained freezes or missing critical assets. Establish and document hardware-specific thresholds rather than claiming unmeasured performance.

## 8.9 Multiplayer fault injection

Conduct extensive automated multiplayer testing, with a minimum target of 100 reproducible automated or simulated network scenarios. Cover connection initiation, host and guest behavior, actual card actions, spells, attacks, movement, match completion, duplicate/lost/delayed/reordered messages, reconnection, guest reload, host interruption, network switching, invalid peer actions, malformed commands, mismatched versions, session abandonment and stale callbacks.

Do not weaken existing tests to obtain passing results. Maintain the prior remote-host WebRTC regression gate. Actual physical two-iPhone qualification remains reserved for the creator and friend in Phase IX.

## 8.10 Security audit

Review purchase entitlement forgery, advertisement reward manipulation, save tampering, seasonal time manipulation, multiplayer command validation, cross-site scripting, unsafe native bridge messages, untrusted input handling, secret exposure, dependency vulnerabilities, backend abuse and excessive request generation.

The current private-duel host-authoritative design is not equivalent to server-authoritative competitive anti-cheat. Document that limitation honestly. Do not introduce ranked competitive modes without a separately approved security design.

## 8.11 Defect severity

- **P0 — Critical:** application cannot launch, permanent player data loss, security compromise, erroneous charging, widespread corruption or core game unavailable.
- **P1 — Major:** broken gameplay or purchases, unrecoverable reward loss, frequent crashes, broken progression or unusable multiplayer.
- **P2 — Moderate:** significant usability, performance, visual or noncritical functional defects.
- **P3 — Minor:** small cosmetic imperfections or low-impact presentation issues.

Release requirements: zero unresolved P0; zero unresolved P1; zero unresolved P2 affecting advertised functionality or reasonable usability; minor remaining imperfections documented for creator review; all mandatory automated release gates passing. Every significant fix must receive a regression test where feasible.

## 8.12 Independent final regression

After resolving defects:

1. Produce a clean release candidate.
2. Rebuild from a fresh checkout.
3. Run all required automated tests.
4. Repeat previously failing test cases.
5. Verify production configuration.
6. Confirm test-only features are disabled.
7. Verify save compatibility.
8. Verify purchase security.
9. Verify application assets.
10. Verify build reproducibility.

Perform at least two complete passing qualification runs against the final candidate where practical. Do not declare completion solely because compilation succeeds. Use independent review or a separate fresh-context QA pass where available. Any subsequent change affecting tested functionality must invalidate the affected evidence and trigger requalification.

## 8.13 Final debugging report

Publish `FINAL_QA_REPORT.md` containing exact tested commit, build version, test environments, total tests, passing/failing/skipped tests with reasons, defects discovered and resolved, remaining limitations, performance measurements, purchase qualification, advertisement qualification, save qualification, multiplayer qualification, physical device requirements and release recommendation.

Unsupported claims are prohibited. A test not performed must be marked NOT TESTED, not PASS.

---

# PHASE IX — THE FINAL CREATOR ACCEPTANCE

**Weight: 5%**

This phase is the final release gate. Codex must prepare everything possible for this phase and leave the creator only the tasks requiring their involvement, credentials, physical devices or explicit approval. Do not mark it complete prematurely.

## 9.1 TestFlight candidate

Prepare the final release candidate for TestFlight distribution wherever required Apple account access and signing environment are available. Provide clear installation and testing instructions. If account configuration or signing is unavailable, deliver the complete buildable project, exact build instructions and explicit pending TestFlight gate. Do not falsely claim a TestFlight build exists.

## 9.2 Creator and friend multiplayer test

The creator and a friend will personally perform physical two-iPhone testing. Provide an easy-to-follow checklist:

1. Both install or open the intended release candidate.
2. Player A creates a private duel.
3. Player B joins using the room code.
4. Both confirm correct decks.
5. Both summon creatures.
6. Both move creatures.
7. Both perform attacks.
8. Both cast spells.
9. Complete at least five full rounds.
10. Confirm synchronized battlefield states.
11. Background and reopen the application.
12. Disconnect and reconnect a guest.
13. Switch between Wi-Fi and cellular.
14. Finish a complete match.
15. Confirm identical winner and final state.
16. Exchange host and guest roles.
17. Complete another match across independent networks.
18. Verify existing progression and saves remain intact.

Use diagnostic logging the creator can easily export without exposing personal information. Include duplicate-tap and failed-command checks from `V47_REAL_IPHONE_ACCEPTANCE.md`. Any failure must be investigated, fixed and regression-tested. Repeat physical acceptance for affected functionality. Do not release with a failed multiplayer acceptance test.

## 9.3 Creator commercial acceptance

Provide a short final checklist covering cosmetic previews, equipping, test purchases, restoration, seasonal progression, rewarded advertisements, performance, save persistence and App Store listing approval. Use sandbox purchases rather than real financial transactions during qualification.

## 9.4 Final release approval

Only after all mandatory acceptance gates pass may Dominion be classified as App Store-ready. The creator retains final authority over public release.

---

# 10. RELEASE WEIGHTING

| Phase | Weight |
|---|---:|
| Repository audit and preservation | 5% |
| Core game finalization | 10% |
| Cosmetic marketplace | 15% |
| Dominion Chronicle | 20% |
| Rewarded advertisements | 10% |
| Native iOS and purchases | 10% |
| App Store preparation | 10% |
| Great Debugging | 15% |
| Final creator acceptance | 5% |
| **Total** | **100%** |

Progress must represent completed, verified deliverables. Do not award full phase credit for partially implemented or untested systems. Do not report 100% while any mandatory physical-device, account, commercial or release qualification gate remains open. Separately report the completion of all developer-executable work, so an owner-controlled blocker does not conceal development progress.

---

# 11. REQUIRED FINAL DELIVERABLES

1. Complete updated GitHub repository.
2. Finished Version 5.0 game source.
3. Native iOS application project.
4. Reproducible release build instructions.
5. Preserved playable PWA.
6. Complete cosmetic catalogue.
7. Twelve configured monthly seasons.
8. Automated seasonal scheduling.
9. Cosmetic marketplace.
10. StoreKit purchase implementation.
11. Purchase restoration.
12. Rewarded advertisement implementation.
13. Founder's Collection.
14. App Store listing package.
15. Privacy and support documentation.
16. Complete product identifier and pricing catalogue.
17. Apple account configuration instructions.
18. TestFlight candidate or documented pending signing/upload requirements.
19. Full QA and debugging report.
20. Final defect register.
21. Creator multiplayer acceptance checklist.
22. Release approval checklist.
23. Operating cost and dependency inventory.
24. Future maintenance instructions.
25. Complete development handoff.

Additionally, prepare a single owner-action checklist with each unavoidable pending action, the reason it requires the creator, exact setup instructions, necessary product identifiers or artifact paths, acceptance criteria and the remaining verification command or procedure. All independent implementation and testing must already be complete before this checklist becomes the final handoff.

---

# 12. LOW-MAINTENANCE OPERATION

Dominion must be capable of operating with minimal creator intervention. Automate seasonal changes, daily and weekly challenge rotation, seasonal reward tracking, cosmetic ownership, purchase restoration, advertisement rewards, reward duplication prevention, crash reporting and essential operational diagnostics.

Document unavoidable ongoing obligations, including Apple membership renewal, platform compliance updates, security updates, infrastructure costs and investigation of reported defects. Do not promise absolutely maintenance-free operation.

---

# 13. FINAL DEVELOPMENT FREEZE

Once all implementation work, automated debugging and applicable qualification gates are complete: **STOP.** Do not begin additional expansions, introduce new gameplay cards, start Version 5.1, add unsolicited gameplay modes or automatically submit or publish the application.

Provide the creator with one of two accurate outcomes:

**RELEASE CANDIDATE — AWAITING CREATOR ACCEPTANCE**

Use when development and available automated qualification are complete, but physical tests or owner-controlled account gates remain outstanding. Explicitly state the exact remaining work and evidence. This status is permissible only after all feasible independent developer work has been exhausted; it must not conceal unresolved developer-owned defects or missing deliverables.

**VERSION 5.0 — APP STORE RELEASE READY**

Use only after all mandatory development, debugging, commercial infrastructure and creator acceptance requirements are satisfied.

Freeze the completed candidate at an exact Git commit and release tag. Preserve all reports and test evidence. The creator must be able to put Dominion aside and return when ready to release it without needing another substantial development project. If platform requirements change during the freeze, document the need for a fresh compliance and regression check before submission.

---

# FINAL CREATOR DIRECTIVE

Aether Tactics: Dominion is to become a free, polished, fair, commercially sustainable mobile game.

Build its revenue around optional advertisements, beautiful cosmetics, recurring monthly seasonal content and meaningful player expression.

Finish what already exists. Protect the established game. Make every approved system work together. Debug the entire application. Never sacrifice reliability for apparent development progress.

Take development as far as absolutely possible before handing responsibility back to the creator. Leave only unavoidable owner-controlled account tasks, real-device acceptance, and final approval. Do not release a broken game.

Deliver a finished product worthy of being placed on the Apple App Store.
