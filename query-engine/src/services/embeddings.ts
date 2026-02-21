import OpenAI from 'openai';
import { config } from '../config';

if (!config.openaiApiKey) {
  throw new Error('OPENAI_API_KEY is required for embeddings');
}

const openai = new OpenAI({ apiKey: config.openaiApiKey });

export const embedText = async (text: string): Promise<number[]> => {
  const response = await openai.embeddings.create({
    input: text,
    model: config.embeddingModel
  });

  const embedding = response.data[0]?.embedding;
  if (!embedding) {
    throw new Error('Failed to generate embedding');
  }
  return embedding;
};
