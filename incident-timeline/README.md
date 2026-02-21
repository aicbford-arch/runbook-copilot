# Incident Timeline Builder

This workspace delivers a standalone Incident Timeline API that stitches together data from PagerDuty, Opsgenie, deployments, and runbook changes to produce a unified incident timeline.

## Features

- **Reusable connectors** for PagerDuty and Opsgenie (REST/JSON). Both honor API keys + base URLs from environment variables and gracefully fall back to bundled mock data when credentials are absent.
- **Timeline aggregation service** that merges alerts, deployments, and runbook updates into a chronologically sorted set of events with helpful metadata and counts.
- **Express API** with `/health` and `/timeline` endpoints. Query by incident ID, service, and/or time range.
- **Local tests & mock data** to exercise the aggregation logic and API surface without live integrations.

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Install Dependencies
```bash
cd projects/runbook-copilot/incident-timeline
npm install
```

### Environment Variables
Create a `.env` file (or export variables) as needed:

| Variable | Description |
| --- | --- |
| `PAGERDUTY_API_KEY` | PagerDuty REST API token (Token format). Optional – mock data used when omitted. |
| `PAGERDUTY_BASE_URL` | Override PagerDuty API base URL (defaults to `https://api.pagerduty.com`). |
| `PAGERDUTY_SERVICE_IDS` | Comma-separated list of service IDs to include when no `service` query is provided. |
| `OPSGENIE_API_KEY` | Opsgenie REST API key. Optional – mock data used when omitted. |
| `OPSGENIE_BASE_URL` | Override Opsgenie API base URL (defaults to `https://api.opsgenie.com`). |
| `OPSGENIE_TEAM_IDS` | Default Opsgenie team IDs used if no `service` filter is present. |
| `TIMELINE_LOOKBACK_HOURS` | Default lookback window when no `since` is supplied (defaults to 24). |
| `PORT` | HTTP port for the Express server (defaults to `4004`). |

### Run the API
```bash
npm start
# or for auto-reload during development
npm run dev
```

The API will be available on `http://localhost:<PORT>`.

### Endpoints
- `GET /health` → service heartbeat.
- `GET /timeline` → query timeline with query params:
  - `incidentId` (optional) – filters alerts to a specific incident.
  - `service` (optional) – filters alerts/deployments/runbook entries by service name or ID.
  - `since` / `until` (ISO strings) – explicit time window. Defaults to `TIMELINE_LOOKBACK_HOURS` lookback up to now.
- `GET /timeline/:incidentId` → shortcut for querying a single incident.

Example:
```bash
curl "http://localhost:4004/timeline?incidentId=INC-42&service=payments-api"
```
The response contains `events`, `counts`, and the applied `range`.

### Testing
```bash
npm test
```
Tests mock the upstream connectors and cover both the aggregation layer and the Express route contract.

### Mock Data
Sample files under `src/data/*.sample.json` provide deployments, runbook changes, and synthetic alerts for both PagerDuty and Opsgenie. These make it easy to demo the service locally without external credentials.

## Project Structure
```
src/
  app.js                Express application wiring
  config.js             Environment + defaults
  connectors/           PagerDuty & Opsgenie API clients
  data/                 Mock data for deployments/runbook/alerts
  routes/timelineRoutes.js
  services/timelineAggregator.js
  server.js             Entrypoint
```

## Next Steps
- Plug in real data stores for deployments/runbook changes.
- Extend the aggregator with additional event sources (CI, feature flags, annotations).
- Add caching + pagination for high-volume incidents.
```
