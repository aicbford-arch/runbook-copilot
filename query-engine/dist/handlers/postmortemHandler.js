"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handlePostmortem = void 0;
const config_1 = require("../config");
const embeddings_1 = require("../services/embeddings");
const llm_1 = require("../services/llm");
const qdrant_1 = require("../services/qdrant");
const confidence_1 = require("../utils/confidence");
const utils_1 = require("./utils");
const postmortem_1 = require("../templates/postmortem");
const handlePostmortem = async (payload) => {
    if (!payload.incident) {
        throw new Error('incident description is required');
    }
    const question = `Generate a postmortem for: ${payload.incident}`;
    const embedding = await (0, embeddings_1.embedText)(`${payload.incident}\n${payload.additionalContext ?? ''}`);
    const contexts = await (0, qdrant_1.semanticSearch)(embedding, payload.topK ?? config_1.config.defaultTopK);
    const answer = await (0, llm_1.generateAnswer)({
        question,
        context: (0, utils_1.buildContextString)(contexts),
        mode: 'postmortem',
        additionalInstructions: `${postmortem_1.postmortemInstructions}\nIf data is missing, call it out explicitly.`
    });
    return {
        answer,
        sources: (0, utils_1.dedupeSources)(contexts),
        confidence: (0, confidence_1.confidenceFromScores)(contexts.map((ctx) => ctx.score)),
        mode: 'postmortem'
    };
};
exports.handlePostmortem = handlePostmortem;
