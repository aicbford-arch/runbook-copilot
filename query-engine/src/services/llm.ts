import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config';

const openaiClient = config.openaiApiKey ? new OpenAI({ apiKey: config.openaiApiKey }) : undefined;
const anthropicClient = config.anthropicApiKey ? new Anthropic({ apiKey: config.anthropicApiKey }) : undefined;

interface LLMInput {
  question: string;
  context: string;
  mode: 'query' | 'what-changed' | 'postmortem';
  additionalInstructions?: string;
}

const systemPrompt = `You are RunBook Co-Pilot, a DevOps incident assistant. Use only the provided context to answer. Cite sources using [source-id] tags that correspond to the supplied metadata.
If the answer is unknown, reply with "I don't have enough information".`;

const buildUserPrompt = ({ question, context, mode, additionalInstructions }: LLMInput): string => {
  const header = `Mode: ${mode}\nQuestion: ${question}`;
  const contextBlock = `Context:\n${context}`;
  const extra = additionalInstructions ? `Instructions: ${additionalInstructions}` : '';
  return `${header}\n\n${contextBlock}\n\n${extra}`.trim();
};

export const generateAnswer = async (input: LLMInput): Promise<string> => {
  const userPrompt = buildUserPrompt(input);

  if (config.llmProvider === 'anthropic') {
    if (!anthropicClient) {
      throw new Error('Anthropic client not configured');
    }
    const response = await anthropicClient.messages.create({
      model: config.llmModel,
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
    model: config.llmModel,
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
    ?.map((item: any) => ('content' in item ? item.content?.map((c: any) => c.text ?? '').join('') : ''))
    .join('\n');

  return response.output_text ?? fallback ?? '';
};
