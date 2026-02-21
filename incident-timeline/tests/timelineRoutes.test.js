const request = require('supertest');

jest.mock('../src/services/timelineAggregator', () => ({
  buildTimeline: jest.fn(() =>
    Promise.resolve({
      incidentId: 'INC-42',
      service: 'payments-api',
      range: {
        since: '2025-03-01T00:00:00Z',
        until: '2025-03-01T12:00:00Z',
      },
      counts: { total: 2, bySource: { pagerduty: 1, opsgenie: 1 } },
      events: [],
    })
  ),
}));

const app = require('../src/app');
const { buildTimeline } = require('../src/services/timelineAggregator');

describe('GET /timeline', () => {
  it('returns a timeline payload', async () => {
    const response = await request(app).get('/timeline?incidentId=INC-42');
    expect(response.status).toBe(200);
    expect(response.body.incidentId).toBe('INC-42');
    expect(buildTimeline).toHaveBeenCalledWith({ incidentId: 'INC-42', service: undefined, since: undefined, until: undefined });
  });
});
