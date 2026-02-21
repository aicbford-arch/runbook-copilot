const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  pagerDuty: {
    apiKey: process.env.PAGERDUTY_API_KEY || '',
    baseUrl: process.env.PAGERDUTY_BASE_URL || 'https://api.pagerduty.com',
    defaultServices: (process.env.PAGERDUTY_SERVICE_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  },
  opsgenie: {
    apiKey: process.env.OPSGENIE_API_KEY || '',
    baseUrl: process.env.OPSGENIE_BASE_URL || 'https://api.opsgenie.com',
    defaultTeams: (process.env.OPSGENIE_TEAM_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  },
  timeline: {
    defaultLookbackHours: parseInt(process.env.TIMELINE_LOOKBACK_HOURS || '24', 10),
  },
  server: {
    port: parseInt(process.env.PORT || '4004', 10),
  },
};
