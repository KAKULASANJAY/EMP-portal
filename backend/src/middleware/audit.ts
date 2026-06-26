import { prisma } from '../db';

export const logActivity = async (
  userId: string | null,
  action: string,
  details: string,
  status: 'SUCCESS' | 'FAILED' = 'SUCCESS',
  ip?: string,
  userAgent?: string
) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        details,
        ipAddress: ip || null,
        userAgent: userAgent || null,
        status,
      }
    });
  } catch (error) {
    console.error('[AUDIT] Failed to save audit log:', error);
  }
};
