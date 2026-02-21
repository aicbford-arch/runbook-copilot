import { config } from '../config';
import { embedText } from '../services/embeddings';
import { generateAnswer } from '../services/llm';
import { semanticSearch } from '../services/qdrant';
import { QueryPayload, QueryResponse } from '../types';
import { confidenceFromScores } from '../utils/confidence';
import { buildContextString, dedupeSources } from './utils';

export const handleQuery = async (payload: QueryPayload): Promise<QueryResponse> => {
  if (!payload.question) {
    throw new Error('question is required');
  }

  const embedding = await embedText(payload.question);
  const contexts = await semanticSearch(embedding, payload.topK ?? config.defaultTopK);
  const answer = await generateAnswer({
    question: payload.question,
    context: buildContextString(contexts),
    mode: 'query'
  });

  return {
    answer,
    sources: dedupeSources(contexts),
    confidence: confidenceFromScores(contexts.map((ctx) => ctx.score)),
    mode: 'query'
  };
};
