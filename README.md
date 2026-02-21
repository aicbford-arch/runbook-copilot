# RunBook Co-Pilot

**A 1337IT Solutions Product** - AI-native co-pilot for incident response and runbook execution.

## 📚 Documentation

### Comprehensive Documentation
- **Master Documentation**: Complete system overview, architecture, and configuration
- **Quick Start Guide**: For new developers joining the project
- **Operations Runbook**: Deployment, monitoring, and troubleshooting procedures

**Google Drive Location**: `1337ITS/RunBook Co-Pilot/`

### Quick Links
- **Production Site**: https://runbook-copilot-six.vercel.app
- **Query Engine API**: https://respectful-adaptation-production.up.railway.app
- **Incident Timeline API**: https://pleasant-healing-production-889f.up.railway.app
- **GitHub Repository**: https://github.com/aicbford-arch/runbook-copilot

## 🏗️ Architecture Overview

### Tech Stack
- **Frontend**: Next.js 14 (TypeScript, Tailwind CSS, shadcn/ui)
- **Backend**: Node.js/Express APIs on Railway
- **Vector Database**: Qdrant Cloud for RAG pipeline
- **Authentication**: Auth0 + NextAuth.js
- **LLM**: OpenAI GPT-4 with Anthropic Claude fallback

### Key Services
1. **Frontend App** (`app/`): Next.js application on Vercel
2. **Query Engine** (`query-engine/`): RAG-based search service
3. **Incident Timeline** (`incident-timeline/`): Timeline management
4. **Ingestion Pipeline** (`ingestion/`): Runbook processing to Qdrant

## 🚀 Quick Start

### Local Development
```bash
# Frontend
cd app
npm install
npm run dev  # http://localhost:3000

# Query Engine
cd query-engine
npm install
npm run dev  # http://localhost:4000
```

### Environment Setup
Copy `.env.local.example` to `.env.local` and configure:
- API endpoints for local/remote backends
- Auth0 credentials for authentication
- OpenAI API key for embeddings

## 📊 Current Status

**Production Status**: ✅ Fully Operational
- Frontend: Live on Vercel
- Backend APIs: Healthy on Railway
- RAG Pipeline: Functional with sample runbooks
- Authentication: Auth0 integrated

**Last Deployment**: 2026-02-21
**Version**: 1.0 (Initial Production Release)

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
