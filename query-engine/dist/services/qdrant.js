"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.timeRangeFilter = exports.semanticSearch = void 0;
const js_client_rest_1 = require("@qdrant/js-client-rest");
const config_1 = require("../config");
const client = new js_client_rest_1.QdrantClient({
    url: config_1.config.qdrantUrl,
    apiKey: config_1.config.qdrantApiKey,
    checkCompatibility: false
});
const semanticSearch = async (vector, topK = config_1.config.defaultTopK, filter) => {
    const results = await client.search(config_1.config.qdrantCollection, {
        vector,
        limit: topK,
        filter,
        with_payload: true,
        with_vector: false
    });
    return results.map((point) => {
        const payload = (point.payload ?? {});
        const text = typeof payload.text === 'string' ? payload.text : '';
        return {
            text,
            metadata: payload,
            score: point.score ?? 0
        };
    });
};
exports.semanticSearch = semanticSearch;
const timeRangeFilter = (from, to, extra) => {
    const filter = {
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
exports.timeRangeFilter = timeRangeFilter;
