import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../db';
import { logActivity } from '../middleware/audit';

const router = Router();

// GET all goals/KPIs
router.get('/goals', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const isExecutive = ['SUPER_ADMIN', 'CEO', 'HR', 'TEAM_LEAD'].includes(req.user?.role || '');

    if (isExecutive) {
      const goals = await prisma.goal.findMany({
        include: { employee: true },
        orderBy: { createdAt: 'desc' }
      });
      return res.json(goals);
    }

    // Normal employee: resolve employee ID and return own goals
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user?.uid }
    });
    if (!employee) return res.json([]);

    const goals = await prisma.goal.findMany({
      where: { employeeId: employee.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(goals);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST assign a goal
router.post('/goals', async (req: AuthenticatedRequest, res: Response) => {
  const { employeeId, title, description, targetDate, weight } = req.body;

  try {
    const goal = await prisma.goal.create({
      data: {
        employeeId,
        title,
        description,
        targetDate: new Date(targetDate),
        weight: parseFloat(weight) || 1.0,
        status: 'TODO'
      }
    });

    await logActivity(
      req.user?.uid || null,
      'GOAL_ASSIGN',
      `Assigned goal "${title}" to employee ID: ${employeeId}`
    );

    res.status(201).json(goal);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update goal status / rating
router.patch('/goals/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, rating } = req.body;

  try {
    const goal = await prisma.goal.update({
      where: { id },
      data: {
        status,
        rating: rating !== undefined ? parseFloat(rating) : undefined
      }
    });

    await logActivity(
      req.user?.uid || null,
      'GOAL_UPDATE',
      `Updated goal ID: ${id} status to ${status}`
    );

    res.json(goal);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET all performance reviews
router.get('/reviews', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const isExecutive = ['SUPER_ADMIN', 'CEO', 'HR', 'TEAM_LEAD'].includes(req.user?.role || '');

    if (isExecutive) {
      const reviews = await prisma.performanceReview.findMany({
        include: { employee: true },
        orderBy: { reviewDate: 'desc' }
      });
      return res.json(reviews);
    }

    const employee = await prisma.employee.findUnique({
      where: { userId: req.user?.uid }
    });
    if (!employee) return res.json([]);

    const reviews = await prisma.performanceReview.findMany({
      where: { employeeId: employee.id },
      orderBy: { reviewDate: 'desc' }
    });
    res.json(reviews);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create performance review evaluation
router.post('/reviews', async (req: AuthenticatedRequest, res: Response) => {
  const { employeeId, rating, feedback, goals } = req.body;

  try {
    const review = await prisma.performanceReview.create({
      data: {
        employeeId,
        rating: parseInt(rating),
        feedback,
        goals,
        reviewerId: req.user?.uid || 'SYSTEM',
        reviewDate: new Date()
      }
    });

    await logActivity(
      req.user?.uid || null,
      'PERFORMANCE_REVIEW_CREATE',
      `Created review rating ${rating}/5 for employee ID: ${employeeId}`
    );

    res.status(201).json(review);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
