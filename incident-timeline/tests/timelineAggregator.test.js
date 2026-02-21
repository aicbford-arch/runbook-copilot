const dayjs = require('dayjs');

jest.mock('../src/connectors/pagerdutyClient', () => ({
  fetchAlerts: jest.fn(() =>
    Promise.resolve([
      {
        id: 'pd-1',
        source: 'pagerduty',
        incidentId: 'INC-42',
        service: 'payments-api',
        summary: 'PD event',
        status: 'triggered',
        startedAt: '2025-03-01T10:00:00Z',
      },
    ])
  ),
}));

jest.mock('../src/connectors/opsgenieClient', () => ({
  fetchAlerts: jest.fn(() =>
    Promise.resolve([
      {
        id: 'og-1',
        source: 'opsgenie',
        incidentId: 'INC-42',
        service: 'payments-api',
        summary: 'OG event',
        status: 'open',
        startedAt: '2025-03-01T10:05:00Z',
      },
    ])
  ),
}));

const { buildTimeline } = require('../src/services/timelineAggregator');

describe('timelineAggregator', () => {
  it('merges alerts, deployments, and runbook changes', async () => {
    const since = dayjs('2025-02-28T00:00:00Z').toISOString();
    const until = dayjs('2025-03-02T00:00:00Z').toISOString();
    const timeline = await buildTimeline({
      incidentId: 'INC-42',
      service: 'payments-api',
      since,
      until,
    });

    expect(timeline.events.length).toBeGreaterThanOrEqual(4);
    const sources = timeline.events.map((event) => event.source);
    expect(sources).toEqual(expect.arrayContaining(['pagerduty', 'opsgenie', 'deployments', 'runbook']));
  });
});
