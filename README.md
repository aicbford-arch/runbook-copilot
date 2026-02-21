# RunBook Co-Pilot

AI-native co-pilot for incident response and runbook execution.

## Landing Page Experience

The marketing site lives inside the Next.js app at `projects/runbook-copilot/app`. Highlights added in this iteration:

- Hero section with visualized timeline/search mockups
- Dedicated feature highlights for runbook search, postmortem generation, and incident timelines
- Screenshot/testimonial placeholders so the design team can swap in real assets quickly
- Waitlist form wired to a lightweight API endpoint that stores submissions locally (`app/data/waitlist-submissions.json`)

Key entry points:

| File | Purpose |
| --- | --- |
| `app/app/page.tsx` | Marketing landing page (App Router) |
| `app/app/api/waitlist/route.ts` | Waitlist POST endpoint |
| `app/lib/waitlist.ts` | Utility used by the API to persist submissions |
| `app/data/waitlist-submissions.json` | JSON store for captured leads |

## Local Development

```bash
cd projects/runbook-copilot/app
npm install          # first-time setup
npm run dev          # starts Next.js on http://localhost:3000
npm run lint         # optional: run lint checks
npm run build        # production build (required before deploy)
npm run start        # serve the production build locally
```

Environment variables:

- `NEXT_TELEMETRY_DISABLED=1` (optional) to silence Next telemetry.
- No external API keys are required for the static marketing experience.

## Waitlist Integration

1. The waitlist form (section `#waitlist` on the landing page) POSTs to `/api/waitlist`.
2. `app/app/api/waitlist/route.ts` validates the payload and calls `saveWaitlistEntry`.
3. Entries are deduplicated by email and appended to `app/data/waitlist-submissions.json`.
4. Review captured leads with `cat projects/runbook-copilot/app/data/waitlist-submissions.json` or import the JSON elsewhere.

This storage strategy keeps the flow simple for demos. Swap `saveWaitlistEntry` with your CRM/Webhook of choice for production.

## Deployment

### Vercel (recommended for the Next.js app)

1. Create a new Vercel project and point it to `projects/runbook-copilot/app`.
2. Set the framework preset to **Next.js**.
3. Configure build command `npm run build` and output directory `.next` (defaults are fine).
4. Add any necessary environment variables (none required for marketing-only deployments).
5. Deploy — preview builds will be created per branch, production on `main`.

### Self-Hosted / Docker

1. From `projects/runbook-copilot/app`, run `npm run build`.
2. Serve using `npm run start` behind your preferred process manager or container runtime.
3. Persist `app/data/waitlist-submissions.json` by mounting a volume if running inside a container.

## Project Map

- `app/` — Next.js marketing/front-end application
- `deployments/` — infra/deployment descriptors
- `incident-timeline/`, `ingestion/`, `query-engine/`, `slack-bot/` — service-specific code (see individual READMEs/worklogs)
- `workstreams/` — planning artifacts and status docs

## Status

Active private beta. See `projects/runbook-copilot/STATUS.md` for the latest program updates.
