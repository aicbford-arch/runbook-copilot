"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Config = void 0;
exports.requireEnv = requireEnv;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.Config = {
    githubToken: process.env.GITHUB_TOKEN,
    openAIApiKey: process.env.OPENAI_API_KEY,
    qdrantUrl: process.env.QDRANT_URL || "http://localhost:6333",
    qdrantApiKey: process.env.QDRANT_API_KEY,
};
function requireEnv(variable) {
    const value = exports.Config[variable];
    if (!value) {
        throw new Error(`Missing required environment variable: ${variable}`);
    }
    return value;
}
