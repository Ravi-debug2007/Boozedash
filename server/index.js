import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import verificationRoutes from './routes/verification.js';
import ordersRoutes from './routes/orders.js';
import handoverRoutes from './routes/handover.js';
import { ensureSession, COOKIE_SECRET } from './middleware/authSession.js';
import { query } from './db/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with credentials (HttpOnly cookies enabled)
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Session-ID']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(COOKIE_SECRET));

// Session tracking middleware
app.use(ensureSession);

// Rate limiter for verification endpoints to prevent brute forcing
const apiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 40,
  message: { error: 'Too many verification attempts. Please try again in a few minutes.' }
});

app.use('/api/verification', apiLimiter, verificationRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/handover', handoverRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    system: 'BoozeDash Verification & Handover Engine v2 (Compliant Build)',
    sessionId: req.sessionId,
    timestamp: new Date().toISOString()
  });
});

// Audit trail viewer endpoint for demo verification
app.get('/api/audit-logs', async (req, res) => {
  try {
    const auditLogs = await query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 20');
    const attempts = await query('SELECT id, session_id, age_check_passed, liveness_passed, status, data_purged, created_at FROM verification_attempts ORDER BY created_at DESC LIMIT 10');
    const passes = await query('SELECT id, session_id, pass_token_id, expires_at, created_at FROM verified_passes ORDER BY created_at DESC LIMIT 10');

    res.json({
      auditLogs,
      verificationAttempts: attempts,
      verifiedPasses: passes
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 BoozeDash Backend Engine v2 running on http://localhost:${PORT}`);
  console.log(`🛡️ HttpOnly Cookie Session Management & Signed JWT Active`);
  console.log(`🧹 Data Minimization & Audit Logger Active`);
  console.log(`=================================================`);
});
