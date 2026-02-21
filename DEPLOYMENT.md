# RunBook Co-Pilot Deployment Guide

## Live URLs

### Frontend (Vercel)
- **Production**: https://runbook-copilot-six.vercel.app
- **Latest Deployment**: https://runbook-copilot-jk3boutmh-aicbford-archs-projects.vercel.app

### Backend APIs (Railway)
- **Query Engine API**: https://respectful-adaptation-production.up.railway.app
  - Health check: `GET /health` → `{"status":"ok","service":"query-engine"}`
  - Query endpoint: `POST /query` (see API reference below)
  - What-changed endpoint: `POST /what-changed`

- **Incident Timeline API**: https://pleasant-healing-production-889f.up.railway.app
  - Health check: `GET /health` → `{"status":"ok","service":"incident-timeline"}`
  - Timeline endpoint: `GET /timeline`

## Environment Variables

### Frontend (Next.js)
Required environment variables for Vercel deployment:

```
# API Endpoints
NEXT_PUBLIC_QUERY_API_URL="https://respectful-adaptation-production.up.railway.app"
NEXT_PUBLIC_TIMELINE_API_URL="https://pleasant-healing-production-889f.up.railway.app"

# Auth0 Authentication
NEXTAUTH_URL="https://your-domain.vercel.app"
NEXTAUTH_SECRET="your-nextauth-secret"
AUTH0_CLIENT_ID="your-auth0-client-id"
AUTH0_CLIENT_SECRET="your-auth0-client-secret"
AUTH0_ISSUER="https://your-tenant.auth0.com"
AUTH0_TEAM_ID_NAMESPACE="optional-team-id-namespace"
```

### Query Engine API
```
PORT=4000
OPENAI_API_KEY="sk-..."  # Required for embeddings
ANTHROPIC_API_KEY="sk-ant-..."  # Optional, for alternative LLM provider
LLM_PROVIDER="openai"  # or "anthropic"
LLM_MODEL="gpt-4.1"  # or "claude-3-5-sonnet-20241022"
EMBEDDING_MODEL="text-embedding-3-small"
QDRANT_URL="https://your-qdrant.cloud"  # Qdrant Cloud URL
QDRANT_API_KEY="your-qdrant-api-key"
QDRANT_COLLECTION="runbook_copilot"
DEFAULT_TOP_K=10
MAX_CONTEXT_TOKENS=2000
```

### Incident Timeline API
```
PORT=4001
PAGERDUTY_API_KEY="your-pagerduty-key"  # Optional
OPSGENIE_API_KEY="your-opsgenie-key"  # Optional
SLACK_BOT_TOKEN="xoxb-..."  # Optional
```

### Ingestion Pipeline
```
OPENAI_API_KEY="sk-..."  # Required for embeddings
QDRANT_URL="http://localhost:6333"  # Local Qdrant or Qdrant Cloud
QDRANT_API_KEY="optional"
GITHUB_TOKEN="ghp_..."  # For GitHub connector
```

## API Reference

### Query Engine Endpoints

#### `POST /query`
Query the RAG system with natural language questions.

**Request:**
```json
{
  "question": "How do I handle database outages?",
  "top_k": 10
}
```

**Response:**
```json
{
  "answer": "Answer based on runbooks and commits...",
  "sources": [
    {
      "id": "database-outage-runbook.md",
      "path": "database-outage-runbook.md",
      "score": 0.85
    }
  ],
  "confidence": 0.8,
  "mode": "query"
}
```

#### `POST /what-changed`
Get infrastructure changes between two timestamps.

**Request:**
```json
{
  "from": "2026-02-20T00:00:00Z",
  "to": "2026-02-21T00:00:00Z"
}
```

**Response:**
```json
{
  "answer": "Summary of changes...",
  "sources": [...],
  "confidence": 0.65,
  "mode": "what-changed"
}
```

#### `POST /postmortem`
Generate a postmortem draft from incident data.

**Request:**
```json
{
  "incident_title": "Database outage on Feb 20",
  "timeline_data": [...],
  "format": "executive"  // or "technical"
}
```

### Incident Timeline Endpoints

#### `GET /timeline`
Get timeline events for a given time range.

**Query Parameters:**
- `since` (optional): ISO timestamp
- `until` (optional): ISO timestamp
- `service` (optional): Service filter
- `incident_id` (optional): Specific incident

**Response:**
```json
{
  "incidentId": "inc-123",
  "service": "database",
  "range": {
    "since": "2026-02-20T00:00:00Z",
    "until": "2026-02-21T00:00:00Z"
  },
  "counts": {
    "total": 15,
    "bySource": {
      "pagerduty": 3,
      "slack": 8,
      "deploy": 4
    }
  },
  "events": [...]
}
```

## Data Ingestion

### Ingest Sample Runbooks
```bash
cd ingestion
npm install
# Set OPENAI_API_KEY and QDRANT_URL environment variables
node dist/ingest.js local ../sample-runbooks
```

### Ingest from GitHub
```bash
# Set GITHUB_TOKEN environment variable
node dist/ingest.js github owner/repo
```

### Ingest from Slack (stub)
```bash
node dist/ingest.js slack C12345678
```

## Testing Guide

### Smoke Tests
1. **Frontend Accessibility**
   ```bash
   curl -I https://runbook-copilot-six.vercel.app
   # Should return 200 OK
   ```

2. **API Health Checks**
   ```bash
   curl https://respectful-adaptation-production.up.railway.app/health
   # {"status":"ok","service":"query-engine"}
   
   curl https://pleasant-healing-production-889f.up.railway.app/health
   # {"status":"ok","service":"incident-timeline"}
   ```

3. **Query Functionality**
   ```bash
   curl -X POST https://respectful-adaptation-production.up.railway.app/query \
     -H "Content-Type: application/json" \
     -d '{"question": "test query", "top_k": 3}'
   ```

4. **Timeline Functionality**
   ```bash
   curl https://pleasant-healing-production-889f.up.railway.app/timeline
   ```

### End-to-End Workflow
1. Visit landing page (https://runbook-copilot-six.vercel.app)
2. Submit waitlist form (test@example.com)
3. Navigate to dashboard (/dashboard)
4. Test AI query interface (connected to Query Engine API)
5. Test incident timeline view (connected to Timeline API)

## Troubleshooting

### Vercel Authentication Issues
If deployments are password-protected:
1. Disable Vercel Authentication in project settings
2. Or use bypass token: `x-vercel-protection-bypass` header

### Qdrant Connection Issues
1. Verify QDRANT_URL points to correct instance (local vs cloud)
2. Check QDRANT_API_KEY for cloud instances
3. Verify collection exists: `runbook_copilot`

### OpenAI API Issues
1. Verify OPENAI_API_KEY is valid
2. Check quota/rate limits
3. Test with simple curl to OpenAI API

### Railway Deployment Issues
1. Check Railway logs for deployment errors
2. Verify environment variables are set
3. Check port binding (default: 4000 for query-engine, 4001 for timeline)

## Deployment History

### 2026-02-21
- ✅ Query Engine API deployed to Railway
- ✅ Incident Timeline API deployed to Railway  
- ✅ Frontend deployed to Vercel (multiple deployments)
- ✅ Vercel Authentication disabled for public access
- ✅ Sample runbooks ingested to Qdrant
- ✅ End-to-end testing completed

### 2026-02-20
- Initial project scaffolding completed
- Backend APIs development completed
- Frontend development completed

## Next Steps
1. Connect real data sources (GitHub, PagerDuty, Slack)
2. Set up Auth0 for production authentication
3. Add monitoring and alerting
4. Implement CI/CD pipeline
5. Load test with production-scale data
