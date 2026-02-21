import { config } from '../config';
import { embedText } from '../services/embeddings';
import { generateAnswer } from '../services/llm';
import { semanticSearch } from '../services/qdrant';
import { PostmortemPayload, QueryResponse } from '../types';
import { confidenceFromScores } from '../utils/confidence';
import { buildContextString, dedupeSources } from './utils';
import { postmortemInstructions } from '../templates/postmortem';

export const handlePostmortem = async (payload: PostmortemPayload): Promise<QueryResponse> => {
  if (!payload.incident) {
    throw new Error('incident description is required');
  }

  const question = `Generate a postmortem for: ${payload.incident}`;
  const embedding = await embedText(`${payload.incident}\n${payload.additionalContext ?? ''}`);
  const contexts = await semanticSearch(embedding, payload.topK ?? config.defaultTopK);

  const answer = await generateAnswer({
    question,
    context: buildContextString(contexts),
    mode: 'postmortem',
    additionalInstructions: `${postmortemInstructions}\nIf data is missing, call it out explicitly.`
  });

  return {
    answer,
    sources: dedupeSources(contexts),
    confidence: confidenceFromScores(contexts.map((ctx) => ctx.score)),
    mode: 'postmortem'
  };
};
