import { RetrievedContext, SourceCitation } from '../types';

export const buildContextString = (contexts: RetrievedContext[]): string =>
  contexts
    .map((ctx, idx) => {
      const sourceId = (ctx.metadata?.source_id as string) ?? (ctx.metadata?.path as string) ?? `chunk-${idx + 1}`;
      const headerParts = [
        `Source: [${sourceId}]`,
        ctx.metadata?.repo ? `Repo: ${ctx.metadata.repo}` : undefined,
        ctx.metadata?.path ? `Path: ${ctx.metadata.path}` : undefined,
        ctx.metadata?.commit ? `Commit: ${ctx.metadata.commit}` : undefined
      ].filter(Boolean);
      return `${headerParts.join(' | ')}\n${ctx.text}`;
    })
    .join('\n---\n');

export const dedupeSources = (contexts: RetrievedContext[]): SourceCitation[] => {
  const map = new Map<string, SourceCitation>();
  contexts.forEach((ctx, idx) => {
    const id = (ctx.metadata?.source_id as string) ?? (ctx.metadata?.path as string) ?? `chunk-${idx + 1}`;
    if (!map.has(id)) {
      map.set(id, {
        id,
        path: ctx.metadata?.path,
        repo: ctx.metadata?.repo,
        commit: ctx.metadata?.commit,
        type: ctx.metadata?.type,
        score: ctx.score
      });
    }
  });
  return Array.from(map.values());
};
