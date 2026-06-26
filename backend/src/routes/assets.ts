import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../db';
import { logActivity } from '../middleware/audit';

const router = Router();

// GET all assets
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const assets = await prisma.asset.findMany({
      include: {
        assignments: {
          include: { employee: true }
        },
        maintenances: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(assets);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create asset
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  const { name, serialNumber, type, value } = req.body;
  try {
    const asset = await prisma.asset.create({
      data: {
        name,
        serialNumber,
        type,
        value: parseFloat(value) || 0.0,
        status: 'AVAILABLE'
      }
    });

    await logActivity(
      req.user?.uid || null,
      'ASSET_CREATE',
      `Created asset "${name}" (S/N: ${serialNumber})`
    );

    res.status(201).json(asset);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST assign asset
router.post('/assign', async (req: AuthenticatedRequest, res: Response) => {
  const { assetId, employeeId, notes } = req.body;
  try {
    const assignment = await prisma.assetAssignment.create({
      data: {
        assetId,
        employeeId,
        notes
      }
    });

    // Update asset status
    await prisma.asset.update({
      where: { id: assetId },
      data: { status: 'ASSIGNED' }
    });

    await logActivity(
      req.user?.uid || null,
      'ASSET_ASSIGN',
      `Assigned asset ID: ${assetId} to employee ID: ${employeeId}`
    );

    res.status(201).json(assignment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST return asset
router.post('/return', async (req: AuthenticatedRequest, res: Response) => {
  const { assetId, assignmentId } = req.body;
  try {
    await prisma.assetAssignment.update({
      where: { id: assignmentId },
      data: { returnedAt: new Date() }
    });

    await prisma.asset.update({
      where: { id: assetId },
      data: { status: 'AVAILABLE' }
    });

    await logActivity(
      req.user?.uid || null,
      'ASSET_RETURN',
      `Returned asset ID: ${assetId} to inventory`
    );

    res.json({ message: 'Asset successfully returned to inventory' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET maintenance logs for an asset
router.get('/:id/maintenance', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const logs = await prisma.assetMaintenance.findMany({
      where: { assetId: id },
      orderBy: { date: 'desc' }
    });
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST log maintenance
router.post('/:id/maintenance', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { details, cost, date, performedBy, status } = req.body;
  try {
    const log = await prisma.assetMaintenance.create({
      data: {
        assetId: id,
        details,
        cost: parseFloat(cost) || 0.0,
        date: new Date(date),
        performedBy,
        status
      }
    });

    // Update asset status to MAINTENANCE if pending
    if (status === 'PENDING') {
      await prisma.asset.update({
        where: { id },
        data: { status: 'MAINTENANCE' }
      });
    } else {
      await prisma.asset.update({
        where: { id },
        data: { status: 'AVAILABLE' }
      });
    }

    await logActivity(
      req.user?.uid || null,
      'ASSET_MAINTENANCE_LOG',
      `Logged asset maintenance for asset ID: ${id}. Cost: $${cost}`
    );

    res.status(201).json(log);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
