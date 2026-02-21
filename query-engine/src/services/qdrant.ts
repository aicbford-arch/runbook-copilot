import { QdrantClient } from '@qdrant/js-client-rest';
import { config } from '../config';
import { RetrievedContext } from '../types';

type QdrantFilter = {
  must?: any[];
  must_not?: any[];
  should?: any[];
};

const client = new QdrantClient({
  url: config.qdrantUrl,
  apiKey: config.qdrantApiKey,
  checkCompatibility: false
});

export const semanticSearch = async (
  vector: number[],
  topK = config.defaultTopK,
  filter?: QdrantFilter
): Promise<RetrievedContext[]> => {
  const results = await client.search(config.qdrantCollection, {
    vector,
    limit: topK,
    filter,
    with_payload: true,
    with_vector: false
  });

  return results.map((point) => {
    const payload = (point.payload ?? {}) as Record<string, unknown>;
    const text = typeof payload.text === 'string' ? payload.text : '';

    return {
      text,
      metadata: payload,
      score: point.score ?? 0
    } satisfies RetrievedContext;
  });
};

export const timeRangeFilter = (from: string, to: string, extra?: QdrantFilter): QdrantFilter => {
  const filter: QdrantFilter = {
    must: [
      {
        key: 'timestamp',
        range: {
          gte: new Date(from).getTime(),
          lte: new Date(to).getTime()
        }
      }
    ]
  };

  if (extra?.must?.length) {
    filter.must?.push(...extra.must);
  }
  if (extra?.must_not?.length) {
    filter.must_not = [...(filter.must_not ?? []), ...extra.must_not];
  }
  if (extra?.should?.length) {
    filter.should = [...(filter.should ?? []), ...extra.should];
  }

  return filter;
};
