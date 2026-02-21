"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAnswer = void 0;
const openai_1 = __importDefault(require("openai"));
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
const config_1 = require("../config");
const openaiClient = config_1.config.openaiApiKey ? new openai_1.default({ apiKey: config_1.config.openaiApiKey }) : undefined;
const anthropicClient = config_1.config.anthropicApiKey ? new sdk_1.default({ apiKey: config_1.config.anthropicApiKey }) : undefined;
const systemPrompt = `You are RunBook Co-Pilot, a DevOps incident assistant. Use only the provided context to answer. Cite sources using [source-id] tags that correspond to the supplied metadata.
If the answer is unknown, reply with "I don't have enough information".`;
const buildUserPrompt = ({ question, context, mode, additionalInstructions }) => {
    const header = `Mode: ${mode}\nQuestion: ${question}`;
    const contextBlock = `Context:\n${context}`;
    const extra = additionalInstructions ? `Instructions: ${additionalInstructions}` : '';
    return `${header}\n\n${contextBlock}\n\n${extra}`.trim();
};
const generateAnswer = async (input) => {
    const userPrompt = buildUserPrompt(input);
    if (config_1.config.llmProvider === 'anthropic') {
        if (!anthropicClient) {
            throw new Error('Anthropic client not configured');
        }
        const response = await anthropicClient.messages.create({
            model: config_1.config.llmModel,
            max_tokens: 900,
            temperature: 0.2,
            system: systemPrompt,
            messages: [
                {
                    role: 'user',
                    content: userPrompt
                }
            ]
        });
        return response.content
            .filter((chunk) => chunk.type === 'text')
            .map((chunk) => ('text' in chunk ? chunk.text : ''))
            .join('\n');
    }
    if (!openaiClient) {
        throw new Error('OpenAI client not configured');
    }
    const response = await openaiClient.responses.create({
        model: config_1.config.llmModel,
        temperature: 0.2,
        max_output_tokens: 900,
        instructions: systemPrompt,
        input: [
            {
                role: 'user',
                content: [{ type: 'input_text', text: userPrompt }]
            }
        ]
    });
    const fallback = response.output
        ?.map((item) => ('content' in item ? item.content?.map((c) => c.text ?? '').join('') : ''))
        .join('\n');
    return response.output_text ?? fallback ?? '';
};
exports.generateAnswer = generateAnswer;
