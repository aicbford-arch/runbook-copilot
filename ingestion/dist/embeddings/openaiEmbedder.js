"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIEmbedder = void 0;
const openai_1 = __importDefault(require("openai"));
const config_1 = require("../config");
const MODEL = "text-embedding-3-small";
class OpenAIEmbedder {
    constructor(apiKey = (0, config_1.requireEnv)("openAIApiKey")) {
        this.client = new openai_1.default({ apiKey });
    }
    async embedChunks(chunks, batchSize = 16) {
        const results = [];
        for (let i = 0; i < chunks.length; i += batchSize) {
            const batch = chunks.slice(i, i + batchSize);
            const response = await this.client.embeddings.create({
                model: MODEL,
                input: batch.map((chunk) => chunk.content),
            });
            response.data.forEach((item, index) => {
                results.push({
                    ...batch[index],
                    embedding: item.embedding,
                });
            });
        }
        return results;
    }
}
exports.OpenAIEmbedder = OpenAIEmbedder;
