"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentChunker = void 0;
const tiktoken_1 = require("@dqbd/tiktoken");
const DEFAULT_MODEL = "gpt-4o-mini";
class DocumentChunker {
    constructor(chunkSizeTokens = 500, chunkOverlapTokens = 50) {
        this.chunkSizeTokens = chunkSizeTokens;
        this.chunkOverlapTokens = chunkOverlapTokens;
        this.encoding = (0, tiktoken_1.encoding_for_model)(DEFAULT_MODEL);
        if (chunkOverlapTokens >= chunkSizeTokens) {
            throw new Error("chunkOverlapTokens must be smaller than chunkSizeTokens");
        }
    }
    chunkDocument(document) {
        const tokens = this.encoding.encode(document.content);
        const chunks = [];
        let start = 0;
        let chunkIndex = 0;
        while (start < tokens.length) {
            const end = Math.min(start + this.chunkSizeTokens, tokens.length);
            const slice = tokens.slice(start, end);
            const decoded = this.encoding.decode(slice);
            const content = typeof decoded === "string"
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
exports.DocumentChunker = DocumentChunker;
