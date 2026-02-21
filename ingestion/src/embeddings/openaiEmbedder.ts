import OpenAI from "openai";
import { requireEnv } from "../config";
import { DocumentChunk, EmbeddedChunk } from "../types";

const MODEL = "text-embedding-3-small";

export class OpenAIEmbedder {
  private client: OpenAI;

  constructor(apiKey = requireEnv("openAIApiKey")) {
    this.client = new OpenAI({ apiKey });
  }

  async embedChunks(chunks: DocumentChunk[], batchSize = 16): Promise<EmbeddedChunk[]> {
    const results: EmbeddedChunk[] = [];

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
