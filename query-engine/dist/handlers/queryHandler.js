"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleQuery = void 0;
const config_1 = require("../config");
const embeddings_1 = require("../services/embeddings");
const llm_1 = require("../services/llm");
const qdrant_1 = require("../services/qdrant");
const confidence_1 = require("../utils/confidence");
const utils_1 = require("./utils");
const handleQuery = async (payload) => {
    if (!payload.question) {
        throw new Error('question is required');
    }
    const embedding = await (0, embeddings_1.embedText)(payload.question);
    const contexts = await (0, qdrant_1.semanticSearch)(embedding, payload.topK ?? config_1.config.defaultTopK);
    const answer = await (0, llm_1.generateAnswer)({
        question: payload.question,
        context: (0, utils_1.buildContextString)(contexts),
        mode: 'query'
    });
    return {
        answer,
        sources: (0, utils_1.dedupeSources)(contexts),
        confidence: (0, confidence_1.confidenceFromScores)(contexts.map((ctx) => ctx.score)),
        mode: 'query'
    };
};
exports.handleQuery = handleQuery;
