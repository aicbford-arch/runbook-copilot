type QdrantFilter = {
  must?: any[];
  must_not?: any[];
  should?: any[];
};

export const infrastructureChangeFilter = (): QdrantFilter => ({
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
