import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// POST Screen Resume
router.post('/screen-resume', async (req: AuthenticatedRequest, res: Response) => {
  const { resumeText, jobTitle } = req.body;

  if (!resumeText || !jobTitle) {
    return res.status(400).json({ error: 'resumeText and jobTitle are required' });
  }

  // Simulate AI parsing and scoring
  const keywords = ['react', 'node', 'typescript', 'postgres', 'aws', 'docker', 'graphql', 'nextjs', 'python', 'django', 'agile', 'scrum'];
  const resumeLower = resumeText.toLowerCase();
  
  let matchedKeywords = keywords.filter(kw => resumeLower.includes(kw));
  let baseScore = 60;
  let scoreBoost = matchedKeywords.length * 4;
  let finalScore = Math.min(100, baseScore + scoreBoost);

  // Simulating detailed AI breakdown
  setTimeout(() => {
    res.json({
      score: finalScore,
      analysis: {
        strengths: matchedKeywords.slice(0, 4).map(kw => kw.toUpperCase()),
        weaknesses: keywords.filter(kw => !matchedKeywords.includes(kw)).slice(0, 3).map(kw => kw.toUpperCase()),
        summary: `The candidate possesses a solid match for the '${jobTitle}' role with key technical proficiencies in ${matchedKeywords.join(', ')}. Communication and system design experience appear prominent in their resume description. Recommend moving to screening.`,
        recommendation: finalScore >= 80 ? 'STRONG_PROCEED' : finalScore >= 70 ? 'PROCEED' : 'HOLD'
      }
    });
  }, 1000); // simulate delay
});

// POST Generate Interview Questions
router.post('/interview-questions', async (req: AuthenticatedRequest, res: Response) => {
  const { candidateName, jobTitle, targetFocus } = req.body; // targetFocus e.g. "TECHNICAL", "BEHAVIORAL"

  if (!candidateName || !jobTitle) {
    return res.status(400).json({ error: 'candidateName and jobTitle are required' });
  }

  const focus = targetFocus || 'TECHNICAL';

  const questionBank: Record<string, string[]> = {
    TECHNICAL: [
      `Can you explain the differences between React's Virtual DOM and the real DOM? How does it affect performance?`,
      `How do you handle database migration versioning in production when working with a team on Postgres/Neon?`,
      `Explain your experience setting up middleware in Express.js. How do you implement global error boundary handling?`,
      `What is your approach to handling scale and connection pools in serverless databases like Neon PostgreSQL?`
    ],
    BEHAVIORAL: [
      `Describe a time you had a technical disagreement with a team lead. How did you resolve it and move forward?`,
      `Can you tell us about a time a project deadline was at risk? What steps did you take to manage stakeholder expectations?`,
      `Explain how you handle onboarding to a large, existing codebase with minimal documentation.`,
      `Tell us about a mistake you made in a recent deployment. What did you learn and how did you prevent it in the future?`
    ],
    HYBRID: [
      `How do you balance writing clean, dry code against meeting aggressive feature deadlines?`,
      `Explain a complex technical system you designed recently to a non-technical manager.`,
      `What processes do you implement to ensure high code quality (PR reviews, linting, test suites) in your team?`
    ]
  };

  const selectedQuestions = questionBank[focus] || questionBank.HYBRID;

  res.json({
    candidateName,
    jobTitle,
    focus,
    questions: selectedQuestions,
    evaluationGuidelines: `Look for answers that detail specific methodologies, mention libraries (e.g. Prisma, React Query), and show structured debugging thinking. Grade on clarity, accuracy, and senior communication style.`
  });
});

// POST Sales Recommendations / Scoring
router.post('/sales-prediction', async (req: AuthenticatedRequest, res: Response) => {
  const { leadId, companyName, value } = req.body;

  if (!leadId || !companyName) {
    return res.status(400).json({ error: 'leadId and companyName are required' });
  }

  // AI opportunity scoring calculation
  const leadValue = parseFloat(value) || 10000;
  const winProbability = leadValue > 100000 ? 0.65 : leadValue > 50000 ? 0.78 : 0.85;

  res.json({
    leadId,
    companyName,
    winProbability,
    healthScore: 'HIGH',
    salesRecommendations: [
      `Schedule a technical deep-dive demonstrating Mentneo's integrated billing capabilities before next Thursday.`,
      `Propose a pilot phase containing up to 10 seat licenses to lower customer friction.`,
      `Starlight encryption compliance is a key requirement for Stark; highlight database audit logging capabilities.`
    ]
  });
});

// POST Generate Report
router.post('/generate-report', async (req: AuthenticatedRequest, res: Response) => {
  const { reportType } = req.body; // HR, SALES, FINANCE

  if (!reportType) {
    return res.status(400).json({ error: 'reportType is required' });
  }

  const reports: Record<string, any> = {
    HR: {
      title: 'Monthly HR Operations & Resource Utilization Report',
      metrics: {
        activeEmployees: 5,
        activeInterns: 3,
        attendanceRate: '98.2%',
        attritionRate: '0.0%'
      },
      insights: [
        'Team performance review cycles completed for all staff.',
        'Leave requests show typical summer pattern; team capacity remains at 92%.',
        'Intern recruitment pipeline is active with 3 new candidates ready for interview.'
      ]
    },
    SALES: {
      title: 'Executive Sales Pipeline & Opportunity Report',
      metrics: {
        activeLeadsCount: 3,
        pipelineValue: 189000.0,
        winRateAverage: '81%'
      },
      insights: [
        'Stark Industries migration contract ($120k) has moved to the final negotiation phase.',
        'Closed-won deals generated $24,000 in monthly recurring licensing revenue.',
        'Recommend assigning a secondary account rep to Wayne Enterprises to capture additional service hours.'
      ]
    },
    FINANCE: {
      title: 'Financial Health & Profit & Loss Analysis',
      metrics: {
        totalReceivables: 110000.0,
        collectedRevenue: 85000.0,
        pendingExpenses: 154.5,
        approvedExpenses: 89.0
      },
      insights: [
        'Operating margins are at 78% due to low infrastructure expenditures in initial setup.',
        'Accounts receivable collections are healthy, with 1 invoice outstanding (Stark Industries - $25k).',
        'Tax provision and payroll liabilities are fully funded for the current billing cycle.'
      ]
    }
  };

  const selectedReport = reports[reportType.toUpperCase()] || reports.HR;

  res.json({
    reportType,
    generatedAt: new Date(),
    ...selectedReport
  });
});

export default router;
