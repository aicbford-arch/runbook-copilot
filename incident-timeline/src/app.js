const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const timelineRoutes = require('./routes/timelineRoutes');

const app = express();

// Enable CORS for the Vercel frontend
app.use(cors({
  origin: 'https://runbook-copilot-six.vercel.app',
  methods: ['GET', 'POST', 'OPTIONS'],
  credentials: true
}));

app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'incident-timeline' });
});

app.use('/timeline', timelineRoutes);

app.use((err, _req, res, _next) => {
  console.error('Error handling request', err);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

module.exports = app;
