import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../db';
import { logActivity } from '../middleware/audit';

const router = Router();

// GET salary structure for an employee
router.get('/employees/:employeeId/structure', async (req: AuthenticatedRequest, res: Response) => {
  const { employeeId } = req.params;
  try {
    const structure = await prisma.salaryStructure.findUnique({
      where: { employeeId }
    });
    res.json(structure || { baseSalary: 0, allowances: {}, deductions: {}, bonuses: {} });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST / PUT salary structure for an employee
router.post('/employees/:employeeId/structure', async (req: AuthenticatedRequest, res: Response) => {
  const { employeeId } = req.params;
  const { baseSalary, allowances, deductions, bonuses } = req.body;

  try {
    const structure = await prisma.salaryStructure.upsert({
      where: { employeeId },
      update: {
        baseSalary: parseFloat(baseSalary) || 0,
        allowances: allowances || {},
        deductions: deductions || {},
        bonuses: bonuses || {},
      },
      create: {
        employeeId,
        baseSalary: parseFloat(baseSalary) || 0,
        allowances: allowances || {},
        deductions: deductions || {},
        bonuses: bonuses || {},
      }
    });

    await logActivity(
      req.user?.uid || null,
      'SALARY_STRUCTURE_UPDATE',
      `Updated salary structure for employee ID: ${employeeId}`
    );

    res.json(structure);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET all payroll histories
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const payrolls = await prisma.payroll.findMany({
      include: {
        employee: true
      },
      orderBy: [
        { year: 'desc' },
        { month: 'desc' }
      ]
    });
    res.json(payrolls);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST process monthly payroll for all employees
router.post('/process', async (req: AuthenticatedRequest, res: Response) => {
  const { month, year } = req.body;

  try {
    const employees = await prisma.employee.findMany({
      where: { status: 'ACTIVE' },
      include: { salaryStructure: true }
    });

    const processedPayrolls = [];

    for (const emp of employees) {
      const struct = emp.salaryStructure;
      if (!struct) continue; // Skip if no salary structure set

      // Calculate allowances
      const allowancesObj = struct.allowances as Record<string, number> || {};
      const totalAllowances = Object.values(allowancesObj).reduce((sum, v) => sum + (parseFloat(v as any) || 0), 0);

      // Calculate deductions
      const deductionsObj = struct.deductions as Record<string, number> || {};
      const totalDeductions = Object.values(deductionsObj).reduce((sum, v) => sum + (parseFloat(v as any) || 0), 0);

      // Calculate bonuses
      const bonusesObj = struct.bonuses as Record<string, number> || {};
      const totalBonuses = Object.values(bonusesObj).reduce((sum, v) => sum + (parseFloat(v as any) || 0), 0);

      const grossPaid = struct.baseSalary + totalAllowances + totalBonuses;
      const netPaid = grossPaid - totalDeductions;

      // Upsert payroll entry for this month
      const record = await prisma.payroll.upsert({
        where: {
          employeeId_month_year: {
            employeeId: emp.id,
            month: parseInt(month),
            year: parseInt(year)
          }
        },
        update: {
          basePaid: struct.baseSalary,
          allowancesPaid: totalAllowances,
          deductionsPaid: totalDeductions,
          bonusesPaid: totalBonuses,
          grossPaid,
          netPaid,
          status: 'DRAFT'
        },
        create: {
          employeeId: emp.id,
          month: parseInt(month),
          year: parseInt(year),
          basePaid: struct.baseSalary,
          allowancesPaid: totalAllowances,
          deductionsPaid: totalDeductions,
          bonusesPaid: totalBonuses,
          grossPaid,
          netPaid,
          status: 'DRAFT'
        }
      });
      processedPayrolls.push(record);
    }

    await logActivity(
      req.user?.uid || null,
      'PAYROLL_PROCESS',
      `Processed monthly payroll for ${month}/${year}`
    );

    res.json({ message: `Successfully processed payroll for ${processedPayrolls.length} employees`, payrolls: processedPayrolls });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH approve payroll entry
router.patch('/:id/approve', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const updated = await prisma.payroll.update({
      where: { id },
      data: { status: 'APPROVED' }
    });

    await logActivity(
      req.user?.uid || null,
      'PAYROLL_APPROVE',
      `Approved payroll ID: ${id}`
    );

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH pay payroll entry (mark PAID and generate mock payslip)
router.patch('/:id/pay', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const payroll = await prisma.payroll.findUnique({
      where: { id },
      include: { employee: true }
    });
    if (!payroll) {
      return res.status(404).json({ error: 'Payroll record not found' });
    }

    const payslipUrl = `https://mentneo-storage.s3.amazonaws.com/payslips/${payroll.employee.firstName.toLowerCase()}_payslip_${payroll.month}_${payroll.year}.pdf`;

    const updated = await prisma.payroll.update({
      where: { id },
      data: {
        status: 'PAID',
        payslipUrl
      }
    });

    // Create secure document automatically in DMS
    await prisma.document.create({
      data: {
        name: `Payslip_${payroll.month}_${payroll.year}.pdf`,
        fileUrl: payslipUrl,
        fileType: 'pdf',
        fileSize: 1024 * 12,
        category: 'EMPLOYEE',
        uploadedBy: 'SYSTEM',
        status: 'APPROVED',
      }
    });

    await logActivity(
      req.user?.uid || null,
      'PAYROLL_DISBURSE',
      `Paid payroll and generated payslip for employee ID: ${payroll.employeeId}`
    );

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET my payslips (for Employee login)
router.get('/my-payslips', async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Resolve employee linked to logged-in user UID
    const employee = await prisma.employee.findUnique({
      where: { userId: req.user?.uid }
    });

    if (!employee) {
      return res.json([]);
    }

    const payrolls = await prisma.payroll.findMany({
      where: {
        employeeId: employee.id,
        status: 'PAID'
      },
      orderBy: [
        { year: 'desc' },
        { month: 'desc' }
      ]
    });

    res.json(payrolls);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
