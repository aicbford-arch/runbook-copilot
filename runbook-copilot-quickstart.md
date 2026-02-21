# RunBook Co-Pilot - Quick Start Guide

## For New Developers

Welcome to the RunBook Co-Pilot project! This guide will help you get set up for local development and understand the project structure.

## Prerequisites

### Required Software
- **Node.js**: v18 or higher
- **npm**: v9 or higher
- **Git**: For version control
- **Code Editor**: VS Code recommended

### Optional Software
- **Docker**: For containerized development
- **Postman/Insomnia**: For API testing
- **jq**: For JSON processing in CLI

## Local Development Setup

### 1. Clone the Repository
```bash
git clone https://github.com/aicbford-arch/runbook-copilot.git
cd runbook-copilot
```

### 2. Frontend Setup (Next.js App)
```bash
cd app
npm install
```

**Environment Setup:**
```bash
cp .env.local.example .env.local
# Edit .env.local with your local values
```

### 3. Backend Setup (Query Engine)
```bash
cd ../query-engine
npm install
```

**Environment Setup:**
```bash
# Create .env file with:
OPENAI_API_KEY=your_openai_key
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_key
PORT=4000
```

### 4. Other Services (Optional)
```bash
# Incident Timeline Service
cd ../incident-timeline
npm install

# Ingestion Pipeline
cd ../ingestion
npm install
npm run build
```

## Running Locally

### Option A: Run All Services (Recommended for Full Testing)
1. **Start Query Engine:**
   ```bash
   cd query-engine
   npm run dev
   # API available at http://localhost:4000
   ```

2. **Start Frontend:**
   ```bash
   cd app
   npm run dev
   # App available at http://localhost:3000
   ```

3. **Start Incident Timeline (Optional):**
   ```bash
   cd incident-timeline
   npm start
   # API available at http://localhost:3001
   ```

### Option B: Development with Mock Backends
If you don't have API keys or want to focus on frontend:
```bash
cd app
npm run dev
# The app will use mock data for APIs
```

## Project Structure

```
runbook-copilot/
├── app/                    # Next.js frontend application
│   ├── app/               # App Router pages
│   ├── lib/               # Utilities and API client
│   ├── components/        # React components
│   └── public/            # Static assets
├── query-engine/          # RAG query engine API
│   ├── src/
│   │   ├── handlers/      # API endpoints
│   │   ├── services/      # Qdrant, LLM, embeddings
│   │   └── utils/         # Utilities
├── incident-timeline/     # Timeline management API
├── ingestion/             # Runbook ingestion pipeline
├── sample-runbooks/       # Example runbooks
└── deployments/           # Infrastructure definitions
```

## Key Development Commands

### Frontend (app/)
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Query Engine (query-engine/)
```bash
npm run dev          # Start with ts-node
npm run build        # Compile TypeScript
npm start            # Run compiled code
```

### Testing
```bash
# Test Query Engine API
curl -X POST http://localhost:4000/query \
  -H "Content-Type: application/json" \
  -d '{"question":"test query"}'

# Test Frontend
open http://localhost:3000
```

## Environment Variables Reference

### Local Development (.env.local)
```bash
# Frontend
NEXT_PUBLIC_QUERY_API_URL="http://localhost:4000"
NEXT_PUBLIC_TIMELINE_API_URL="http://localhost:3001"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="development-secret"
AUTH0_CLIENT_ID="dev-client-id"
AUTH0_CLIENT_SECRET="dev-client-secret"
AUTH0_ISSUER="https://dev-tenant.auth0.com"

# Backend (query-engine/.env)
OPENAI_API_KEY="sk-..."           # Required for embeddings
QDRANT_URL="http://localhost:6333" # Local Qdrant or cloud URL
QDRANT_API_KEY="..."              # Only for cloud Qdrant
```

## Testing Changes Before Deploying

### 1. Local Testing
- Run all services locally
- Test full user flow:
  - Authentication (if configured)
  - Dashboard loading
  - Runbook search
  - Incident creation

### 2. TypeScript Checks
```bash
cd app
npx tsc --noEmit      # Check for TypeScript errors

cd ../query-engine
npx tsc --noEmit
```

### 3. Build Verification
```bash
cd app
npm run build         # Should complete without errors
```

### 4. API Integration Tests
```bash
# Test Query Engine
curl -X POST http://localhost:4000/health

# Test with sample query
curl -X POST http://localhost:4000/query \
  -H "Content-Type: application/json" \
  -d '{"question":"database outage"}'
```

### 5. Browser Testing
- Open http://localhost:3000
- Test responsive design
- Check browser console for errors
- Verify all interactive elements work

## Common Development Tasks

### Adding a New Page
1. Create file in `app/app/[page-name]/page.tsx`
2. Add to navigation in `app/components/sidebar.tsx`
3. Update types in `lib/api.ts` if needed
4. Test locally

### Adding a New API Endpoint
1. Add handler in `query-engine/src/handlers/`
2. Register route in `query-engine/src/index.ts`
3. Update frontend API client in `app/lib/api.ts`
4. Test with curl or Postman

### Adding a New Runbook
1. Create markdown file in `sample-runbooks/`
2. Follow existing runbook structure
3. Run ingestion: `cd ingestion && node dist/ingest.js local ../sample-runbooks`
4. Test search for new content

## Debugging Tips

### Frontend Issues
- Check browser DevTools Console
- Use React DevTools for component state
- Check network requests in DevTools Network tab
- Verify environment variables are loaded

### Backend Issues
- Check server logs in terminal
- Test endpoints directly with curl
- Verify environment variables
- Check Qdrant connection

### Authentication Issues
- Check Auth0 callback URLs
- Verify NextAuth configuration
- Clear browser cookies and localStorage
- Check network requests for auth flow

## Git Workflow

### Branch Strategy
- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `hotfix/*`: Urgent production fixes

### Commit Guidelines
- Use conventional commits: `feat:`, `fix:`, `docs:`, `chore:`
- Keep commits focused and atomic
- Write descriptive commit messages
- Reference issue numbers when applicable

### Pull Request Process
1. Create feature/bugfix branch
2. Make changes with tests
3. Run local tests
4. Create PR with description
5. Address review comments
6. Merge after approval

## Deployment Checklist

Before deploying to production:

- [ ] All tests pass locally
- [ ] TypeScript compilation succeeds
- [ ] Build completes without errors
- [ ] Environment variables are set
- [ ] API integrations work
- [ ] Authentication flows work
- [ ] Responsive design verified
- [ ] Browser compatibility checked
- [ ] Performance metrics acceptable
- [ ] Security review completed

## Getting Help

### Documentation
- Master Documentation: `runbook-copilot-documentation.md`
- Operations Guide: `runbook-copilot-ops.md`
- Project README: `README.md`

### Team Resources
- **Slack Channel**: #runbook-copilot-dev
- **GitHub Issues**: Bug reports and feature requests
- **Weekly Standups**: Monday 10 AM ET
- **Code Reviews**: Required for all PRs

### Escalation Path
1. Check documentation and existing issues
2. Ask in Slack channel
3. Schedule pairing session
4. Escalate to tech lead

## Next Steps After Setup

1. **Explore the Codebase**: Review key files mentioned above
2. **Run the Application**: Start all services and test basic flows
3. **Make a Small Change**: Fix a typo or add a console log
4. **Test the Change**: Verify it works locally
5. **Create a PR**: Practice the workflow with a small change

Welcome to the team! 🚀