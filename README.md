# PRECIOUS-MD V6.3 — Project Galaxy

**Beyond Human Technology.** A modular WhatsApp multi-device bot built with Node.js and Baileys. V6.3 refreshes the dashboard with an Aurora glass interface and improves status-read receipts. It retains V6.2 member-profile welcome cards and replacements for several Kyzz-backed utilities.

> Plugin commands depend on their configured providers, WhatsApp permissions, and third-party services. Static checks do not prove that every external service or command works live.

## Galaxy systems

- **NEURAL CORE — Intelligence:** existing chatbot and AI integrations (provider-dependent).
- **GALAXY ENGINE — Automation:** existing scheduled tasks, events, and automation plugins.
- **QUANTUM HUB — Plugins:** existing modular plugin system and hot reload.
- **DEFENSE MATRIX — Security:** owner/admin command checks, duplicate message suppression, rate limiting, dashboard auth/session protection, permission overrides, and audit records.

## V6.1 group and DM features retained in V6.2

- `.afk [reason]` marks the caller away from either a DM or group. Mentions in groups receive a rate-limited AFK notice. A normal message or `.back` clears the status.
- `.groupactivity [all|today|week]` shows the ten most active members in the current group. Daily totals are retained for 14 days. Short-range history starts accumulating after this update. `.grouprank` and `.topchat` are aliases.
- `.feedback <message>` sends a private suggestion to the configured owner. `.feedbackreply <number> <message>` lets only the owner reply privately. Feedback is limited to 1,500 characters and a 60-second sender cooldown.

These patterns—member ranks and group moderation in particular—also appear in other published Baileys bot projects. Baileys documents group operations and message events, but it is an unofficial WhatsApp Web protocol client; use the account responsibly and avoid bulk or unsolicited messaging. [Baileys documentation](https://baileys.wiki/) [Example Baileys bot feature list](https://github.com/jacktheboss220/WhatsAppBotMultiDevice)

## V6.3 dashboard and status update

- The dashboard uses a responsive Aurora glass design with clearer navigation, consistent cards and controls, and updated status controls. The served dashboard is `public/index.html`; `index.html` is kept in sync.
- Status views now try the alternate phone-number participant JID first, then the original participant and resolved poster JID. The handler waits 350 ms for a removal update before sending a receipt. Status viewing still requires an authenticated, connected WhatsApp session.

## V6.2 welcome and API changes

- New group welcomes render a local profile card using the joining member’s WhatsApp profile image when available. The card includes their name, group name, group description, and member count. If the profile picture is unavailable, the card uses initials. Welcome templates now support `{name}`, `{number}`, `{bio}`, and `{description}` as well as the previous `{user}`, `{group}`, and `{count}` tokens.
- Automatic status view and reaction default to ON. The status view receipt now tries both participant JID variants. Use `.statusview on|off` and `.statusreact on|off` as the owner. Baileys status events still require a working authenticated WhatsApp session.
- `.currency` and `.kurs` use a keyless public exchange-rate service. `.crypto` shows Coinbase spot conversion rates. `.cekip` / `.whoisip` use ipwho.is. `.qrcode` / `.qr` and `.hasher` now run locally.
- Direct requests to the Kyzz status page, docs, and a sample API endpoint returned HTTP 502 in the build environment. No working replacement was found for 57 other Kyzz-dependent plugins. Their source is preserved under `disabled-plugins/kyzz-api/` but is not loaded as bot commands. Their command names and files are listed in `V6.2-UPGRADE-REPORT.json`.

## Requirements and install

- Node.js 20 or newer, npm, FFmpeg for media operations, and a WhatsApp account.

```bash
git clone https://github.com/watson-dev1/PRECIOUS-MD.git
cd PRECIOUS-MD
npm install
cp .env.example .env
```

Set `OWNER_NUMBER` in `.env` to the owner WhatsApp number (digits including country code). Keep `.env` and session credentials private. Set `PANEL_PASSWORD` through the host environment, or create a dashboard password at first login.

```bash
npm start
npm test
```

## Security controls

- **Duplicate detection:** existing bounded, five-minute WhatsApp message-ID cache rejects already-processed events and old messages; the feature is retained in V6.
- **Owner authentication:** owner-only plugin declarations remain in force. Dashboard authentication uses a configured `PANEL_PASSWORD` or a bcrypt-hashed first-run password.
- **Permission management:** authenticated dashboard → **Alien Security**. Add a command override to require `admin` or `owner`. Overrides only raise (never lower) the minimum required by that plugin’s source declaration. Existing group/private and bot-admin restrictions still apply. Rules persist in `database/permissions.json`.
- **Rate limiting:** sender burst protection and per-command cooldowns remain enabled by default. In-memory maps are pruned and bounded. The existing owner bypass is preserved.
- **Session protection:** dashboard bearer sessions have a 30-minute idle timeout, a 12-hour absolute limit, and a maximum of five active sessions. Dashboard password login retains its failed-attempt lockout.
- **Audit logs:** dashboard authentication events, command executions/denials, and permission changes are appended to `database/security-audit.jsonl` with masked WhatsApp identities. The dashboard displays recent audit events. Records are locally stored and bounded; this is not a remote tamper-proof logging service.

Never publish `.env`, `SESSION_ID`, `session/creds.json`, or any authentication files. Use HTTPS and a trusted host when exposing the dashboard. Rotate credentials if leaked. Database permission and audit files are runtime state and are excluded from Git.

## Project layout

- `index.js` — WhatsApp connection, message routing, dashboard API, session lifecycle.
- `config.js` — environment-backed bot and owner configuration.
- `plugins/` — active command plugins; 57 unsupported Kyzz-only plugins are preserved but inactive under `disabled-plugins/kyzz-api/`.
- `lib/` — shared helpers, events, plugin engine, rate limiter, security controls.
- `public/index.html` and `index.html` — dashboard assets/source.
- `database/` — runtime settings and security state (do not publish runtime contents).

## V6 validation and scope

`npm test` checks JavaScript syntax and JSON validity for the source tree. The original 437 V5 plugin files were retained; new features are added as separate modules or extensions to existing activity data. Third-party provider behavior, WhatsApp login, and every plugin’s live execution still require environment-specific integration tests; no such live tests are claimed in the included release report.

## Grok (xAI) integration

Set `XAI_API_KEY` (and optionally `XAI_MODEL`, `XAI_IMAGE_MODEL`) in `.env` or your host's environment. Commands: `.grok <question>` (keeps 30 min of per-chat memory), `.grokvision` (reply to an image), `.grokimagine <prompt>`, `.grokreset`, `.grokstatus`, and owner-only `.grokmodel <id>`. When a key is set, `.ask`, `.explain` and `.summarize` also use Grok and fall back to the previous free provider if Grok fails. Model ids and the image endpoint follow xAI's current docs and have not been tested live from this build.
