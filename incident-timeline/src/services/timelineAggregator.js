const dayjs = require('dayjs');
const config = require('../config');
const pagerDuty = require('../connectors/pagerdutyClient');
const opsgenie = require('../connectors/opsgenieClient');
const deployments = require('../data/deployments.sample.json');
const runbookChanges = require('../data/runbook-changes.sample.json');

function filterByWindow(items, since, until, timestampKey) {
  return items.filter((item) => {
    const ts = item[timestampKey];
    if (!ts) return false;
    if (since && dayjs(ts).isBefore(dayjs(since))) return false;
    if (until && dayjs(ts).isAfter(dayjs(until))) return false;
    return true;
  });
}

function mapDeploymentToEvent(deployment) {
  return {
    id: deployment.id,
    source: 'deployments',
    type: 'deployment',
    incidentId: null,
    service: deployment.service,
    summary: `Deployment ${deployment.version}`,
    status: 'completed',
    startedAt: deployment.deployed_at,
    endedAt: deployment.deployed_at,
    metadata: {
      version: deployment.version,
      initiatedBy: deployment.initiated_by,
      notes: deployment.notes,
    },
  };
}

function mapRunbookChangeToEvent(change) {
  return {
    id: change.id,
    source: 'runbook',
    type: change.change_type || 'runbook-change',
    incidentId: null,
    service: change.service,
    summary: change.summary,
    status: 'updated',
    startedAt: change.changed_at,
    endedAt: change.changed_at,
    metadata: {
      author: change.author,
    },
  };
}

async function buildTimeline({ incidentId, service, since, until }) {
  const windowStart = since || dayjs().subtract(config.timeline.defaultLookbackHours, 'hour').toISOString();
  const windowEnd = until || dayjs().toISOString();

  const pagerDutyServiceIds = service ? [service] : config.pagerDuty.defaultServices;
  const opsgenieTeams = service ? [service] : config.opsgenie.defaultTeams;

  const [pagerDutyAlerts, opsgenieAlerts] = await Promise.all([
    pagerDuty.fetchAlerts({ incidentId, serviceIds: pagerDutyServiceIds, since: windowStart, until: windowEnd }),
    opsgenie.fetchAlerts({ incidentId, teamIds: opsgenieTeams, since: windowStart, until: windowEnd }),
  ]);

  const deploymentEvents = filterByWindow(
    deployments.filter((d) => (service ? d.service === service : true)),
    windowStart,
    windowEnd,
    'deployed_at'
  ).map(mapDeploymentToEvent);

  const runbookEvents = filterByWindow(
    runbookChanges.filter((c) => (service ? c.service === service : true)),
    windowStart,
    windowEnd,
    'changed_at'
  ).map(mapRunbookChangeToEvent);

  const rawEvents = [...pagerDutyAlerts, ...opsgenieAlerts, ...deploymentEvents, ...runbookEvents];

  const events = rawEvents
    .map((event) => ({
      ...event,
      type: event.type || 'alert',
    }))
    .sort((a, b) => dayjs(a.startedAt).valueOf() - dayjs(b.startedAt).valueOf());

  return {
    incidentId: incidentId || null,
    service: service || null,
    range: {
      since: windowStart,
      until: windowEnd,
    },
    counts: {
      total: events.length,
      bySource: events.reduce((acc, event) => {
        acc[event.source] = (acc[event.source] || 0) + 1;
        return acc;
      }, {}),
    },
    events,
  };
}

module.exports = {
  buildTimeline,
  mapDeploymentToEvent,
  mapRunbookChangeToEvent,
};
