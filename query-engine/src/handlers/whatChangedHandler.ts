import { config } from '../config';
import { embedText } from '../services/embeddings';
import { generateAnswer } from '../services/llm';
import { semanticSearch, timeRangeFilter } from '../services/qdrant';
import { infrastructureChangeFilter } from '../services/git';
import { WhatChangedPayload, QueryResponse } from '../types';
import { confidenceFromScores } from '../utils/confidence';
import { buildContextString, dedupeSources } from './utils';

export const handleWhatChanged = async (payload: WhatChangedPayload): Promise<QueryResponse> => {
  if (!payload.from || !payload.to) {
    throw new Error('from and to timestamps are required');
  }

  const question =
    payload.question ?? `Summarize infrastructure changes between ${payload.from} and ${payload.to}`;

  const embedding = await embedText(question);
  const filter = timeRangeFilter(payload.from, payload.to, infrastructureChangeFilter());
  const contexts = await semanticSearch(embedding, payload.topK ?? config.defaultTopK, filter);

  const answer = await generateAnswer({
    question,
    context: buildContextString(contexts),
    mode: 'what-changed',
    additionalInstructions: 'Highlight infra/IaC modifications, services impacted, and potential risks.'
  });

  return {
    answer,
    sources: dedupeSources(contexts),
    confidence: confidenceFromScores(contexts.map((ctx) => ctx.score)),
    mode: 'what-changed'
  };
};
