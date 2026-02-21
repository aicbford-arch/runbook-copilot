const axios = require('axios');
const dayjs = require('dayjs');
const config = require('../config');
const mockAlerts = require('../data/opsgenie-alerts.sample.json');

const useMock = !config.opsgenie.apiKey;

const client = axios.create({
  baseURL: `${config.opsgenie.baseUrl}/v2`,
  headers: {
    'Content-Type': 'application/json',
    ...(config.opsgenie.apiKey ? { Authorization: `GenieKey ${config.opsgenie.apiKey}` } : {}),
  },
  timeout: 10000,
});

function normalizeAlert(alert) {
  return {
    id: alert.id,
    source: 'opsgenie',
    incidentId: alert.tinyId || alert.incident_id || alert.incidentId,
    service: alert.integration?.name || alert.service || 'unknown',
    summary: alert.message || alert.summary || 'Opsgenie alert',
    status: alert.status,
    startedAt: alert.createdAt || alert.created_at,
    endedAt: alert.closedAt || alert.resolved_at || null,
    severity: alert.priority,
    raw: alert,
  };
}

async function fetchAlerts({ incidentId, teamIds = [], since, until }) {
  if (useMock) {
    return mockAlerts
      .filter((alert) => {
        if (incidentId && alert.incident_id !== incidentId) return false;
        if (since && dayjs(alert.created_at).isBefore(dayjs(since))) return false;
        if (until && dayjs(alert.created_at).isAfter(dayjs(until))) return false;
        return true;
      })
      .map(normalizeAlert);
  }

  const payload = {
    query: [],
    limit: 100,
  };

  if (incidentId) payload.query.push(`incidentId:${incidentId}`);
  if (teamIds.length) payload.query.push(`team:${teamIds.join(' OR ')}`);
  if (since) payload.query.push(`createdAt >= ${dayjs(since).toISOString()}`);
  if (until) payload.query.push(`createdAt <= ${dayjs(until).toISOString()}`);

  try {
    const { data } = await client.post('/alerts/search', payload);
    const alerts = data.data || [];
    return alerts.map(normalizeAlert);
  } catch (error) {
    const err = new Error(
      `Opsgenie API error: ${error.response?.status || ''} ${error.message}`.trim()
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
