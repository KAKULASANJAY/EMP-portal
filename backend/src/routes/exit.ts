import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../db';
import { logActivity } from '../middleware/audit';

const router = Router();

// GET exit clearances
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const isExecutive = ['SUPER_ADMIN', 'CEO', 'HR'].includes(req.user?.role || '');

    if (isExecutive) {
      const exits = await prisma.exitClearance.findMany({
        include: { employee: true },
        orderBy: { resignationDate: 'desc' }
      });
      return res.json(exits);
    }

    const employee = await prisma.employee.findUnique({
      where: { userId: req.user?.uid }
    });
    if (!employee) return res.json([]);

    const exits = await prisma.exitClearance.findMany({
      where: { employeeId: employee.id },
      orderBy: { resignationDate: 'desc' }
    });
    res.json(exits);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST submit resignation
router.post('/resign', async (req: AuthenticatedRequest, res: Response) => {
  const { noticePeriodDays, targetExitDate, reason } = req.body;

  try {
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user?.uid }
    });
    if (!employee) {
      return res.status(404).json({ error: 'Employee profile not found' });
    }

    const defaultChecklist = {
      itClearance: false,
      financeClearance: false,
      assetsReturned: false,
      keysHandedOver: false
    };

    const exit = await prisma.exitClearance.create({
      data: {
        employeeId: employee.id,
        resignationDate: new Date(),
        noticePeriodDays: parseInt(noticePeriodDays) || 30,
        targetExitDate: new Date(targetExitDate),
        status: 'PENDING',
        clearanceChecklist: defaultChecklist,
        exitInterviewNotes: reason
      }
    });

    await logActivity(
      req.user?.uid || null,
      'EXIT_RESIGNATION_SUBMIT',
      `Employee ID: ${employee.id} submitted resignation. Exit: ${targetExitDate}`
    );

    res.status(201).json(exit);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update exit clearance status / checklist
router.patch('/:id/clearance', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { checklist, exitInterviewNotes, finalSettlement, status } = req.body;

  try {
    const updateData: any = {};
    if (checklist) updateData.clearanceChecklist = checklist;
    if (exitInterviewNotes !== undefined) updateData.exitInterviewNotes = exitInterviewNotes;
    if (finalSettlement !== undefined) updateData.finalSettlement = parseFloat(finalSettlement) || 0.0;
    if (status) {
      updateData.status = status;
      if (status === 'CLEARED') {
        updateData.settledAt = new Date();
      }
    }

    const updated = await prisma.exitClearance.update({
      where: { id },
      data: updateData,
      include: { employee: true }
    });

    // If fully cleared, terminate employee status in DB
    if (status === 'CLEARED') {
      await prisma.employee.update({
        where: { id: updated.employeeId },
        data: { status: 'TERMINATED' }
      });
      if (updated.employee.userId) {
        await prisma.user.update({
          where: { id: updated.employee.userId },
          data: { role: 'EMPLOYEE' } // Fallback role if terminated
        });
      }
    }

    await logActivity(
      req.user?.uid || null,
      'EXIT_CLEARANCE_UPDATE',
      `Updated exit clearance checklist for employee: ${updated.employeeId}. Status: ${status || 'PENDING'}`
    );

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
