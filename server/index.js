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

// Enable CORS for frontend clients (Vite dev server, Capacitor webviews, production)
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Razorpay-Signature', 'X-Webhook-Signature']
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
app.use((err, req, res, next) => {
  console.error('[Payment Server Error]:', err);
  res.status(500).json({
    error: 'Internal Payment Server Error',
    message: err.message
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
