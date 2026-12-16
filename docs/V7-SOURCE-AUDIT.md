# PRECIOUS-MD V7 — Source Audit

## Input

- Uploaded archive: `PRECIOUS-MD-main.zip`
- Declared source release: V6.3.0
- Archive: 560 entries; 542 files; approximately 1.92 MB uncompressed
- Main runtime: `index.js`
- Plugin directory: `plugins/`
- Event directory: `lib/events/`
- Runtime requirement: Node.js >= 20

## Baseline validation

- `npm test`: PASS (JavaScript syntax and JSON parsing only)
- Dependencies installed in audit environment: NO
- Authenticated WhatsApp session test: NOT RUN
- Live network/API integration tests: NOT RUN

A passing `npm test` does not prove command correctness, dependency availability, WhatsApp protocol compatibility, or live automation delivery.

## Findings

1. Package version is 6.3.0 in the source; V7 work is marked alpha until release gates pass.
2. `@whiskeysockets/baileys` is an npm alias to `@itsliaaa/baileys@latest`. This is a compatibility and supply-chain risk; pin and validate a deliberate supported version before release.
3. The plugin cleanup report claims 437 flattened plugin files. The archive contains 440 `.js` files in `plugins/`. The four actual filenames not represented by the report are `afk.js`, `feedback.js`, `feedbackreply.js`, and `leaderboard.js`; the report lists `tofigura.js`, which is not present. Reconcile this manifest before further cleanup.
4. The plugin directory is flat (no nested category directories); it contains one non-JavaScript placeholder entry named `1`.
5. The project has dynamically loaded event handlers under `lib/events/`, including `scheduler.js`, `statuslistener.js`, `autoreact.js`, `chatbot.js`, and `welcomegoodbye.js`.
6. The scheduler currently polls every 20 seconds and processes reminders, group open/close schedules, birthdays, daily backups, and memory alerts. It uses an in-process `fired` set and JSON-backed reminder storage. Cross-restart idempotency and missed-run behavior need dedicated tests.
7. The status listener includes deduplication, delayed handling, retry logic, view/reaction flows, and optional status archiving. It depends on Baileys-specific message-key behavior and needs protocol regression tests against the chosen package.
8. `scripts/check.js` checks JavaScript syntax and JSON validity; it does not execute unit tests or verify live behavior.
9. `index.js` dynamically loads plugins and event handlers and watches files for reloads. V7 should test duplicate command registration, failed reload rollback, and handler cleanup.
10. The project contains `session/` and runtime database directories. These must be excluded from distributable builds unless they contain only safe placeholders.

## Immediate remediation priorities

- Reconcile the plugin inventory/report mismatch.
- Replace floating `latest` dependency resolution with a pinned, tested Baileys package/version.
- Add deterministic tests for scheduler persistence, duplicate event delivery, retries, timezone boundaries, and status message-key behavior.
- Introduce a persistent task registry with idempotency keys and bounded execution.
- Add explicit automation permissions, per-chat/user controls, rate limits, audit logs, and dry-run modes.
- Keep real authentication data out of source archives and backups.

## Alpha 2 implementation notes
- The V7 menu now derives its categories and command list from the active registry, and uses the existing `extractCommandFromMessage` button-ID path. The interactive menu is limited to three native-flow buttons to reduce rejection risk; text fallback remains in `lib/buttons.js`.
- Ping no longer claims a send duration is network round-trip latency. It reports message age when a timestamp is present and labels local diagnostic duration separately.
- The new `AutomationStore` is persistence/queue infrastructure only. It is not yet wired into `lib/events/scheduler.js`; no existing reminder, group schedule, or status automation has been switched over yet.
