import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { infoRouter } from './routes/info.js';
import { healthRouter } from './routes/health.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: '*', // tighten this to your app's domain in production
  methods: ['GET', 'POST'],
}));

app.use(express.json());

// Rate limiting — prevents abuse (100 requests per 15 min per IP)
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
}));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/health', healthRouter);
app.use('/info', infoRouter);

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ yt-dlp API running on port ${PORT}`);
});
