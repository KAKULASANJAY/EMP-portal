import 'dotenv/config';
import { Router, Request, Response } from 'express';
import { isMock, mockDb, prisma } from '../db';

const router = Router();

// GET all open job postings (Public)
router.get('/jobs', async (req: Request, res: Response) => {
  try {
    if (isMock) {
      const openJobs = mockDb.jobPostings.filter(j => j.status === 'OPEN');
      return res.json(openJobs);
    }

    const openJobs = await prisma.jobPosting.findMany({
      where: { status: 'OPEN' }
    });
    res.json(openJobs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET a specific job posting (Public)
router.get('/jobs/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    if (isMock) {
      const job = mockDb.jobPostings.find(j => j.id === id && j.status === 'OPEN');
      if (job) return res.json(job);
      return res.status(404).json({ error: 'Job posting not found' });
    }

    const job = await prisma.jobPosting.findFirst({
      where: { id, status: 'OPEN' }
    });
    if (job) return res.json(job);
    res.status(404).json({ error: 'Job posting not found' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST submit job application (Public)
router.post('/jobs/:id/apply', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { firstName, lastName, email, phone, resumeText } = req.body;

  if (!firstName || !lastName || !email || !resumeText) {
    return res.status(400).json({ error: 'First name, last name, email and resume content are required.' });
  }

  try {
    // Generate AI match score and analysis based on resume keywords
    const keywords = ['react', 'node', 'typescript', 'postgres', 'aws', 'docker', 'graphql', 'nextjs', 'python', 'django', 'agile', 'scrum'];
    const resumeLower = resumeText.toLowerCase();
    
    let matchedKeywords = keywords.filter(kw => resumeLower.includes(kw));
    let baseScore = 60;
    let scoreBoost = matchedKeywords.length * 4;
    let aiScore = Math.min(100, baseScore + scoreBoost);
    
    let aiAnalysis = `Candidate demonstrates strong technical competence. Key matched keywords: ${matchedKeywords.join(', ').toUpperCase()}. Estimated alignment rating: ${aiScore >= 85 ? 'High' : 'Moderate'}. Recommendation: Proceed to screening.`;

    if (isMock) {
      // Verify job exists
      const job = mockDb.jobPostings.find(j => j.id === id);
      if (!job) {
        return res.status(404).json({ error: 'Job posting not found.' });
      }

      const newCand = {
        id: `cand-${mockDb.candidates.length + 1}`,
        firstName,
        lastName,
        email,
        phone,
        resumeUrl: 'https://example.com/resumes/uploaded_candidate.pdf',
        aiScore,
        aiAnalysis,
        jobPostingId: id,
        status: 'APPLIED',
        createdAt: new Date()
      };

      mockDb.candidates.push(newCand);

      // Create notification for recruiter
      mockDb.notifications.push({
        id: `ntf-${mockDb.notifications.length + 1}`,
        userId: 'mock-user-123', // Send notification to admin/recruiter
        title: 'New Applicant Received',
        message: `${firstName} ${lastName} applied for ${job.title} (AI Match: ${aiScore}%)`,
        isRead: false,
        createdAt: new Date()
      });

      return res.status(201).json(newCand);
    }

    // Verify job exists in database
    const job = await prisma.jobPosting.findUnique({
      where: { id }
    });
    if (!job) {
      return res.status(404).json({ error: 'Job posting not found.' });
    }

    const newCand = await prisma.candidate.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        resumeUrl: 'https://example.com/resumes/uploaded_candidate.pdf',
        aiScore,
        aiAnalysis,
        jobPostingId: id,
        status: 'APPLIED'
      }
    });

    // Create notification in DB
    await prisma.notification.create({
      data: {
        userId: 'admin-recipient', // Generic recipient or target roles
        title: 'New Applicant Received',
        message: `${firstName} ${lastName} applied for ${job.title} (AI Match: ${aiScore}%)`,
        isRead: false
      }
    });

    res.status(201).json(newCand);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
