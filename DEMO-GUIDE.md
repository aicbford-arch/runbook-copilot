# RunBook Co-Pilot Demo & Testing Guide

Last updated: 2026-02-21

This guide walks you through everything you need to reliably demo RunBook Co-Pilot to stakeholders: how to run the Next.js marketing experience locally, how to hit the live Railway APIs, what features are production-ready vs. placeholder, and a suggested storyline for showing it off.

---

## 1. Quick Start — Run the Next.js Frontend Locally

### Prerequisites
- Node.js 18+ (the repo is already using Node 18 via `.nvmrc`)
- npm 9+
- Repo cloned with the provided `.env.local`

### Steps
```bash
cd projects/runbook-copilot/app
npm install          # first run only
npm run dev          # serves http://localhost:3000 (Next.js 15.1.6)
```
When the server boots you should see:
```
▲ Next.js 15.1.6
- Local:        http://localhost:3000
- Network:      http://192.168.50.251:3000
- Environments: .env.local
```

Open http://localhost:3000 to preview the marketing site:
- **Hero**: badge announcing the private beta, headline "Close incidents with an AI co-pilot that knows your stack," CTA buttons for "Join the Waitlist" and "Preview the Demo."
- **Highlights**: cards for Runbook Search, Postmortem Generation, Incident Timelines with metric callouts.
- **Capabilities grid**: explains Incident-Aware Search, RAG-grounded fixes, unified timeline builder, etc.
- **Mock Screens + Testimonials + Pricing**: ready-made talking points for stakeholders.
- **Waitlist section** (id `#waitlist`): email + company inputs, success state confirmation, and supporting proof points.
- **/dashboard route**: lightweight internal dashboard preview with KPI cards and a placeholder "Connect your data sources" block — good for showing what an authenticated experience will look like.

### Optional: Prove the waitlist POST endpoint
1. With `npm run dev` running, execute:
   ```bash
   curl -s -X POST http://localhost:3000/api/waitlist \
     -H 'Content-Type: application/json' \
     -d '{"email":"demo+sub@test.com","company":"Demo Co"}'
   ```
2. Sample response (captured 2026-02-21):
   ```json
   {
     "success": true,
     "entry": {
       "email": "demo+sub@test.com",
       "company": "Demo Co",
       "createdAt": "2026-02-21T15:22:22.439Z"
     }
   }
   ```
3. Entries are persisted (deduped by email) in `projects/runbook-copilot/app/data/waitlist-submissions.json`, so you can show leads being captured between demos.

---

## 2. Live Railway APIs to Demo

Both services are already deployed on Railway, so you can demo the backend story without running extra processes locally.

### 2.1 Query Engine Service
- **Base URL:** `https://respectful-adaptation-production.up.railway.app`
- **Primary endpoints:**
  - `GET /health` — sanity check
  - `POST /query` — runbook + change-related Q&A
  - `POST /what-changed` — summarize code/config shifts over a window
  - `POST /postmortem` — generate a structured retro draft
- **Headers:** `Content-Type: application/json`
- **Auth:** none (private env already gated)

#### Sample commands & responses (captured 2026-02-21)
```bash
curl -s https://respectful-adaptation-production.up.railway.app/health
```
```json
{"status":"ok","service":"query-engine"}
```

```bash
curl -s -X POST https://respectful-adaptation-production.up.railway.app/query \
  -H 'Content-Type: application/json' \
  -d '{"question":"How do I rotate the Grafana API key?","topK":5}'
```
```json
{
  "answer": "I don't have enough information on how to rotate the Grafana API key based on the provided context.",
  "sources": [
    {"id":"chunk-1","type":"commit","score":0.31294036},
    {"id":"api-reference.md","path":"api-reference.md","score":0.27210146},
    {"id":"chunk-3","type":"commit","score":0.22676712},
    {"id":"deployment.md","path":"deployment.md","score":0.2235763},
    {"id":"chunk-5","type":"commit","score":0.17422208}
  ],
  "confidence": 0.07,
  "mode":"query"
}
```
> **Tip:** Answers improve when the question references runbooks that exist in the embedded corpus. If you get an "I don't have enough information" response, pivot to a higher-level question or highlight that additional runbooks can be ingested for richer answers.

```bash
curl -s -X POST https://respectful-adaptation-production.up.railway.app/what-changed \
  -H 'Content-Type: application/json' \
  -d '{"from":"2025-02-01T00:00:00Z","to":"2025-02-05T00:00:00Z","question":"Anything noteworthy ship to production?"}'
```
```json
{
  "answer": "I don't have enough information.",
  "sources": [],
  "confidence": 0,
  "mode": "what-changed"
}
```
> Use this to show the endpoint contract, then explain that data improves as more change events are ingested (GitHub, Terraform, deploy logs, etc.).

```bash
curl -s -X POST https://respectful-adaptation-production.up.railway.app/postmortem \
  -H 'Content-Type: application/json' \
  -d '{"incident":"Checkout latency spike PD-202","additionalContext":"Impacted orders API"}'
```
```markdown
# Postmortem: Checkout Latency Spike (PD-202)

## 1. Summary
A significant latency spike was observed during the checkout process...
...
## 4. Remediation / Action Items
- Review and validate ingress controller configuration ...
- Audit network configuration changes ...
```
(The response is full Markdown with numbered sections, action owners, and lessons learned — great to paste into Google Docs during a demo.)

### 2.2 Incident Timeline Service
- **Base URL:** `https://pleasant-healing-production-889f.up.railway.app`
- **Endpoints:**
  - `GET /health`
  - `GET /timeline?incidentId=...&service=...&since=ISO&until=ISO`
  - `GET /timeline/:incidentId` (same filters as query params)
- **Connectors:** PagerDuty + Opsgenie fetchers auto-fallback to bundled mock data when API keys are missing, which is how the Railway deploy is configured for demos.

#### Sample timeline pull (filters match the mock data window)
```bash
curl -s "https://pleasant-healing-production-889f.up.railway.app/timeline?incidentId=INC-42&service=payments-api&since=2025-02-27T00:00:00Z&until=2025-03-02T00:00:00Z"
```
```json
{
  "incidentId": "INC-42",
  "service": "payments-api",
  "range": {
    "since": "2025-02-27T00:00:00Z",
    "until": "2025-03-02T00:00:00Z"
  },
  "counts": {
    "total": 5,
    "bySource": {
      "runbook": 1,
      "deployments": 1,
      "pagerduty": 2,
      "opsgenie": 1
    }
  },
  "events": [
    {
      "id": "rb_11",
      "source": "runbook",
      "type": "playbook-update",
      "summary": "Added DB failover procedure",
      "startedAt": "2025-02-28T18:30:00Z"
    },
    {
      "id": "deploy_101",
      "source": "deployments",
      "summary": "Deployment v2.3.1",
      "metadata": {"notes": "Blue/green switch"}
    },
    {
      "id": "pd_alert_1",
      "source": "pagerduty",
      "summary": "High error rate detected",
      "severity": "critical"
    },
    { "id": "pd_alert_2", "source": "pagerduty", ... },
    { "id": "og_alert_1", "source": "opsgenie", ... }
  ]
}
```
> Highlight how deploys, runbook edits, and alerts land in one chronologically sorted array. Encourage stakeholders to imagine plugging in Datadog, feature flags, etc.

---

## 3. Frontend Walkthrough Talking Points
Use these beats while screensharing the site:
1. **Navigation bar** – anchor links to Product, Capabilities, Social Proof, Pricing, plus a persistent "Join Beta" CTA.
2. **Hero + credibility strip** – emphasize the live stats (65% faster triage, 40% less postmortem time) and the mock incident panel showing suggested runbook steps.
3. **Core workflow cards** – Runbook Search, Postmortem Generation, Incident Timeline. Each card has metrics (“Answers in < 3s,” “40% faster write-ups”) to spark conversation.
4. **Capabilities Grid** – talk through RAG grounding, timeline builder, connector ecosystem, and RBAC/security posture.
5. **Mock Screens** – describe how the placeholders map to the actual product modules (war room, semantic search, postmortem builder). These are perfect for sharing future-state vision.
6. **Testimonials & Pricing** – shows demand signals plus a “Founding Teams” free tier to reduce friction.
7. **Dashboard preview (`/dashboard`)** – quick pivot to an authenticated view with KPIs (open incidents, runbooks, postmortems, uptime) and a “Recent Activity” placeholder encouraging data source hookups.
8. **Waitlist form** – demo validation, submission spinner, and success state; mention that entries are persisted locally for now but can point to CRM/webhooks later.

---

## 4. What’s Working vs. Placeholder / WIP

| Area | Status | Notes |
| --- | --- | --- |
| Marketing site (landing page, sections, CTAs) | ✅ Production-ready | Fully styled App Router page with responsive layout.
| Waitlist API (`/api/waitlist`) | ✅ Functional | Persists to `app/data/waitlist-submissions.json`; dedupes by email.
| Dashboard route (`/dashboard`) | ⚠️ Placeholder metrics | Static stats + empty state encouraging connector setup.
| Query Engine `/postmortem` | ✅ Returns structured drafts | Great for demos; backed by sample change intelligence data.
| Query Engine `/query` & `/what-changed` | ⚠️ Limited corpus | Responds correctly but often lacks sufficient context; call this out as an ingestion roadmap item.
| Incident Timeline API | ✅ Responds with mock data | Requires `since/until` window that overlaps the bundled 2025 sample events.
| Slack bot, ingestion services, deployment automation | 🚧 Out of scope for this demo | Mentioned in STATUS; not wired into the marketing site yet.

---

## 5. Demo Script Suggestions

### 5-minute executive spotlight
1. **Set the stage**: "We're replacing tribal knowledge with an AI co-pilot that already knows your stack." (Hero section)
2. **Walk through the three pillars**: highlight Runbook Search, Postmortem Generation, Incident Timeline cards.
3. **Show proof**: flip to testimonials + pricing to emphasize traction and low-friction onboarding.
4. **Backend credibility**: run the `curl /postmortem` command live to show AI output grounded in internal context.
5. **Close with action**: submit a waitlist entry so stakeholders see the immediate feedback loop.

### 10-minute technical deep dive
1. Start the Next.js app locally (`npm run dev`) and show the hero, highlight sections, and `/dashboard` route.
2. Switch to terminal:
   - Hit `GET /health` on both Railway services to prove uptime.
   - Run `POST /postmortem` and `GET /timeline` (with the 2025 window) so everyone can see structured JSON.
3. Narrate the architecture: ingestion -> query engine -> timeline builder -> marketing site.
4. Wrap by describing how connectors (Slack, GitHub, PagerDuty) feed runbooks and incidents, and how pricing tiers align with stakeholder needs.

---

## 6. Troubleshooting & FAQ

| Symptom | Fix |
| --- | --- |
| `npm run dev` fails with missing deps | Re-run `npm install` inside `projects/runbook-copilot/app`. Ensure Node 18+ via `nvm use`. |
| Port 3000 already in use | Stop other dev servers or run `PORT=3001 npm run dev` and update URLs accordingly. |
| Waitlist POST returns 500 | Check filesystem permissions on `app/data/`. The process must be able to create/append `waitlist-submissions.json`. |
| `curl /timeline` returns zero events | Include `since`/`until` that overlap the mock data (`2025-02-27` to `2025-03-02`) or connect real PagerDuty/Opsgenie credentials. |
| Query endpoints keep saying "I don't have enough information" | Highlight that only a minimal corpus is deployed. Promise richer answers once the team points ingestion at their actual runbooks/repos. |
| Next.js changes aren’t hot reloading | Confirm you're editing files under `projects/runbook-copilot/app/app/...` and that `npm run dev` is still running. |

---

## 7. Handy Paths & References
- Frontend source: `projects/runbook-copilot/app/app/page.tsx`
- Dashboard preview: `projects/runbook-copilot/app/app/dashboard/page.tsx`
- Waitlist API: `projects/runbook-copilot/app/app/api/waitlist/route.ts`
- Waitlist storage: `projects/runbook-copilot/app/data/waitlist-submissions.json`
- Query Engine README: `projects/runbook-copilot/query-engine/README.md`
- Incident Timeline README: `projects/runbook-copilot/incident-timeline/README.md`
- Project status tracker: `projects/runbook-copilot/STATUS.md`

With these steps, you can confidently spin up the marketing experience, run live API calls, and narrate what’s ready versus what’s on the roadmap. Happy demoing!
