import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../db';
import { logActivity } from '../middleware/audit';

const router = Router();

// POST log registration activity
router.post('/register-audit', async (req: AuthenticatedRequest, res: Response) => {
  const { email, name, status } = req.body;
  const ip = req.ip;
  const userAgent = req.headers['user-agent'];

  try {
    await logActivity(
      null,
      'USER_REGISTRATION',
      `User ${name} (${email}) registered. Status: ${status}`,
      status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
      ip,
      userAgent
    );
    res.json({ message: 'Registration log recorded' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST failed login attempt (Lock Account)
router.post('/failed-attempt', async (req: AuthenticatedRequest, res: Response) => {
  const { email } = req.body;
  const ip = req.ip;
  const userAgent = req.headers['user-agent'];

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      await logActivity(null, 'LOGIN_FAILED', `Login attempt with non-existent email: ${email}`, 'FAILED', ip, userAgent);
      return res.status(404).json({ error: 'User account not found' });
    }

    const newAttempts = user.failedAttempts + 1;
    let lockedUntil: Date | null = null;
    let message = 'Failed login attempt recorded';

    if (newAttempts >= 5) {
      // Lock for 15 minutes
      lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      message = 'Account locked due to 5 failed login attempts. Please try again in 15 minutes.';
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        failedAttempts: newAttempts,
        lockedUntil,
      },
    });

    await logActivity(
      user.id,
      lockedUntil ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
      lockedUntil
        ? `Account locked due to consecutive failures. Attempts: ${newAttempts}`
        : `Failed login attempt. Total failed: ${newAttempts}`,
      'FAILED',
      ip,
      userAgent
    );

    res.json({
      message,
      attempts: updated.failedAttempts,
      lockedUntil: updated.lockedUntil,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST reset failed attempts on successful login
router.post('/login-success', async (req: AuthenticatedRequest, res: Response) => {
  const { email } = req.body;
  const ip = req.ip;
  const userAgent = req.headers['user-agent'];

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      // Check lock status
      if (user.lockedUntil && user.lockedUntil > new Date()) {
        await logActivity(user.id, 'LOGIN_BLOCKED', 'Login blocked due to active account lock', 'FAILED', ip, userAgent);
        return res.status(403).json({
          error: 'Account is locked',
          lockedUntil: user.lockedUntil,
        });
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { failedAttempts: 0, lockedUntil: null },
      });

      await logActivity(user.id, 'LOGIN_SUCCESS', 'User logged in successfully', 'SUCCESS', ip, userAgent);
      return res.json({ message: 'Login success recorded' });
    }

    res.status(404).json({ error: 'User not found' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET audit logs (Admin/CEO only)
router.get('/audit-logs', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
