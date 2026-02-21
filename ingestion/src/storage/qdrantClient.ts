import crypto from "crypto";
import { QdrantClient } from "@qdrant/js-client-rest";
import { Config } from "../config";
import { EmbeddedChunk } from "../types";

const COLLECTION_NAME = "runbook_copilot";

function hashToUuid(value: string): string {
  const hash = crypto.createHash("md5").update(value).digest("hex");
  return `${hash.substring(0, 8)}-${hash.substring(8, 12)}-${hash.substring(12, 16)}-${hash.substring(16, 20)}-${hash.substring(20, 32)}`;
}

export class QdrantService {
  private client: QdrantClient;

  constructor(url = Config.qdrantUrl, apiKey = Config.qdrantApiKey) {
    this.client = new QdrantClient({
      url,
      apiKey,
      checkCompatibility: false,
    });
  }

  async ensureCollection(vectorSize: number): Promise<void> {
    try {
      await this.client.getCollection(COLLECTION_NAME);
    } catch (error: any) {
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

  async upsertChunks(chunks: EmbeddedChunk[]): Promise<void> {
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
