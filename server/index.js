import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { paymentRouter } from './routes/paymentRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from workspace root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const app = express();
const PORT = process.env.PORT || 5001;

const TRUSTED_DEV_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173'
]);

function getAllowedOrigins() {
  const allowed = new Set();

  if (process.env.NODE_ENV !== 'production') {
    for (const origin of TRUSTED_DEV_ORIGINS) {
      allowed.add(origin);
    }
  }

  for (const vercelHost of [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
  ]) {
    if (vercelHost) {
      allowed.add(`https://${vercelHost.replace(/^https?:\/\//, '').trim()}`);
    }
  }

  if (process.env.ALLOWED_ORIGINS) {
    for (const raw of process.env.ALLOWED_ORIGINS.split(',')) {
      const cleaned = raw.trim().replace(/\/$/, '');
      if (cleaned) allowed.add(cleaned);
    }
  }

  return allowed;
}

// Enable strict origin-checked CORS for trusted frontend clients & Vercel deployments
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin browser requests, server-to-server calls, and payment webhooks (no Origin header)
      if (!origin) {
        return callback(null, true);
      }
      const normalized = origin.replace(/\/$/, '');
      const allowedOrigins = getAllowedOrigins();
      if (allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      console.warn(`[CORS Blocked Origin]: ${origin}`);
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Razorpay-Signature',
      'X-Webhook-Signature',
      'X-Signature'
    ]
  })
);

// Capture raw body for secure cryptographic webhook signature verification
app.use(
  express.json({
    limit: '2mb',
    verify: (req, res, buf) => {
      req.rawBody = buf.toString('utf8');
    }
  })
);

app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'VijayRath Payment Server',
    timestamp: new Date().toISOString()
  });
});

// Mount Payment Router
app.use('/api/payment', paymentRouter);

// Global Error Handler
app.use((err, req, res, _next) => {
  if (err?.message === 'Origin not allowed by CORS policy') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Origin not allowed by CORS policy'
    });
  }
  console.error('[Payment Server Error]:', err);
  res.status(500).json({
    error: 'Internal Payment Server Error',
    message: process.env.NODE_ENV === 'production' ? 'Unexpected server error' : err.message
  });
});

// Run server directly when not imported as a module
const isDirectExecution = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('server/index.js');
if (isDirectExecution || process.env.RUN_STANDALONE === 'true') {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`VIJAYRATH PAYMENT SERVER RUNNING ON PORT ${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
    console.log(`Payment Config: http://localhost:${PORT}/api/payment/config`);
    console.log(`Webhook Receiver: http://localhost:${PORT}/api/payment/webhook`);
    console.log(`====================================================`);
  });
}
