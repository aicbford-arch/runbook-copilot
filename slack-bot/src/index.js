require('dotenv').config();

const { App } = require('@slack/bolt');
const axios = require('axios');

const {
  SLACK_SIGNING_SECRET,
  SLACK_BOT_TOKEN,
  SLACK_APP_TOKEN,
  PORT,
  WS3_BASE_URL = 'http://localhost:4000',
  WS3_TIMEOUT_MS = 20000
} = process.env;

if (!SLACK_SIGNING_SECRET || !SLACK_BOT_TOKEN) {
  throw new Error('SLACK_SIGNING_SECRET and SLACK_BOT_TOKEN are required');
}

const app = new App({
  signingSecret: SLACK_SIGNING_SECRET,
  token: SLACK_BOT_TOKEN,
  socketMode: Boolean(SLACK_APP_TOKEN),
  appToken: SLACK_APP_TOKEN,
  port: PORT || 3000
});

const ws3Client = axios.create({
  baseURL: WS3_BASE_URL.replace(/\/$/, ''),
  timeout: Number(WS3_TIMEOUT_MS)
});

const buildAnswerBlocks = ({ title, query, answer, sources = [], confidence, mode }) => {
  const blocks = [];

  if (title) {
    blocks.push({
      type: 'header',
      text: {
        type: 'plain_text',
        text: title,
        emoji: true
      }
    });
  }

  if (query) {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Prompt:* ${query}`
      }
    });
  }

  blocks.push({
    type: 'section',
    text: {
      type: 'mrkdwn',
      text: answer?.trim() || '_No answer returned from the query engine._'
    }
  });

  const contextElements = [];

  if (mode) {
    contextElements.push({
      type: 'mrkdwn',
      text: `Mode: *${mode}*`
    });
  }

  if (typeof confidence === 'number') {
    const asPct = Math.round(confidence * 100);
    contextElements.push({
      type: 'mrkdwn',
      text: `Confidence: *${asPct}%*`
    });
  }

  const formattedSources = formatSources(sources);
  if (formattedSources) {
    contextElements.push({
      type: 'mrkdwn',
      text: `Sources: ${formattedSources}`
    });
  }

  if (contextElements.length) {
    blocks.push({
      type: 'context',
      elements: contextElements
    });
  }

  return blocks;
};

const formatSources = (sources = []) => {
  if (!Array.isArray(sources) || sources.length === 0) return '';

  const parts = sources.map((source, idx) => {
    if (!source) return null;
    if (typeof source === 'string') return source;

    const label = source.label || source.title || source.name || `Source ${idx + 1}`;
    return source.url ? `<${source.url}|${label}>` : label;
  }).filter(Boolean);

  return parts.join(' • ');
};

const callWs3 = async (path, payload, logger) => {
  try {
    const response = await ws3Client.post(path, payload);
    return response.data;
  } catch (error) {
    logger?.error('WS-3 query failed', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Query engine request failed');
  }
};

app.command('/runbook', async ({ ack, respond, command, logger }) => {
  await ack();

  const question = command.text?.trim();
  if (!question) {
    await respond({
      text: 'Please provide a runbook question, e.g. `/runbook how do I restart the checkout service?`',
      response_type: 'ephemeral'
    });
    return;
  }

  try {
    const data = await callWs3('/query', { question }, logger);
    const blocks = buildAnswerBlocks({
      title: 'Runbook Search',
      query: question,
      ...data
    });

    await respond({
      response_type: 'ephemeral',
      text: data?.answer || 'Runbook response ready',
      blocks
    });
  } catch (error) {
    await respond({
      response_type: 'ephemeral',
      text: `Runbook lookup failed: ${error.message}`
    });
  }
});

app.command('/incident', async ({ ack, respond, command, logger }) => {
  await ack();

  const { question, from, to } = parseIncidentCommand(command.text || '');

  if (!question) {
    await respond({
      response_type: 'ephemeral',
      text: 'Usage: `/incident what changed --from 2025-02-01T00:00Z --to 2025-02-05T00:00Z`'
    });
    return;
  }

  try {
    const payload = { question };
    if (from) payload.from = from;
    if (to) payload.to = to;

    const data = await callWs3('/what-changed', payload, logger);
    const blocks = buildAnswerBlocks({
      title: 'Incident Timeline / What Changed',
      query: question,
      ...data
    });

    await respond({
      response_type: 'ephemeral',
      text: data?.answer || 'Incident findings ready',
      blocks
    });
  } catch (error) {
    await respond({
      response_type: 'ephemeral',
      text: `Incident lookup failed: ${error.message}`
    });
  }
});

app.command('/postmortem', async ({ ack, respond, command, logger }) => {
  await ack();

  const { incident, additionalContext } = parsePostmortemCommand(command.text || '');

  if (!incident) {
    await respond({
      response_type: 'ephemeral',
      text: 'Usage: `/postmortem incident PD-123 latency spike | context checkout service outage`'
    });
    return;
  }

  try {
    const data = await callWs3('/postmortem', {
      incident,
      additionalContext
    }, logger);

    const blocks = buildAnswerBlocks({
      title: 'Postmortem Draft',
      query: incident,
      ...data
    });

    await respond({
      response_type: 'ephemeral',
      text: data?.answer || 'Postmortem draft ready',
      blocks
    });
  } catch (error) {
    await respond({
      response_type: 'ephemeral',
      text: `Postmortem generation failed: ${error.message}`
    });
  }
});

app.event('app_mention', async ({ event, say, logger }) => {
  const prompt = stripMentions(event.text || '').trim();
  if (!prompt) {
    await say('Hi! Try asking me a runbook or incident question.');
    return;
  }

  try {
    const data = await callWs3('/query', { question: prompt }, logger);
    const blocks = buildAnswerBlocks({
      title: 'RunBook Co-Pilot',
      query: prompt,
      ...data
    });
    await say({ blocks, text: data?.answer || 'Here you go!' });
  } catch (error) {
    await say(`Sorry, I could not fetch an answer: ${error.message}`);
  }
});

app.message(async ({ message, say, logger }) => {
  if (message.subtype || message.channel_type !== 'im') {
    return;
  }

  const prompt = (message.text || '').trim();
  if (!prompt) return;

  try {
    const data = await callWs3('/query', { question: prompt }, logger);
    const blocks = buildAnswerBlocks({
      title: 'RunBook Co-Pilot',
      query: prompt,
      ...data
    });
    await say({ blocks, text: data?.answer || 'Here you go!' });
  } catch (error) {
    await say(`Sorry, I could not fetch an answer: ${error.message}`);
  }
});

const parseIncidentCommand = (text) => {
  const result = { question: '', from: null, to: null };
  if (!text) return result;

  let remainder = text;
  const flagRegex = /--?(from|to)=([^\s]+)/gi;

  remainder = remainder.replace(flagRegex, (_, key, value) => {
    result[key.toLowerCase()] = value;
    return '';
  }).trim();

  result.question = remainder;
  return result;
};

const parsePostmortemCommand = (text) => {
  const parts = text.split('|').map((part) => part.trim());
  const result = { incident: '', additionalContext: '' };

  parts.forEach((part) => {
    if (part.toLowerCase().startsWith('context')) {
      result.additionalContext = part.replace(/^(context|ctx)[:=]?/i, '').trim();
    } else if (part.toLowerCase().startsWith('incident')) {
      result.incident = part.replace(/^incident[:=]?/i, '').trim();
    } else if (!result.incident) {
      result.incident = part;
    } else {
      result.additionalContext = part;
    }
  });

  result.incident = result.incident.trim();
  result.additionalContext = result.additionalContext.trim();
  return result;
};

const stripMentions = (text) => text.replace(/<@[^>]+>/g, ' ').replace(/\s+/g, ' ');

(async () => {
  try {
    await app.start();
    console.log('⚡️ RunBook Co-Pilot Slack bot is running');
  } catch (error) {
    console.error('Unable to start Slack bot', error);
    process.exit(1);
  }
})();
