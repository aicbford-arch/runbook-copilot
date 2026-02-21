"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const zod_1 = require("zod");
const config_1 = require("./config");
const queryHandler_1 = require("./handlers/queryHandler");
const whatChangedHandler_1 = require("./handlers/whatChangedHandler");
const postmortemHandler_1 = require("./handlers/postmortemHandler");
const logger_1 = require("./utils/logger");
const app = (0, express_1.default)();
// Enable CORS for the Vercel frontend
app.use((0, cors_1.default)({
    origin: 'https://runbook-copilot-six.vercel.app',
    methods: ['GET', 'POST', 'OPTIONS'],
    credentials: true
}));
app.use(express_1.default.json({ limit: '2mb' }));
const asyncHandler = (fn) => (req, res, next) => fn(req, res).catch(next);
const querySchema = zod_1.z.object({
    question: zod_1.z.string().min(1),
    topK: zod_1.z.number().int().min(1).max(25).optional()
});
const whatChangedSchema = zod_1.z.object({
    question: zod_1.z.string().optional(),
    from: zod_1.z.string().min(1),
    to: zod_1.z.string().min(1),
    topK: zod_1.z.number().int().min(1).max(25).optional()
});
const postmortemSchema = zod_1.z.object({
    incident: zod_1.z.string().min(1),
    additionalContext: zod_1.z.string().optional(),
    topK: zod_1.z.number().int().min(1).max(25).optional()
});
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'query-engine' });
});
app.post('/query', asyncHandler(async (req, res) => {
    const payload = querySchema.parse(req.body);
    const response = await (0, queryHandler_1.handleQuery)(payload);
    res.json(response);
}));
app.post('/what-changed', asyncHandler(async (req, res) => {
    const payload = whatChangedSchema.parse(req.body);
    const response = await (0, whatChangedHandler_1.handleWhatChanged)(payload);
    res.json(response);
}));
app.post('/postmortem', asyncHandler(async (req, res) => {
    const payload = postmortemSchema.parse(req.body);
    const response = await (0, postmortemHandler_1.handlePostmortem)(payload);
    res.json(response);
}));
app.use((err, _req, res, _next) => {
    logger_1.logger.error(err.message, err);
    res.status(400).json({ error: err.message });
});
app.listen(config_1.config.port, () => {
    logger_1.logger.info(`RunBook Co-Pilot Query Engine listening on :${config_1.config.port}`);
});
