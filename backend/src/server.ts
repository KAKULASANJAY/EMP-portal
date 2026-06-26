import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { requireAuth } from './middleware/auth';

// Import routers
import employeesRouter from './routes/employees';
import recruitmentRouter from './routes/recruitment';
import crmRouter from './routes/crm';
import projectsRouter from './routes/projects';
import financeRouter from './routes/finance';
import aiRouter from './routes/ai';
import publicRouter from './routes/public';
import authRouter from './routes/auth';
import payrollRouter from './routes/payroll';
import performanceRouter from './routes/performance';
import grievancesRouter from './routes/grievances';
import exitRouter from './routes/exit';
import emailRouter from './routes/email';
import assetsRouter from './routes/assets';
import documentsRouter from './routes/documents';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with support for local dev and credential authorization
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Public health check route
app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    timestamp: new Date(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Register public API endpoints first (no auth needed)
app.use('/api/public', publicRouter);

// Protect all /api endpoints with Firebase Auth verification middleware
app.use('/api/employees', requireAuth, employeesRouter);
app.use('/api/recruitment', requireAuth, recruitmentRouter);
app.use('/api/crm', requireAuth, crmRouter);
app.use('/api/projects', requireAuth, projectsRouter);
app.use('/api/finance', requireAuth, financeRouter);
app.use('/api/ai', requireAuth, aiRouter);
app.use('/api/auth', requireAuth, authRouter);
app.use('/api/payroll', requireAuth, payrollRouter);
app.use('/api/performance', requireAuth, performanceRouter);
app.use('/api/grievances', requireAuth, grievancesRouter);
app.use('/api/exit', requireAuth, exitRouter);
app.use('/api/email', requireAuth, emailRouter);
app.use('/api/assets', requireAuth, assetsRouter);
app.use('/api/documents', requireAuth, documentsRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` Mentneo ERP Platform Backend running on port ${PORT} `);
  console.log(`====================================================`);
});
