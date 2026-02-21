# RunBook Co-Pilot — Query Engine

Node.js/TypeScript Retrieval-Augmented Generation (RAG) service for answering DevOps runbook questions, highlighting infrastructure changes, and drafting postmortems.

## Features

- Embeds natural-language prompts with **OpenAI `text-embedding-3-small`**
- Searches **Qdrant** collection (`runbook_copilot`) for top-k relevant chunks
- Generates grounded answers with **OpenAI GPT-4.1** or **Claude**
- Returns answer text, source citations, and confidence score
- **Special modes**
  - `/what-changed`: summarize infra/IaC commits over a time range
  - `/postmortem`: structured postmortem draft (summary, timeline, RCA, actions)
- Express API endpoints: `POST /query`, `POST /what-changed`, `POST /postmortem`

## Configuration

Set the following environment variables (e.g. via `.env`).

| Variable | Description |
| --- | --- |
| `PORT` | HTTP port (default `4000`) |
| `OPENAI_API_KEY` | Required for embeddings; also used if `LLM_PROVIDER=openai` |
| `ANTHROPIC_API_KEY` | Required if `LLM_PROVIDER=anthropic` |
| `LLM_PROVIDER` | `openai` (default) or `anthropic` |
| `LLM_MODEL` | e.g. `gpt-4.1` or `claude-3-sonnet-20240229` |
| `EMBEDDING_MODEL` | Default `text-embedding-3-small` |
| `QDRANT_URL` | Base URL to Qdrant instance |
| `QDRANT_API_KEY` | Optional API key |
| `QDRANT_COLLECTION` | Default `runbook_copilot` |
| `DEFAULT_TOP_K` | Retrieval depth (default `10`) |
| `MAX_CONTEXT_TOKENS` | Soft limit for context packing |

## Scripts

```bash
npm install
npm run dev   # ts-node
npm run build # emit dist/
npm start     # run compiled server
```

## API

All endpoints accept JSON and return `{ answer, sources[], confidence, mode }`.

### `POST /query`
```json
{
  "question": "How do I rotate the Grafana API key?",
  "topK": 8
}
```

### `POST /what-changed`
```json
{
  "from": "2025-02-01T00:00:00Z",
  "to": "2025-02-05T00:00:00Z",
  "question": "What infra changes hit production Feb 1-5?"
}
```

### `POST /postmortem`
```json
{
  "incident": "API latency spike PD-1123",
  "additionalContext": "Impacted checkout service"
}
```

---
MIT © RunBook Co-Pilot
