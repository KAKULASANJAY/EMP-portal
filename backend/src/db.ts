import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || databaseUrl.includes('user:password')) {
  console.error('CRITICAL ERROR: DATABASE_URL is not configured properly in backend environment.');
  process.exit(1);
}

// Retain MockDatabase class structure purely for compiler type safety in routes
export class MockDatabase {
  users: any[] = [];
  departments: any[] = [];
  employees: any[] = [];
  interns: any[] = [];
  attendance: any[] = [];
  leaveRequests: any[] = [];
  reviews: any[] = [];
  jobPostings: any[] = [];
  candidates: any[] = [];
  interviews: any[] = [];
  customers: any[] = [];
  leads: any[] = [];
  projects: any[] = [];
  tasks: any[] = [];
  expenses: any[] = [];
  invoices: any[] = [];
  assets: any[] = [];
  assetAssignments: any[] = [];
  documents: any[] = [];
  notifications: any[] = [];
  auditLogs: any[] = [];
}

export const prisma = new PrismaClient();
export const isMock = false;
export const mockDb = new MockDatabase();

console.log('Real Prisma Client configured for Neon PostgreSQL database.');
