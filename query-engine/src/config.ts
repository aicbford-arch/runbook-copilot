import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  PORT: z.coerce.number().default(4000),
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  LLM_PROVIDER: z.enum(['openai', 'anthropic']).default('openai'),
  LLM_MODEL: z.string().default('gpt-4.1'),
  EMBEDDING_MODEL: z.string().default('text-embedding-3-small'),
  QDRANT_URL: z.string().min(1, 'QDRANT_URL is required'),
  QDRANT_API_KEY: z.string().optional(),
  QDRANT_COLLECTION: z.string().default('runbook_copilot'),
  DEFAULT_TOP_K: z.coerce.number().default(10),
  MAX_CONTEXT_TOKENS: z.coerce.number().default(2000)
});

const parsed = configSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Configuration validation failed', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid configuration');
}

export const config = {
  port: parsed.data.PORT,
  openaiApiKey: parsed.data.OPENAI_API_KEY,
  anthropicApiKey: parsed.data.ANTHROPIC_API_KEY,
  llmProvider: parsed.data.LLM_PROVIDER,
  llmModel: parsed.data.LLM_MODEL,
  embeddingModel: parsed.data.EMBEDDING_MODEL,
  qdrantUrl: parsed.data.QDRANT_URL,
  qdrantApiKey: parsed.data.QDRANT_API_KEY,
  qdrantCollection: parsed.data.QDRANT_COLLECTION,
  defaultTopK: parsed.data.DEFAULT_TOP_K,
  maxContextTokens: parsed.data.MAX_CONTEXT_TOKENS
};

export type AppConfig = typeof config;
