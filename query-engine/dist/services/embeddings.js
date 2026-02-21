"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.embedText = void 0;
const openai_1 = __importDefault(require("openai"));
const config_1 = require("../config");
if (!config_1.config.openaiApiKey) {
    throw new Error('OPENAI_API_KEY is required for embeddings');
}
const openai = new openai_1.default({ apiKey: config_1.config.openaiApiKey });
const embedText = async (text) => {
    const response = await openai.embeddings.create({
        input: text,
        model: config_1.config.embeddingModel
    });
    const embedding = response.data[0]?.embedding;
    if (!embedding) {
        throw new Error('Failed to generate embedding');
    }
    return embedding;
};
exports.embedText = embedText;
