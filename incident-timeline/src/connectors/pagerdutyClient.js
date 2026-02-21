const axios = require('axios');
const dayjs = require('dayjs');
const config = require('../config');
const mockAlerts = require('../data/pagerduty-alerts.sample.json');

const useMock = !config.pagerDuty.apiKey;

const client = axios.create({
  baseURL: config.pagerDuty.baseUrl,
  headers: {
    Accept: 'application/vnd.pagerduty+json;version=2',
    'Content-Type': 'application/json',
    ...(config.pagerDuty.apiKey
      ? { Authorization: `Token token=${config.pagerDuty.apiKey}` }
      : {}),
  },
  timeout: 10000,
});

function normalizeAlert(alert) {
  return {
    id: alert.id,
    source: 'pagerduty',
    incidentId: alert.incident?.id || alert.incident_id,
    service: alert.service?.summary || alert.service?.id || alert.service || 'unknown',
    summary: alert.summary || alert.body?.details || 'PagerDuty alert',
    status: alert.status,
    startedAt: alert.created_at,
    endedAt: alert.resolved_at || null,
    severity: alert.severity,
    raw: alert,
  };
}

async function fetchAlerts({ incidentId, serviceIds = [], since, until }) {
  if (useMock) {
    return mockAlerts
      .filter((alert) => {
        if (incidentId && alert.incident_id !== incidentId) return false;
        if (serviceIds.length && !serviceIds.includes(alert.service)) return false;
        if (since && dayjs(alert.created_at).isBefore(dayjs(since))) return false;
        if (until && dayjs(alert.created_at).isAfter(dayjs(until))) return false;
        return true;
      })
      .map(normalizeAlert);
  }

  const params = {
    limit: 100,
  };

  if (since) params.since = dayjs(since).toISOString();
  if (until) params.until = dayjs(until).toISOString();
  if (serviceIds.length) params['service_ids[]'] = serviceIds;

  try {
    const endpoint = incidentId ? `/incidents/${incidentId}/alerts` : '/alerts';
    const { data } = await client.get(endpoint, { params });
    const alerts = incidentId ? data.alerts || [] : data.alerts || [];
    return alerts.map(normalizeAlert);
  } catch (error) {
    const err = new Error(
      `PagerDuty API error: ${error.response?.status || ''} ${error.message}`.trim()
    );
    err.cause = error;
    throw err;
  }
}

module.exports = {
  fetchAlerts,
  normalizeAlert,
  useMock,
};
