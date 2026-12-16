# PRECIOUS-MD V7 — PROJECT GALAXY

**Release track:** 7.0.0-alpha.1  
**Strategy:** Ultimate Galaxy; automation-first; rebuild the architecture while preserving verified behavior.

## Engineering principles

1. No feature is called complete until its behavior has automated tests and a documented manual verification path.
2. No WhatsApp session credentials, private keys, or real `.env` files are included in release archives or backups.
3. Automation must be opt-in or explicitly configured, permission-aware, rate-limited, observable, and safe to retry.
4. Destructive group actions require explicit authorization and must respect WhatsApp group-admin permissions.
5. Status features operate only on statuses visible to the authenticated account and respect the account's privacy/access boundaries.
6. Every scheduled task must have a stable ID, timezone-aware schedule, deduplication key, retry policy, and audit trail.
7. External APIs must have timeouts, bounded retries, response validation, and clear failure messages.
8. Existing features are migrated only after their current behavior and dependencies are understood.

## V7 phases

### Phase 0 — Source audit (current)
- Inspect the uploaded V6.3 source archive.
- Record project structure, plugin inventory, event handlers, dependency risks, and baseline test results.
- Do not alter or reuse live WhatsApp session data.

### Phase 1 — Automation foundation
- Define a single automation registry and typed task contracts.
- Add task lifecycle states: disabled, scheduled, running, succeeded, failed, cancelled.
- Add timezone-aware scheduling, persistent task storage, idempotency, bounded concurrency, and graceful shutdown.
- Add per-task permissions, allowlists, rate limits, audit events, and dry-run support.
- Migrate reminders and group schedules first; then status, welcome/goodbye, auto-replies, and moderation workflows.

### Phase 2 — Plugin platform
- Validate plugin metadata and command ownership.
- Detect duplicate aliases at runtime and fail safely instead of silently overriding handlers.
- Add plugin health state, dependency checks, reload rollback, and test fixtures.

### Phase 3 — Security and storage
- Centralize configuration validation and secrets handling.
- Introduce versioned database migrations, atomic writes, backup verification, and restore tests.
- Add permission tests and security event retention limits.

### Phase 4 — Operations and dashboard
- Expose real health, queue, task, plugin, and error metrics.
- Add authenticated dashboard actions with CSRF/session protections as applicable.
- Keep the dashboard read-only by default; require confirmation for high-impact actions.

### Phase 5 — Release qualification
- Unit, integration, regression, and compatibility tests.
- Manual QR authentication and real-device smoke tests by the owner.
- Verify reconnect behavior, duplicate event delivery, rate limits, backups, and recovery.

## Current non-goals

- No covert monitoring, message interception outside the bot account's authorized access, account takeover, or mass unsolicited messaging.
- No claim of live WhatsApp compatibility until tested against an authenticated account.
- No automatic migration of the user's live session into development builds.

## Phase 1 implementation checkpoint — Alpha 2 work
- Added `lib/engine/automation-store.js`: durable JSON task registry with atomic file replacement, idempotency keys, due-task claiming, bounded retries/backoff, cancellation, and restart recovery for tasks left in `running` state.
- Added automated tests for idempotency, persistence, task lifecycle, retry limits, and restart recovery.
- Reworked `.menu` / `.help` / `.commands` around the live plugin registry, V7 branding, category selection, complete command listing, and command IDs that route through the existing button-response parser.
- Upgraded `.ping` / `.speed` to report connection state, message age (not mislabeled as network round-trip), diagnostic duration, uptime, Node version, and process memory.
- These pieces are a foundation, not yet a live scheduler. Existing scheduler migration and WhatsApp session testing remain pending.
