# RunBook Co-Pilot — Slack Bot (WS-5)

Slack Bolt.js bot that brings the RunBook Co-Pilot query engine directly into incident channels. It exposes slash commands for common workflows, listens to mentions + DMs, and forwards prompts to the WS-3 query service.

## Features

- `/runbook` — Natural-language runbook lookup via `POST /query`
- `/incident` — "What changed" / timeline summaries via `POST /what-changed`
- `/postmortem` — Structured drafts via `POST /postmortem`
- Responds to `<@bot>` mentions in any channel with contextual answers
- Handles direct messages (IMs) for on-call side conversations
- Works with either Socket Mode (no public URL) or Events API + ngrok/public ingress

## Prerequisites

- Node.js 20+
- Access to the RunBook Co-Pilot WS-3 query engine (default `http://localhost:4000`)
- Slack workspace admin access to create/manage a custom app

## Setup

```bash
cd projects/runbook-copilot/slack-bot
cp .env.example .env
npm install
```

Fill in `.env` with your Slack credentials and WS-3 endpoint:

```env
SLACK_SIGNING_SECRET=xxx
SLACK_BOT_TOKEN=xoxb-...
SLACK_APP_TOKEN=xapp-...        # optional — required for Socket Mode
PORT=3000                       # used when running via Events API
WS3_BASE_URL=http://localhost:4000
WS3_TIMEOUT_MS=20000
```

### Slack app configuration

1. Create a new app at <https://api.slack.com/apps> (from scratch).
2. **Scopes** (Bot token): `app_mentions:read`, `commands`, `chat:write`, `im:history`, `im:write`
3. **Slash commands**
   - `/runbook` → Request URL `https://<YOUR_PUBLIC_URL>/slack/events`
   - `/incident` → same URL
   - `/postmortem` → same URL
4. **Event subscriptions** (if using Events API): enable, set Request URL to `/slack/events`, subscribe to `app_mention` and `message.im`.
5. **Socket Mode** (optional alternative): enable Socket Mode, create an App-Level token with `connections:write`, set `SLACK_APP_TOKEN` and you do **not** need a public URL or ngrok.
6. Install the app to your workspace and copy the bot token + signing secret.

### Local development workflow

#### Option A — Socket Mode (fastest)

```bash
SLACK_APP_TOKEN=xapp-... npm run dev
```

Bolt connects over WebSockets so no tunnel is required. Slash commands, mentions, and DMs all work automatically.

#### Option B — Events API + ngrok

```bash
npm run dev
ngrok http 3000
```

Point your Slack slash commands + event subscription URLs to the ngrok HTTPS endpoint (e.g. `https://abcd1234.ngrok.io/slack/events`). Keep the tunnel running while testing.

## Slash command behaviors

| Command | Payload → WS-3 | Usage examples |
| --- | --- | --- |
| `/runbook <question>` | `POST /query { question }` | `/runbook how do I rotate the Grafana API key?` |
| `/incident <question> [--from ISO] [--to ISO]` | `POST /what-changed { question, from?, to? }` | `/incident what changed in prod last night --from 2025-02-18T00:00Z --to 2025-02-19T09:00Z` |
| `/postmortem incident <name> [| context <details>]` | `POST /postmortem { incident, additionalContext }` | `/postmortem incident PD-224 api latency | context checkout service impact` |

Notes:
- `/incident` parser removes any `--from=` / `--to=` flags before sending the remaining text as `question`.
- `/postmortem` accepts `incident ... | context ...` or free-form text (`incident` becomes the first chunk, the rest becomes `additionalContext`).
- All slash command replies are ephemeral to the caller to avoid channel noise; forward interesting answers manually.

## Mention & DM handling

- `<@runbook-bot> how do I restart checkout?` → routes to `POST /query`
- Direct messages to the bot (IMs) also route to `/query`, allowing on-call engineers to get answers without leaving the incident bridge.
- Responses include answer text, confidence, and clickable source citations when available.

## WS-3 integration details

- All outbound calls flow through `WS3_BASE_URL` (default `http://localhost:4000`).
- Endpoints must match the Query Engine README:
  - `POST /query`
  - `POST /what-changed`
  - `POST /postmortem`
- Timeout is configurable via `WS3_TIMEOUT_MS` (default 20s).

## Running in production

1. Deploy the bot (e.g. Railway, Fly.io, AWS Fargate) with the same environment variables.
2. Use a stable HTTPS URL for Slack Events or keep Socket Mode enabled.
3. Point the bot to your hosted WS-3 service (e.g. `https://query-engine.internal:4000`).
4. Monitor logs — the Bolt app logs failed WS-3 requests and Slack errors to stdout.

## Scripts

- `npm run dev` — nodemon + live reload
- `npm start` — production start

---
MIT © RunBook Co-Pilot
