# RunBook Co-Pilot - Master Documentation

## Project Overview

### Company Context
**RunBook Co-Pilot is a product of 1337IT Solutions (1337ITS)**, Blake's LLC consulting company that builds App/SaaS products and takes equity stakes in client companies. 1337ITS portfolio includes:
- **BKwire**: 10% owner, CTO role
- **Caprix**: 10% owner, CTO role  
- **RunBook Co-Pilot**: New product developed and owned by 1337ITS

### Purpose and Description
RunBook Co-Pilot is an AI-native co-pilot for incident response and runbook execution. It provides real-time guidance during incidents by searching through runbooks, generating postmortems, and maintaining incident timelines. The system helps teams respond faster and more effectively to production incidents.

### Tech Stack
- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Backend APIs**: Node.js/Express, TypeScript
- **Vector Database**: Qdrant Cloud (for RAG pipeline)
- **Authentication**: Auth0 + NextAuth.js
- **LLM Provider**: OpenAI GPT-4 (with Anthropic Claude fallback)
- **Hosting**: Vercel (frontend), Railway (backend APIs)
- **Embeddings**: OpenAI text-embedding-3-small

### Live URLs
- **Production Site**: https://runbook-copilot-six.vercel.app
- **Query Engine API**: https://respectful-adaptation-production.up.railway.app
- **Incident Timeline API**: https://pleasant-healing-production-889f.up.railway.app
- **GitHub Repository**: https://github.com/aicbford-arch/runbook-copilot

## Architecture

### Frontend: Next.js App on Vercel
- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: React hooks (useState, useEffect, useContext)
- **API Client**: Custom TypeScript client in `lib/api.ts`
- **Authentication**: NextAuth.js with Auth0 provider
- **Deployment**: Vercel with automatic deployments from GitHub

### Backend APIs: Query Engine + Incident Timeline on Railway
- **Query Engine**: RAG-based search service for runbooks
  - Endpoints: `/query`, `/what-changed`, `/postmortem`, `/health`
  - Technology: Node.js/Express, TypeScript
  - Hosting: Railway (containerized)
  
- **Incident Timeline**: Timeline management service
  - Endpoints: `/timeline`, `/health`
  - Technology: Node.js/Express, TypeScript
  - Hosting: Railway (containerized)

### Vector Database: Qdrant (for RAG Pipeline)
- **Provider**: Qdrant Cloud
- **Collection**: `runbook_copilot`
- **Embeddings**: OpenAI text-embedding-3-small (1536 dimensions)
- **Points Count**: 8 (as of 2026-02-21, includes sample runbooks)
- **Location**: AWS South America (sa-east-1)

### Authentication: Auth0 + NextAuth
- **Provider**: Auth0 (SaaS identity platform)
- **Integration**: NextAuth.js for Next.js integration
- **Flow**: OAuth 2.0 with PKCE
- **Custom Claims**: Team ID support via namespace configuration

## Deployment Details

### Vercel Project
- **Project Name**: runbook-copilot-six
- **URL**: https://runbook-copilot-six.vercel.app
- **Framework**: Next.js
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Auto-deploy**: Enabled on push to `main` branch
- **Environment**: Production

### Railway Services
1. **Query Engine Service**
   - **URL**: https://respectful-adaptation-production.up.railway.app
   - **Port**: 4000
   - **Health Check**: `GET /health`
   - **Status**: ✅ Healthy

2. **Incident Timeline Service**
   - **URL**: https://pleasant-healing-production-889f.up.railway.app
   - **Health Check**: `GET /health`
   - **Status**: ✅ Healthy

### Deployment Workflow
1. **Frontend Updates**: Push to `main` branch → Vercel auto-deploys
2. **Backend Updates**: Push to respective service directories → Railway auto-deploys
3. **Database Updates**: Manual ingestion via CLI when adding new runbooks
4. **Environment Variables**: Must be updated in both Vercel and Railway dashboards

## Environment Variables

### Vercel Environment Variables (Frontend)
```bash
# Required for Production
NEXT_PUBLIC_QUERY_API_URL="https://respectful-adaptation-production.up.railway.app"
NEXT_PUBLIC_TIMELINE_API_URL="https://pleasant-healing-production-889f.up.railway.app"

# Auth0 Configuration (Sensitive)
NEXTAUTH_URL="https://runbook-copilot-six.vercel.app"
NEXTAUTH_SECRET="your-nextauth-secret-here"  # ⚠️ SENSITIVE
AUTH0_CLIENT_ID="your-auth0-client-id"       # ⚠️ SENSITIVE
AUTH0_CLIENT_SECRET="your-auth0-client-secret" # ⚠️ SENSITIVE
AUTH0_ISSUER="https://your-tenant.auth0.com"

# Optional: Team ID custom claim
AUTH0_TEAM_ID_NAMESPACE="https://runbookcopilot.ai/team_id"
```

### Query Engine Environment Variables (Railway)
```bash
# Required
PORT=4000
QDRANT_URL="https://7ec590cb-1bf9-4c5b-b8c8-d222d44b5640.sa-east-1-0.aws.cloud.qdrant.io"
QDRANT_API_KEY="your-qdrant-api-key"  # ⚠️ SENSITIVE

# LLM Configuration
OPENAI_API_KEY="your-openai-api-key"  # ⚠️ SENSITIVE
ANTHROPIC_API_KEY="optional-anthropic-api-key"  # ⚠️ SENSITIVE
LLM_PROVIDER="openai"  # or "anthropic"
LLM_MODEL="gpt-4.1"
EMBEDDING_MODEL="text-embedding-3-small"

# Optional Configuration
DEFAULT_TOP_K=10
MAX_CONTEXT_TOKENS=2000
QDRANT_COLLECTION="runbook_copilot"
```

### Incident Timeline Environment Variables (Railway)
```bash
# Service-specific variables
PORT=3001
# Add any timeline-specific variables here
```

### Sensitivity Classification
- **⚠️ SENSITIVE**: API keys, secrets, client credentials
- **PUBLIC**: API URLs, configuration flags
- **INTERNAL**: Port numbers, default values

## Auth0 Configuration

### Application Settings
- **Application Type**: Regular Web Application
- **Token Endpoint Authentication Method**: POST
- **Grant Types**: Authorization Code, Refresh Token
- **JSON Web Token Signature Algorithm**: RS256

### Callback URLs
```
https://runbook-copilot-six.vercel.app/api/auth/callback/auth0
http://localhost:3000/api/auth/callback/auth0
```

### Logout URLs
```
https://runbook-copilot-six.vercel.app/
http://localhost:3000/
```

### Allowed Web Origins
```
https://runbook-copilot-six.vercel.app
http://localhost:3000
```

### Team ID Claim Setup (Optional)
To include team IDs in Auth0 tokens:
1. Create a custom claim in Auth0 Rules
2. Set namespace: `https://runbookcopilot.ai/team_id`
3. Map claim from user metadata or app metadata
4. Configure `AUTH0_TEAM_ID_NAMESPACE` in environment variables

## Frontend-Backend Integration

### API Client Setup (`lib/api.ts`)
The frontend uses a comprehensive TypeScript API client with the following features:

```typescript
// Key Interfaces
interface QueryRequest { question: string; mode?: 'query' | 'what-changed' | 'postmortem'; }
interface QueryResponse { answer: string; sources: Source[]; confidence: number; mode: string; }
interface TimelineEvent { id: string; timestamp: string; source: string; type: string; title: string; }
interface Incident { id: string; title: string; severity: Severity; status: Status; }
interface Stats { openIncidents: number; runbooks: number; postmortems: number; uptime: number; }

// Main Functions
queryRunbooks(request: QueryRequest): Promise<QueryResponse>
getTimeline(params?: TimelineParams): Promise<TimelineResponse>
getIncidents(): Promise<Incident[]>  // Currently mocked
createIncident(incident: IncidentCreate): Promise<Incident>  // Currently mocked
getStats(): Promise<Stats>
```

### API Calling Pattern
1. **Dashboard**: Calls `getStats()` and `getTimeline()` on load
2. **Runbooks Page**: Calls `queryRunbooks()` on search with debouncing
3. **Incidents Page**: Uses mocked `getIncidents()` and `createIncident()`
4. **Error Handling**: Each function includes try-catch with console logging
5. **Loading States**: All pages show spinners during API calls

### Error Handling Approach
- **Network Errors**: Catch and rethrow with descriptive messages
- **API Errors**: Check response status and throw appropriate errors
- **Fallback Data**: Maintain mock data for graceful degradation
- **User Feedback**: Show error messages and loading states
- **Logging**: Console logging for debugging in development

## RAG Pipeline

### Qdrant Ingestion Process
Runbooks are ingested into Qdrant via the ingestion CLI:

```bash
cd projects/runbook-copilot/ingestion
OPENAI_API_KEY=... QDRANT_URL=... QDRANT_API_KEY=... \
  node dist/ingest.js local ../sample-runbooks
```

**Process Flow:**
1. **Document Fetching**: Reads markdown files from local directory
2. **Chunking**: Splits documents into overlapping chunks (512-1024 tokens)
3. **Embedding**: Generates embeddings using OpenAI text-embedding-3-small
4. **Storage**: Upserts embeddings into Qdrant collection `runbook_copilot`

### Sample Runbooks Location
- **Directory**: `projects/runbook-copilot/sample-runbooks/`
- **Current Runbooks**:
  1. `database-outage-runbook.md` - Database outage procedures
  2. `api-latency-runbook.md` - API latency spike procedures
- **Format**: Markdown with structured sections (Severity, Actions, Recovery, etc.)

### Adding New Runbooks
1. **Create Markdown File**: Add new runbook to `sample-runbooks/` directory
2. **Follow Template**: Use existing runbooks as templates
3. **Run Ingestion**: Execute ingestion CLI with updated directory
4. **Verify**: Check Qdrant points count increased
5. **Test**: Query the new runbook content

### Query Flow
```
Frontend → Query Engine API → Qdrant → LLM → Response
    ↓           ↓           ↓        ↓        ↓
User Query  /query endpoint  Vector Search  GPT-4 Processing  Formatted Answer
```

**Detailed Flow:**
1. User submits query via frontend search
2. Frontend calls `POST /query` with question
3. Query Engine generates embedding for question
4. Qdrant performs vector similarity search (top-k=10)
5. Retrieved chunks are formatted as context
6. LLM (GPT-4) generates answer based on context
7. Response includes answer, sources, confidence score
8. Frontend displays results with confidence indicators

## Testing & Verification

### Testing Auth Flow
1. **Local Testing**:
   ```bash
   cd projects/runbook-copilot/app
   npm run dev
   ```
   Visit http://localhost:3000 and click "Sign In"

2. **Production Testing**:
   - Visit https://runbook-copilot-six.vercel.app
   - Click "Sign In" → Redirect to Auth0 → Return to dashboard
   - Verify user profile loads correctly

3. **Logout Testing**:
   - Click user avatar → "Sign Out"
   - Verify redirect to home page
   - Confirm session is cleared

### Testing Search Functionality
1. **Basic Search**:
   ```bash
   curl -X POST https://respectful-adaptation-production.up.railway.app/query \
     -H "Content-Type: application/json" \
     -d '{"question":"How do I handle a database outage?"}'
   ```
   Expected: Detailed answer citing `database-outage-runbook.md`

2. **Frontend Search**:
   - Navigate to Runbooks page
   - Search for "database outage"
   - Verify results show with confidence scores
   - Check that sources are listed

3. **Edge Cases**:
   - Empty search: Should show default runbooks
   - No results: Should show "no results" message
   - Error case: Should show error message

### Verifying Deployments
1. **Frontend (Vercel)**:
   - Visit https://runbook-copilot-six.vercel.app
   - Check all pages load without errors
   - Verify environment variables are working

2. **Backend APIs**:
   ```bash
   # Query Engine Health
   curl https://respectful-adaptation-production.up.railway.app/health
   
   # Timeline API Health
   curl https://pleasant-healing-production-889f.up.railway.app/health
   ```
   Expected: `200 OK` with health status

3. **RAG Pipeline**:
   ```bash
   # Check Qdrant collection
   curl -H "api-key: $QDRANT_API_KEY" "$QDRANT_URL/collections/runbook_copilot"
   ```
   Verify: `points_count >= 8` and status is green

## Troubleshooting

### Common Issues and Fixes

#### 1. "I don't have enough information" Response
**Symptoms**: Query Engine returns low-confidence or generic answers
**Root Cause**: Qdrant collection empty or has placeholder data
**Solution**: Re-ingest runbooks using ingestion CLI
**Verification**: Check Qdrant points count > 0

#### 2. Frontend API Connection Errors
**Symptoms**: "Failed to fetch" errors in browser console
**Root Cause**: Incorrect API URLs or CORS issues
**Solution**:
  1. Verify `NEXT_PUBLIC_*_API_URL` environment variables
  2. Check backend APIs are running and accessible
  3. Verify CORS headers on backend APIs

#### 3. Authentication Failures
**Symptoms**: Auth0 redirect loops or "Invalid callback" errors
**Root Cause**: Mismatched callback URLs in Auth0 settings
**Solution**:
  1. Verify callback URLs in Auth0 dashboard match deployment
  2. Check `NEXTAUTH_URL` environment variable
  3. Clear browser cookies and local storage

#### 4. Build Failures on Vercel
**Symptoms**: Deployment fails during `npm run build`
**Root Cause**: TypeScript errors or missing dependencies
**Solution**:
  1. Run `npm run build` locally to identify errors
  2. Check TypeScript compilation passes
  3. Verify all dependencies in package.json

### Checking Logs

#### Vercel Logs
1. **Access**: Vercel dashboard → Project → Deployments → Select deployment → "Logs"
2. **Key Logs**:
   - Build logs (during deployment)
   - Runtime logs (application errors)
   - Function logs (API routes)

#### Railway Logs
1. **Access**: Railway dashboard → Service → "Logs" tab
2. **Key Logs**:
   - Application stdout/stderr
   - Health check failures
   - Error stack traces

#### Local Development Logs
```bash
# Frontend logs
cd projects/runbook-copilot/app
npm run dev  # View in terminal

# Backend logs
cd projects/runbook-copilot/query-engine
npm run dev  # View in terminal
```

### Verifying API Health
1. **Manual Health Checks**:
   ```bash
   # Query Engine
   curl -s https://respectful-adaptation-production.up.railway.app/health | jq .
   
   # Timeline API
   curl -s https://pleasant-healing-production-889f.up.railway.app/health | jq .
   ```

2. **Automated Monitoring**:
   - Set up uptime monitoring (e.g., Pingdom, UptimeRobot)
   - Configure alerts for health check failures
   - Monitor response times and error rates

3. **Performance Metrics**:
   - Query latency (< 2 seconds)
   - API success rate (> 99%)
   - Qdrant response time (< 500ms)

### Emergency Procedures

#### Service Outage
1. **Identify**: Check health endpoints and logs
2. **Isolate**: Determine which service is affected
3. **Restart**: Restart service via Railway dashboard
4. **Escalate**: Contact infrastructure team if persists

#### Data Corruption
1. **Backup**: Qdrant snapshots (if configured)
2. **Restore**: Re-ingest runbooks from source
3. **Validate**: Test queries after restoration

#### Security Incident
1. **Revoke**: Rotate compromised API keys
2. **Audit**: Review access logs and recent changes
3. **Update**: Change passwords and secrets
4. **Report**: Follow security incident procedures

---

## Maintenance Schedule

### Daily
- Check health endpoints
- Review error logs
- Monitor performance metrics

### Weekly
- Test full user flow
- Verify backup procedures
- Review security logs

### Monthly
- Update dependencies
- Review and update runbooks
- Performance optimization
- Security audit

## Support Contacts

### Primary Contacts
- **Development Team**: dev-team@example.com
- **Infrastructure**: infra@example.com
- **Security**: security@example.com

### Escalation Path
1. Level 1: Development team (24/7 on-call)
2. Level 2: Infrastructure team
3. Level 3: Security team
4. Level 4: Management

### Communication Channels
- **Slack**: #runbook-copilot-alerts
- **Email**: alerts@runbookcopilot.ai
- **PagerDuty**: RunBook Co-Pilot service

---

*Last Updated: 2026-02-21*
*Documentation Version: 1.0*
*Maintained by: RunBook Co-Pilot Team*