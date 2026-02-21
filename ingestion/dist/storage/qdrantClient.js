"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QdrantService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const js_client_rest_1 = require("@qdrant/js-client-rest");
const config_1 = require("../config");
const COLLECTION_NAME = "runbook_copilot";
function hashToUuid(value) {
    const hash = crypto_1.default.createHash("md5").update(value).digest("hex");
    return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-${hash.substring(12, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
}
class QdrantService {
    constructor(url = config_1.Config.qdrantUrl, apiKey = config_1.Config.qdrantApiKey) {
        this.client = new js_client_rest_1.QdrantClient({
            url,
            apiKey,
            checkCompatibility: false,
        });
    }
    async ensureCollection(vectorSize) {
        try {
            await this.client.getCollection(COLLECTION_NAME);
        }
        catch (error) {
            const status = error?.response?.status ?? error?.status;
            if (status !== 404) {
                throw error;
            }
            await this.client.createCollection(COLLECTION_NAME, {
                vectors: {
                    size: vectorSize,
                    distance: "Cosine",
                },
            });
        }
    }
    async upsertChunks(chunks) {
        if (chunks.length === 0) {
            console.warn("No chunks to upsert.");
            return;
        }
        await this.client.upsert(COLLECTION_NAME, {
            wait: true,
            points: chunks.map((chunk) => ({
                id: hashToUuid(chunk.id),
                vector: chunk.embedding,
                payload: {
                    ...chunk.metadata,
                    originalId: chunk.id,
                    text: chunk.content,
                    chunkIndex: chunk.chunkIndex,
                    totalChunks: chunk.totalChunks,
                    tokenCount: chunk.tokenCount,
                },
            })),
        });
    }
}
exports.QdrantService = QdrantService;
