import * as admin from 'firebase-admin';
import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { isMock, mockDb, prisma } from '../db';

const router = Router();

// GET all employees & interns
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json({
        employees: mockDb.employees,
        interns: mockDb.interns,
        departments: mockDb.departments
      });
    }

    const employees = await prisma.employee.findMany({
      include: { department: true }
    });
    const interns = await prisma.intern.findMany({
      include: { mentor: true }
    });
    const departments = await prisma.department.findMany();

    res.json({ employees, interns, departments });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create employee
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  const { type, firstName, lastName, email, phone, departmentId, designation, salary, mentorId, joiningDate } = req.body;

  try {
    let invitationLink = '';

    if (isMock) {
      invitationLink = `${req.protocol}://${req.get('host')}/login?mock_activate=true&email=${encodeURIComponent(email)}`;
      
      if (type === 'INTERN') {
        const newIntern = {
          id: `int-${mockDb.interns.length + 1}`,
          firstName,
          lastName,
          email,
          phone,
          joiningDate: new Date(joiningDate || Date.now()),
          mentorId,
          status: 'ACTIVE',
          performance: null,
          certificateUrl: null
        };
        mockDb.interns.push(newIntern);
        return res.status(201).json({ intern: newIntern, invitationLink });
      } else {
        const newEmp = {
          id: `emp-${mockDb.employees.length + 1}`,
          firstName,
          lastName,
          email,
          phone,
          departmentId: departmentId || 'dept-3',
          designation: designation || 'Staff',
          joiningDate: new Date(joiningDate || Date.now()),
          status: 'ACTIVE',
          salary: parseFloat(salary) || 50000
        };
        mockDb.employees.push(newEmp);
        return res.status(201).json({ employee: newEmp, invitationLink });
      }
    }

    // Production: Verify Firebase Admin SDK is loaded
    if (admin.apps.length === 0) {
      throw new Error('Firebase Admin SDK is not initialized. Cannot create user auth account.');
    }

    // 1. Create User in Firebase Auth (without password)
    const firebaseUser = await admin.auth().createUser({
      email,
      displayName: `${firstName} ${lastName}`,
      emailVerified: false
    });

    const userRole = (type === 'INTERN') ? 'INTERN' : 'EMPLOYEE';
    
    // 2. Set Custom claims/roles in Firebase
    await admin.auth().setCustomUserClaims(firebaseUser.uid, { role: userRole });

    // 3. Generate Password reset/activation Link
    invitationLink = await admin.auth().generatePasswordResetLink(email);

    // 4. Create User profile record in PostgreSQL
    await prisma.user.create({
      data: {
        id: firebaseUser.uid,
        email,
        name: `${firstName} ${lastName}`,
        role: userRole
      }
    });

    // 5. Create Employee or Intern record linked to User
    if (type === 'INTERN') {
      const newIntern = await prisma.intern.create({
        data: {
          userId: firebaseUser.uid,
          firstName,
          lastName,
          email,
          phone,
          joiningDate: new Date(joiningDate || Date.now()),
          mentorId
        }
      });
      console.log(`[ONBOARDING] Created Intern ${email}. Invitation: ${invitationLink}`);
      res.status(201).json({ intern: newIntern, invitationLink });
    } else {
      const newEmp = await prisma.employee.create({
        data: {
          userId: firebaseUser.uid,
          firstName,
          lastName,
          email,
          phone,
          departmentId: departmentId || 'dept-3',
          designation: designation || 'Staff',
          joiningDate: new Date(joiningDate || Date.now()),
          salary: parseFloat(salary) || 50000
        }
      });
      console.log(`[ONBOARDING] Created Employee ${email}. Invitation: ${invitationLink}`);
      res.status(201).json({ employee: newEmp, invitationLink });
    }
  } catch (error: any) {
    console.error('Error during staff creation onboarding:', error);
    if (error.code && typeof error.code === 'string' && error.code.startsWith('auth/')) {
      return res.status(400).json({ error: error.message || 'Firebase authentication error.' });
    }
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'The email address is already in use in the database.' });
    }
    res.status(500).json({ error: error.message });
  }
});

// GET attendance records
router.get('/attendance', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.attendance);
    }

    const attendance = await prisma.attendance.findMany({
      include: { employee: true }
    });
    res.json(attendance);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST attendance log (Check In/Out)
router.post('/attendance', async (req: AuthenticatedRequest, res: Response) => {
  const { employeeId, type } = req.body; // type: 'CHECK_IN' or 'CHECK_OUT'
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];

  try {
    if (isMock) {
      if (type === 'CHECK_IN') {
        const newRecord = {
          id: `att-${employeeId}-${dateStr}`,
          employeeId,
          date: today,
          checkIn: today,
          checkOut: null,
          status: 'PRESENT'
        };
        mockDb.attendance.push(newRecord);
        return res.json(newRecord);
      } else {
        const record = mockDb.attendance.find(
          (a) => a.employeeId === employeeId && a.date.toISOString().split('T')[0] === dateStr
        );
        if (record) {
          record.checkOut = today;
          return res.json(record);
        }
        return res.status(404).json({ error: 'Check-in record not found for today' });
      }
    }

    if (type === 'CHECK_IN') {
      const newRecord = await prisma.attendance.create({
        data: {
          employeeId,
          date: today,
          checkIn: today,
          status: 'PRESENT'
        }
      });
      res.json(newRecord);
    } else {
      const record = await prisma.attendance.findFirst({
        where: {
          employeeId,
          date: {
            gte: new Date(dateStr)
          }
        }
      });
      if (record) {
        const updated = await prisma.attendance.update({
          where: { id: record.id },
          data: { checkOut: today }
        });
        return res.json(updated);
      }
      res.status(404).json({ error: 'Check-in record not found for today' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET leave requests
router.get('/leaves', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.leaveRequests);
    }

    const leaves = await prisma.leaveRequest.findMany({
      include: { employee: true }
    });
    res.json(leaves);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create leave request
router.post('/leaves', async (req: AuthenticatedRequest, res: Response) => {
  const { employeeId, startDate, endDate, leaveType, reason } = req.body;

  try {
    if (isMock) {
      const newLeave = {
        id: `leave-${mockDb.leaveRequests.length + 1}`,
        employeeId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        leaveType,
        reason,
        status: 'PENDING',
        approvedBy: null,
        createdAt: new Date()
      };
      mockDb.leaveRequests.push(newLeave);
      return res.status(201).json(newLeave);
    }

    const newLeave = await prisma.leaveRequest.create({
      data: {
        employeeId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        leaveType,
        reason
      }
    });
    res.status(201).json(newLeave);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update leave status (Approve/Reject)
router.patch('/leaves/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, approvedBy } = req.body;

  try {
    if (isMock) {
      const leave = mockDb.leaveRequests.find((l) => l.id === id);
      if (leave) {
        leave.status = status;
        leave.approvedBy = approvedBy;
        return res.json(leave);
      }
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const updated = await prisma.leaveRequest.update({
      where: { id },
      data: { status, approvedBy }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
