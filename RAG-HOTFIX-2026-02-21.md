# RAG Pipeline Hotfix — 2026-02-21 18:09 UTC

## What Was Broken
- The managed Qdrant collection (`runbook_copilot`) only contained six placeholder points from `/tmp/test-docs` and commit stubs.
- No real runbook content was available, so the Query Engine could not retrieve relevant passages and returned the fallback answer:
  ```json
  {"answer":"I don't have enough information...","confidence":0}
  ```

## What Was Fixed
- Rebuilt the ingestion CLI (`npm run build`) to ensure the compiled script matched the current TypeScript sources.
- Re-ingested the curated runbooks located in `projects/runbook-copilot/sample-runbooks/` by running:
  ```bash
  cd projects/runbook-copilot/ingestion
  OPENAI_API_KEY=... QDRANT_URL=... QDRANT_API_KEY=... \
    node dist/ingest.js local ../sample-runbooks
  ```
- Qdrant now reports `points_count=8`, including fresh payloads for `database-outage-runbook.md` and `api-latency-runbook.md`.

## How to Verify
1. **Collection health**
   ```bash
   curl -H "api-key: $QDRANT_API_KEY" "$QDRANT_URL/collections/runbook_copilot"
   ```
   Ensure `points_count` is ≥ 8 and `payload` entries contain the runbook text.
2. **Query Engine smoke test**
   ```bash
   curl -X POST https://respectful-adaptation-production.up.railway.app/query \
     -H "Content-Type: application/json" \
     -d '{"question":"How do I handle a database outage?"}'
   ```
   Expected: detailed answer citing `database-outage-runbook.md`.
3. Additional sample prompts that now return grounded responses:
   - "What should I check during an API latency spike?"
   - "What recovery steps should I follow after restarting the database?"

## Required Environment Variables
- `OPENAI_API_KEY` — used by the ingestion CLI for embeddings (same key the Railway Query Engine uses).
- `QDRANT_URL` — the Qdrant Cloud endpoint (`https://7ec590cb-1bf9-4c5b-b8c8-d222d44b5640.sa-east-1-0.aws.cloud.qdrant.io`).
- `QDRANT_API_KEY` — API key for the Qdrant Cloud instance.
- *(Optional for other connectors)* `GITHUB_TOKEN` if ingesting directly from GitHub repositories.

Keep these variables set before running any future ingestion so the hosted Query Engine and Qdrant stay in sync.
