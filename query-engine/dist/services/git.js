"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.infrastructureChangeFilter = void 0;
const infrastructureChangeFilter = () => ({
    must: [
        {
            key: 'type',
            match: { value: 'commit' }
        }
    ],
    should: [
        { key: 'category', match: { value: 'infrastructure' } },
        { key: 'category', match: { value: 'iac' } },
        { key: 'category', match: { value: 'kubernetes' } },
        { key: 'category', match: { value: 'terraform' } }
    ]
});
exports.infrastructureChangeFilter = infrastructureChangeFilter;
