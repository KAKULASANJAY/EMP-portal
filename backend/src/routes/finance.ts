import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { isMock, mockDb, prisma } from '../db';

const router = Router();

// GET all expenses
router.get('/expenses', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.expenses);
    }
    const expenses = await prisma.expense.findMany();
    res.json(expenses);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create expense
router.post('/expenses', async (req: AuthenticatedRequest, res: Response) => {
  const { title, amount, category, date, submittedBy, receiptUrl } = req.body;
  try {
    if (isMock) {
      const newExp = {
        id: `exp-${mockDb.expenses.length + 1}`,
        title,
        amount: parseFloat(amount) || 0.0,
        category,
        date: new Date(date),
        status: 'PENDING',
        submittedBy,
        receiptUrl,
        createdAt: new Date()
      };
      mockDb.expenses.push(newExp);
      return res.status(201).json(newExp);
    }
    const newExp = await prisma.expense.create({
      data: {
        title,
        amount: parseFloat(amount) || 0.0,
        category,
        date: new Date(date),
        status: 'PENDING',
        submittedBy,
        receiptUrl
      }
    });
    res.status(201).json(newExp);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH approve/reject expense
router.patch('/expenses/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // APPROVED, REJECTED
  try {
    if (isMock) {
      const exp = mockDb.expenses.find((e) => e.id === id);
      if (exp) {
        exp.status = status;
        return res.json(exp);
      }
      return res.status(404).json({ error: 'Expense not found' });
    }
    const updated = await prisma.expense.update({
      where: { id },
      data: { status }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET all invoices
router.get('/invoices', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.invoices);
    }
    const invoices = await prisma.invoice.findMany();
    res.json(invoices);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST generate invoice
router.post('/invoices', async (req: AuthenticatedRequest, res: Response) => {
  const { clientName, clientEmail, issueDate, dueDate, items } = req.body;
  try {
    // Calculate total amount from items
    const parsedItems = typeof items === 'string' ? JSON.parse(items) : items;
    const totalAmount = parsedItems.reduce((acc: number, item: any) => {
      const rate = parseFloat(item.rate) || 0;
      const qty = parseInt(item.quantity) || 0;
      return acc + (rate * qty);
    }, 0);

    const year = new Date(issueDate).getFullYear();
    const invoiceNo = `INV-${year}-${Math.floor(1000 + Math.random() * 9000)}`;

    if (isMock) {
      const newInv = {
        id: `inv-${mockDb.invoices.length + 1}`,
        invoiceNo,
        clientName,
        clientEmail,
        amount: totalAmount,
        issueDate: new Date(issueDate),
        dueDate: new Date(dueDate),
        status: 'DRAFT',
        items: parsedItems,
        createdAt: new Date()
      };
      mockDb.invoices.push(newInv);
      return res.status(201).json(newInv);
    }

    const newInv = await prisma.invoice.create({
      data: {
        invoiceNo,
        clientName,
        clientEmail,
        amount: totalAmount,
        issueDate: new Date(issueDate),
        dueDate: new Date(dueDate),
        status: 'DRAFT',
        items: parsedItems
      }
    });
    res.status(201).json(newInv);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update invoice status
router.patch('/invoices/:id/status', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // DRAFT, SENT, PAID, OVERDUE, CANCELLED
  try {
    if (isMock) {
      const inv = mockDb.invoices.find((i) => i.id === id);
      if (inv) {
        inv.status = status;
        return res.json(inv);
      }
      return res.status(404).json({ error: 'Invoice not found' });
    }
    const updated = await prisma.invoice.update({
      where: { id },
      data: { status }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
