export interface SourceDocument {
  id: string;
  content: string;
  metadata: Record<string, any>;
}

export interface DocumentChunk extends SourceDocument {
  chunkIndex: number;
  totalChunks: number;
  tokenCount: number;
}

export interface EmbeddedChunk extends DocumentChunk {
  embedding: number[];
}
