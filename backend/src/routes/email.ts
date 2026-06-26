import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '../db';
import { logActivity } from '../middleware/audit';

const router = Router();

// GET all emails (Inbox)
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userEmail = req.user?.email || '';

    const emails = await prisma.emailMessage.findMany({
      where: {
        OR: [
          { recipientEmail: userEmail, status: { notIn: ['TRASH', 'DRAFT'] } },
          // Include broadcasts for their department or general
          { category: { in: ['BROADCAST', 'ANNOUNCEMENT'] }, status: { notIn: ['TRASH'] } }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(emails);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET sent folder
router.get('/sent', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userEmail = req.user?.email || '';
    const emails = await prisma.emailMessage.findMany({
      where: {
        senderEmail: userEmail,
        status: 'SENT'
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(emails);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET starred emails
router.get('/starred', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userEmail = req.user?.email || '';
    const emails = await prisma.emailMessage.findMany({
      where: {
        OR: [
          { recipientEmail: userEmail, status: 'STARRED' },
          { senderEmail: userEmail, status: 'STARRED' }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(emails);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET drafts folder
router.get('/drafts', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userEmail = req.user?.email || '';
    const emails = await prisma.emailMessage.findMany({
      where: {
        senderEmail: userEmail,
        status: 'DRAFT'
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(emails);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET trash folder
router.get('/trash', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userEmail = req.user?.email || '';
    const emails = await prisma.emailMessage.findMany({
      where: {
        OR: [
          { recipientEmail: userEmail, status: 'TRASH' },
          { senderEmail: userEmail, status: 'TRASH' }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(emails);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST compose email
router.post('/compose', async (req: AuthenticatedRequest, res: Response) => {
  const { recipientEmail, ccList, bccList, subject, body, attachments, status, category } = req.body;
  const senderEmail = req.user?.email || 'system@mentneo.com';

  try {
    const email = await prisma.emailMessage.create({
      data: {
        senderEmail,
        recipientEmail,
        ccList: ccList || null,
        bccList: bccList || null,
        subject,
        body,
        attachments: attachments || null,
        status: status || 'SENT',
        category: category || 'DIRECT'
      }
    });

    res.status(201).json(email);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH toggle star email
router.patch('/:id/star', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { isStarred } = req.body;
  try {
    const email = await prisma.emailMessage.update({
      where: { id },
      data: { status: isStarred ? 'STARRED' : 'INBOX' }
    });
    res.json(email);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH move email to trash
router.patch('/:id/trash', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const email = await prisma.emailMessage.update({
      where: { id },
      data: { status: 'TRASH' }
    });
    res.json(email);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE email permanently
router.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.emailMessage.delete({
      where: { id }
    });
    res.json({ message: 'Email deleted permanently' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// CALENDAR EVENT APIs
// ==========================================

// GET calendar events
router.get('/events', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userEmail = req.user?.email || '';
    const events = await prisma.calendarEvent.findMany({
      orderBy: { scheduledAt: 'asc' }
    });

    // Filter events where logged in user is either organizer or attendee
    const filtered = events.filter(e => {
      const attendees = e.attendees as string[] || [];
      return e.organizerId === req.user?.uid || attendees.includes(userEmail);
    });

    res.json(filtered);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST schedule event
router.post('/events', async (req: AuthenticatedRequest, res: Response) => {
  const { title, description, scheduledAt, durationMinutes, location, attendees } = req.body;
  const organizerId = req.user?.uid || 'SYSTEM';

  try {
    const event = await prisma.calendarEvent.create({
      data: {
        title,
        description,
        scheduledAt: new Date(scheduledAt),
        durationMinutes: parseInt(durationMinutes) || 30,
        location,
        attendees: attendees || [],
        organizerId
      }
    });

    // Also send an invitation email to all attendees automatically
    const userEmail = req.user?.email || 'system@mentneo.com';
    const parsedAttendees = attendees as string[] || [];

    for (const recipient of parsedAttendees) {
      await prisma.emailMessage.create({
        data: {
          senderEmail: userEmail,
          recipientEmail: recipient,
          subject: `Meeting Invitation: ${title}`,
          body: `You are invited to a meeting scheduled on ${new Date(scheduledAt).toLocaleString()}.\nLocation/Link: ${location || 'N/A'}\n\nDescription: ${description || 'No description provided.'}`,
          status: 'SENT',
          category: 'DIRECT'
        }
      });
    }

    res.status(201).json(event);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
