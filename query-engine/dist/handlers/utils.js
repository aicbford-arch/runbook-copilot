"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dedupeSources = exports.buildContextString = void 0;
const buildContextString = (contexts) => contexts
    .map((ctx, idx) => {
    const sourceId = ctx.metadata?.source_id ?? ctx.metadata?.path ?? `chunk-${idx + 1}`;
    const headerParts = [
        `Source: [${sourceId}]`,
        ctx.metadata?.repo ? `Repo: ${ctx.metadata.repo}` : undefined,
        ctx.metadata?.path ? `Path: ${ctx.metadata.path}` : undefined,
        ctx.metadata?.commit ? `Commit: ${ctx.metadata.commit}` : undefined
    ].filter(Boolean);
    return `${headerParts.join(' | ')}\n${ctx.text}`;
})
    .join('\n---\n');
exports.buildContextString = buildContextString;
const dedupeSources = (contexts) => {
    const map = new Map();
    contexts.forEach((ctx, idx) => {
        const id = ctx.metadata?.source_id ?? ctx.metadata?.path ?? `chunk-${idx + 1}`;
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
exports.dedupeSources = dedupeSources;
