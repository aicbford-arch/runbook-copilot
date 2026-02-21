import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { z } from 'zod';
import { config } from './config';
import { handleQuery } from './handlers/queryHandler';
import { handleWhatChanged } from './handlers/whatChangedHandler';
import { handlePostmortem } from './handlers/postmortemHandler';
import { logger } from './utils/logger';

const app = express();

// Enable CORS for the Vercel frontend
app.use(cors({
  origin: 'https://runbook-copilot-six.vercel.app',
  methods: ['GET', 'POST', 'OPTIONS'],
  credentials: true
}));

app.use(express.json({ limit: '2mb' }));

const asyncHandler = (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

const querySchema = z.object({
  question: z.string().min(1),
  topK: z.number().int().min(1).max(25).optional()
});

const whatChangedSchema = z.object({
  question: z.string().optional(),
  from: z.string().min(1),
  to: z.string().min(1),
  topK: z.number().int().min(1).max(25).optional()
});

const postmortemSchema = z.object({
  incident: z.string().min(1),
  additionalContext: z.string().optional(),
  topK: z.number().int().min(1).max(25).optional()
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'query-engine' });
});

app.post(
  '/query',
  asyncHandler(async (req, res) => {
    const payload = querySchema.parse(req.body);
    const response = await handleQuery(payload);
    res.json(response);
  })
);

app.post(
  '/what-changed',
  asyncHandler(async (req, res) => {
    const payload = whatChangedSchema.parse(req.body);
    const response = await handleWhatChanged(payload);
    res.json(response);
  })
);

app.post(
  '/postmortem',
  asyncHandler(async (req, res) => {
    const payload = postmortemSchema.parse(req.body);
    const response = await handlePostmortem(payload);
    res.json(response);
  })
);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error(err.message, err);
  res.status(400).json({ error: err.message });
});

app.listen(config.port, () => {
  logger.info(`RunBook Co-Pilot Query Engine listening on :${config.port}`);
});
