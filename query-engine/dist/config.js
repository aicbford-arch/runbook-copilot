"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
dotenv_1.default.config();
const configSchema = zod_1.z.object({
    PORT: zod_1.z.coerce.number().default(4000),
    OPENAI_API_KEY: zod_1.z.string().optional(),
    ANTHROPIC_API_KEY: zod_1.z.string().optional(),
    LLM_PROVIDER: zod_1.z.enum(['openai', 'anthropic']).default('openai'),
    LLM_MODEL: zod_1.z.string().default('gpt-4.1'),
    EMBEDDING_MODEL: zod_1.z.string().default('text-embedding-3-small'),
    QDRANT_URL: zod_1.z.string().min(1, 'QDRANT_URL is required'),
    QDRANT_API_KEY: zod_1.z.string().optional(),
    QDRANT_COLLECTION: zod_1.z.string().default('runbook_copilot'),
    DEFAULT_TOP_K: zod_1.z.coerce.number().default(10),
    MAX_CONTEXT_TOKENS: zod_1.z.coerce.number().default(2000)
});
const parsed = configSchema.safeParse(process.env);
if (!parsed.success) {
    console.error('Configuration validation failed', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid configuration');
}
exports.config = {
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
