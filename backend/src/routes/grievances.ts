import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../db';
import { logActivity } from '../middleware/audit';

const router = Router();

// GET grievances
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const isHR = ['SUPER_ADMIN', 'CEO', 'HR'].includes(req.user?.role || '');

    if (isHR) {
      const grievances = await prisma.grievance.findMany({
        include: {
          employee: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      // Filter out submitter identity if anonymous
      const sanitized = grievances.map(g => {
        if (g.isAnonymous) {
          return { ...g, employeeId: null, employee: null };
        }
        return g;
      });

      return res.json(sanitized);
    }

    // Normal employee sees only their own
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user?.uid }
    });
    if (!employee) return res.json([]);

    const grievances = await prisma.grievance.findMany({
      where: { employeeId: employee.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(grievances);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST submit a grievance
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  const { isAnonymous, category, title, description } = req.body;

  try {
    let employeeId = null;

    if (!isAnonymous) {
      const employee = await prisma.employee.findUnique({
        where: { userId: req.user?.uid }
      });
      if (employee) {
        employeeId = employee.id;
      }
    }

    const grievance = await prisma.grievance.create({
      data: {
        employeeId,
        isAnonymous: !!isAnonymous,
        category,
        title,
        description,
        status: 'OPEN'
      }
    });

    await logActivity(
      isAnonymous ? null : (req.user?.uid || null),
      'GRIEVANCE_SUBMIT',
      `Submitted grievance category ${category}. Anonymous: ${isAnonymous}`
    );

    res.status(201).json(grievance);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH resolve grievance status
router.patch('/:id/status', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, resolutionNotes, assignedTo } = req.body;

  try {
    const grievance = await prisma.grievance.update({
      where: { id },
      data: {
        status,
        resolutionNotes,
        assignedTo
      }
    });

    await logActivity(
      req.user?.uid || null,
      'GRIEVANCE_RESOLVE',
      `Updated grievance ID: ${id} status to ${status}`
    );

    res.json(grievance);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
