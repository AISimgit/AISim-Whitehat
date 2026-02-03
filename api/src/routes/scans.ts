import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authenticateToken, authenticateApiKey } from './auth.js';

const router = Router();

// In-memory store for scans (use PostgreSQL in production)
interface Scan {
  id: string;
  userId: string;
  target: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  agents: string[];
  findings: any[];
  startedAt: string;
  completedAt?: string;
  riskScore?: number;
}

const scans: Map<string, Scan> = new Map();

// Either JWT or API key auth
function authenticate(req: Request, res: Response, next: Function) {
  const authHeader = req.headers['authorization'];
  const apiKey = req.headers['x-api-key'];

  if (authHeader) {
    return authenticateToken(req, res, next);
  } else if (apiKey) {
    return authenticateApiKey(req, res, next);
  }

  res.status(401).json({ error: 'Authentication required' });
}

// Create new scan
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { target, agents = ['scanner', 'infra', 'auth', 'api', 'compliance'] } = req.body;
    const user = (req as any).user;

    if (!target) {
      return res.status(400).json({ error: 'Target path required' });
    }

    const scan: Scan = {
      id: uuidv4(),
      userId: user.id,
      target,
      status: 'pending',
      agents,
      findings: [],
      startedAt: new Date().toISOString()
    };

    scans.set(scan.id, scan);

    // In production, this would queue a job
    // For now, simulate async processing
    setTimeout(() => {
      const s = scans.get(scan.id);
      if (s) {
        s.status = 'running';
      }
    }, 500);

    setTimeout(() => {
      const s = scans.get(scan.id);
      if (s) {
        s.status = 'completed';
        s.completedAt = new Date().toISOString();
        s.riskScore = Math.floor(Math.random() * 60) + 20; // Demo score
        s.findings = [
          {
            id: 'SCN-001',
            agent: 'scanner',
            severity: 'high',
            type: 'hardcoded_secret',
            message: 'Potential API key found',
            file: 'src/config.ts',
            line: 42
          }
        ];
      }
    }, 5000);

    res.status(201).json({
      id: scan.id,
      status: scan.status,
      message: 'Scan queued',
      pollUrl: `/api/scans/${scan.id}`
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create scan' });
  }
});

// Get scan status
router.get('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const scan = scans.get(req.params.id);
    const user = (req as any).user;

    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }

    if (scan.userId !== user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(scan);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get scan' });
  }
});

// List user's scans
router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const userScans = Array.from(scans.values())
      .filter(s => s.userId === user.id)
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

    res.json({
      scans: userScans,
      total: userScans.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to list scans' });
  }
});

// Cancel scan
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const scan = scans.get(req.params.id);
    const user = (req as any).user;

    if (!scan) {
      return res.status(404).json({ error: 'Scan not found' });
    }

    if (scan.userId !== user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (scan.status === 'completed' || scan.status === 'failed') {
      return res.status(400).json({ error: 'Cannot cancel completed scan' });
    }

    scan.status = 'failed';
    scan.completedAt = new Date().toISOString();

    res.json({ message: 'Scan cancelled' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel scan' });
  }
});

export { router as scansRouter };
