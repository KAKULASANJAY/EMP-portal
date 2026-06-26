import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { isMock, mockDb, prisma } from '../db';

const router = Router();

// GET all customers
router.get('/customers', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.customers);
    }
    const customers = await prisma.customer.findMany();
    res.json(customers);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create customer
router.post('/customers', async (req: AuthenticatedRequest, res: Response) => {
  const { name, company, email, phone } = req.body;
  try {
    if (isMock) {
      const newCust = {
        id: `cust-${mockDb.customers.length + 1}`,
        name,
        company,
        email,
        phone,
        createdAt: new Date()
      };
      mockDb.customers.push(newCust);
      return res.status(201).json(newCust);
    }
    const newCust = await prisma.customer.create({
      data: { name, company, email, phone }
    });
    res.status(201).json(newCust);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET all leads
router.get('/leads', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.leads);
    }
    const leads = await prisma.lead.findMany({
      include: { customer: true }
    });
    res.json(leads);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create lead
router.post('/leads', async (req: AuthenticatedRequest, res: Response) => {
  const { title, value, customerId, assignedTo, notes } = req.body;
  try {
    if (isMock) {
      const newLead = {
        id: `lead-${mockDb.leads.length + 1}`,
        title,
        value: parseFloat(value) || 0.0,
        status: 'LEAD',
        customerId,
        assignedTo,
        notes,
        createdAt: new Date()
      };
      mockDb.leads.push(newLead);
      return res.status(201).json(newLead);
    }
    const newLead = await prisma.lead.create({
      data: {
        title,
        value: parseFloat(value) || 0.0,
        status: 'LEAD',
        customerId,
        assignedTo,
        notes
      }
    });
    res.status(201).json(newLead);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update lead pipeline status
router.patch('/leads/:id/status', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // Lead, Qualified, Proposal, Negotiation, Closed Won, Closed Lost
  try {
    if (isMock) {
      const lead = mockDb.leads.find((l) => l.id === id);
      if (lead) {
        lead.status = status;
        return res.json(lead);
      }
      return res.status(404).json({ error: 'Lead not found' });
    }
    const updated = await prisma.lead.update({
      where: { id },
      data: { status }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
