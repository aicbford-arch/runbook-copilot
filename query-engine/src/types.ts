export interface SourceCitation {
  id: string;
  path?: string;
  repo?: string;
  commit?: string;
  type?: string;
  score: number;
}

export interface QueryResponse {
  answer: string;
  sources: SourceCitation[];
  confidence: number;
  mode: 'query' | 'what-changed' | 'postmortem';
}

export interface QueryPayload {
  question: string;
  topK?: number;
}

export interface WhatChangedPayload {
  question?: string;
  from: string;
  to: string;
  topK?: number;
}

export interface PostmortemPayload {
  incident: string;
  additionalContext?: string;
  topK?: number;
}

export interface RetrievedContext {
  text: string;
  metadata: Record<string, any>;
  score: number;
}
