"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWhatChanged = void 0;
const config_1 = require("../config");
const embeddings_1 = require("../services/embeddings");
const llm_1 = require("../services/llm");
const qdrant_1 = require("../services/qdrant");
const git_1 = require("../services/git");
const confidence_1 = require("../utils/confidence");
const utils_1 = require("./utils");
const handleWhatChanged = async (payload) => {
    if (!payload.from || !payload.to) {
        throw new Error('from and to timestamps are required');
    }
    const question = payload.question ?? `Summarize infrastructure changes between ${payload.from} and ${payload.to}`;
    const embedding = await (0, embeddings_1.embedText)(question);
    const filter = (0, qdrant_1.timeRangeFilter)(payload.from, payload.to, (0, git_1.infrastructureChangeFilter)());
    const contexts = await (0, qdrant_1.semanticSearch)(embedding, payload.topK ?? config_1.config.defaultTopK, filter);
    const answer = await (0, llm_1.generateAnswer)({
        question,
        context: (0, utils_1.buildContextString)(contexts),
        mode: 'what-changed',
        additionalInstructions: 'Highlight infra/IaC modifications, services impacted, and potential risks.'
    });
    return {
        answer,
        sources: (0, utils_1.dedupeSources)(contexts),
        confidence: (0, confidence_1.confidenceFromScores)(contexts.map((ctx) => ctx.score)),
        mode: 'what-changed'
    };
};
exports.handleWhatChanged = handleWhatChanged;
