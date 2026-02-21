import { encoding_for_model, TiktokenModel } from "@dqbd/tiktoken";
import { DocumentChunk, SourceDocument } from "../types";

const DEFAULT_MODEL: TiktokenModel = "gpt-4o-mini";

export class DocumentChunker {
  private encoding = encoding_for_model(DEFAULT_MODEL);

  constructor(
    private readonly chunkSizeTokens = 500,
    private readonly chunkOverlapTokens = 50
  ) {
    if (chunkOverlapTokens >= chunkSizeTokens) {
      throw new Error("chunkOverlapTokens must be smaller than chunkSizeTokens");
    }
  }

  chunkDocument(document: SourceDocument): DocumentChunk[] {
    const tokens = this.encoding.encode(document.content);
    const chunks: DocumentChunk[] = [];

    let start = 0;
    let chunkIndex = 0;
    while (start < tokens.length) {
      const end = Math.min(start + this.chunkSizeTokens, tokens.length);
      const slice = tokens.slice(start, end);
      const decoded = this.encoding.decode(slice);
      const content =
        typeof decoded === "string"
          ? decoded
          : Buffer.from(decoded).toString("utf8");

      chunks.push({
        id: `${document.id}#${chunkIndex}`,
        content,
        metadata: {
          ...document.metadata,
          chunkIndex,
          chunkSizeTokens: slice.length,
        },
        chunkIndex,
        totalChunks: 0,
        tokenCount: slice.length,
      });

      if (end === tokens.length) {
        break;
      }

      start = end - this.chunkOverlapTokens;
      if (start < 0) {
        start = 0;
      }
      chunkIndex += 1;
    }

    return chunks.map((chunk) => ({
      ...chunk,
      totalChunks: chunks.length,
    }));
  }
}
