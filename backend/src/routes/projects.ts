import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { isMock, mockDb, prisma } from '../db';

const router = Router();

// GET all projects and tasks
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json({
        projects: mockDb.projects,
        tasks: mockDb.tasks
      });
    }
    const projects = await prisma.project.findMany({
      include: { department: true }
    });
    const tasks = await prisma.task.findMany({
      include: { employee: true, intern: true }
    });
    res.json({ projects, tasks });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create project
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  const { name, description, startDate, endDate, departmentId } = req.body;
  try {
    if (isMock) {
      const newProj = {
        id: `proj-${mockDb.projects.length + 1}`,
        name,
        description,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        status: 'PLANNING',
        departmentId,
        createdAt: new Date()
      };
      mockDb.projects.push(newProj);
      return res.status(201).json(newProj);
    }
    let deptId = departmentId;
    if (deptId) {
      const deptExists = await prisma.department.findUnique({
        where: { id: deptId }
      });
      if (!deptExists) {
        const firstDept = await prisma.department.findFirst();
        deptId = firstDept ? firstDept.id : null;
      }
    }

    const newProj = await prisma.project.create({
      data: {
        name,
        description,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        status: 'PLANNING',
        departmentId: deptId
      }
    });
    res.status(201).json(newProj);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create task
router.post('/:projectId/tasks', async (req: AuthenticatedRequest, res: Response) => {
  const { projectId } = req.params;
  const { title, description, priority, dueDate, employeeId, internId } = req.body;
  try {
    if (isMock) {
      const newTask = {
        id: `task-${mockDb.tasks.length + 1}`,
        title,
        description,
        status: 'TODO',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId,
        employeeId: employeeId || null,
        internId: internId || null,
        createdAt: new Date()
      };
      mockDb.tasks.push(newTask);
      return res.status(201).json(newTask);
    }
    const newTask = await prisma.task.create({
      data: {
        title,
        description,
        status: 'TODO',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId,
        employeeId: employeeId || null,
        internId: internId || null
      }
    });
    res.status(201).json(newTask);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update task status / assignment
router.patch('/tasks/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, employeeId, internId, title, description, priority, dueDate } = req.body;
  try {
    if (isMock) {
      const task = mockDb.tasks.find((t) => t.id === id);
      if (task) {
        if (status !== undefined) task.status = status;
        if (employeeId !== undefined) task.employeeId = employeeId;
        if (internId !== undefined) task.internId = internId;
        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (priority !== undefined) task.priority = priority;
        if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
        return res.json(task);
      }
      return res.status(404).json({ error: 'Task not found' });
    }
    const updated = await prisma.task.update({
      where: { id },
      data: {
        status,
        employeeId,
        internId,
        title,
        description,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null
      }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
