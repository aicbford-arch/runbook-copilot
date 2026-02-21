const express = require('express');
const { buildTimeline } = require('../services/timelineAggregator');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { incidentId, service, since, until } = req.query;
    const timeline = await buildTimeline({ incidentId, service, since, until });
    res.json(timeline);
  } catch (error) {
    next(error);
  }
});

router.get('/:incidentId', async (req, res, next) => {
  try {
    const { incidentId } = req.params;
    const { service, since, until } = req.query;
    const timeline = await buildTimeline({ incidentId, service, since, until });
    res.json(timeline);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
