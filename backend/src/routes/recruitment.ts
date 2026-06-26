import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { isMock, mockDb, prisma } from '../db';

const router = Router();

// GET all job postings
router.get('/jobs', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.jobPostings);
    }
    const jobs = await prisma.jobPosting.findMany();
    res.json(jobs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create job posting
router.post('/jobs', async (req: AuthenticatedRequest, res: Response) => {
  const { title, description, department, location, type } = req.body;
  try {
    if (isMock) {
      const newJob = {
        id: `job-${mockDb.jobPostings.length + 1}`,
        title,
        description,
        department,
        location,
        type,
        status: 'OPEN',
        createdAt: new Date()
      };
      mockDb.jobPostings.push(newJob);
      return res.status(201).json(newJob);
    }
    const newJob = await prisma.jobPosting.create({
      data: { title, description, department, location, type }
    });
    res.status(201).json(newJob);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET all candidates
router.get('/candidates', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.candidates);
    }
    const candidates = await prisma.candidate.findMany({
      include: { jobPosting: true }
    });
    res.json(candidates);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST create candidate
router.post('/candidates', async (req: AuthenticatedRequest, res: Response) => {
  const { firstName, lastName, email, phone, jobPostingId, resumeUrl } = req.body;
  try {
    // Generate simple mock AI score and analysis
    const aiScore = Math.floor(Math.random() * 30) + 70; // 70 to 100
    const aiAnalysis = `Candidate demonstrates strong competence in fields matching the job description. Relevant skills matched: React, JavaScript, communication. Estimated fit: ${aiScore >= 85 ? 'High' : 'Moderate'}.`;

    if (isMock) {
      const newCand = {
        id: `cand-${mockDb.candidates.length + 1}`,
        firstName,
        lastName,
        email,
        phone,
        resumeUrl,
        aiScore,
        aiAnalysis,
        jobPostingId,
        status: 'APPLIED',
        createdAt: new Date()
      };
      mockDb.candidates.push(newCand);
      return res.status(201).json(newCand);
    }

    const newCand = await prisma.candidate.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        resumeUrl,
        aiScore,
        aiAnalysis,
        jobPostingId,
        status: 'APPLIED'
      }
    });
    res.status(201).json(newCand);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update candidate status
router.patch('/candidates/:id/status', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // Applied, Screening, Interview, Evaluation, Offer, Hired, Rejected
  try {
    if (isMock) {
      const cand = mockDb.candidates.find((c) => c.id === id);
      if (cand) {
        cand.status = status;
        return res.json(cand);
      }
      return res.status(404).json({ error: 'Candidate not found' });
    }
    const updated = await prisma.candidate.update({
      where: { id },
      data: { status }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET scheduled interviews
router.get('/interviews', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (isMock) {
      return res.json(mockDb.interviews);
    }
    const interviews = await prisma.interview.findMany({
      include: { candidate: true }
    });
    res.json(interviews);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST schedule interview
router.post('/interviews', async (req: AuthenticatedRequest, res: Response) => {
  const { candidateId, scheduledAt, interviewer, type } = req.body;
  try {
    if (isMock) {
      const newIntv = {
        id: `intv-${mockDb.interviews.length + 1}`,
        candidateId,
        scheduledAt: new Date(scheduledAt),
        interviewer,
        type,
        feedback: null,
        status: 'SCHEDULED',
        createdAt: new Date()
      };
      mockDb.interviews.push(newIntv);
      
      // Auto move candidate status to 'INTERVIEW'
      const cand = mockDb.candidates.find((c) => c.id === candidateId);
      if (cand) cand.status = 'INTERVIEW';

      return res.status(201).json(newIntv);
    }

    const newIntv = await prisma.interview.create({
      data: {
        candidateId,
        scheduledAt: new Date(scheduledAt),
        interviewer,
        type,
        status: 'SCHEDULED'
      }
    });

    await prisma.candidate.update({
      where: { id: candidateId },
      data: { status: 'INTERVIEW' }
    });

    res.status(201).json(newIntv);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
