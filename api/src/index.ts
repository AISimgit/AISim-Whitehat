import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { scansRouter } from './routes/scans.js';
import { authRouter } from './routes/auth.js';
import { reportsRouter } from './routes/reports.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Security middleware
app.use(helmet());

// CORS - Only allow specific origins
const allowedOrigins = (process.env.CORS_ORIGINS || 'https://whitehat.aisim.app').split(',');
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'aisim-whitehat-api',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/scans', scansRouter);
app.use('/api/reports', reportsRouter);

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════════════╗
  ║           AISim Whitehat API Server v1.0.0                   ║
  ╠═══════════════════════════════════════════════════════════════╣
  ║  Port: ${String(PORT).padEnd(54)}║
  ║  Health: http://localhost:${PORT}/health                       ║
  ║  Docs: https://whitehat.aisim.app/docs                       ║
  ╚═══════════════════════════════════════════════════════════════╝
  `);
});

export default app;
