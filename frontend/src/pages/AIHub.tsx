import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Cpu, 
  Search, 
  FileText, 
  MessageSquare, 
  TrendingUp, 
  CheckCircle,
  HelpCircle,
  Code2,
  Sparkles,
  RefreshCw
} from 'lucide-react';

const AIHub: React.FC = () => {
  const { getIdToken } = useAuth();
  const [activeSection, setActiveSection] = useState<'screener' | 'interview' | 'reports'>('screener');
  const [loading, setLoading] = useState(false);

  // Resume Screener states
  const [resumeText, setResumeText] = useState('');
  const [jobTitle, setJobTitle] = useState('Senior Full Stack Engineer');
  const [screenResult, setScreenResult] = useState<any>(null);

  // Interview Assistant states
  const [candidateName, setCandidateName] = useState('');
  const [candidateJob, setCandidateJob] = useState('Senior Full Stack Engineer');
  const [interviewFocus, setInterviewFocus] = useState('TECHNICAL');
  const [interviewResult, setInterviewResult] = useState<any>(null);

  // Report Generator states
  const [reportType, setReportType] = useState('HR');
  const [reportResult, setReportResult] = useState<any>(null);

  // General AI submit handlers
  const handleScreenResume = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setScreenResult(null);

    try {
      const token = await getIdToken();
      const res = await fetch('/api/ai/screen-resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ resumeText, jobTitle })
      });

      if (res.ok) {
        setScreenResult(await res.json());
      }
    } catch (err) {
      console.error('Error screening resume:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setInterviewResult(null);

    try {
      const token = await getIdToken();
      const res = await fetch('/api/ai/interview-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ candidateName, jobTitle: candidateJob, targetFocus: interviewFocus })
      });

      if (res.ok) {
        setInterviewResult(await res.json());
      }
    } catch (err) {
      console.error('Error generating questions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setReportResult(null);

    try {
      const token = await getIdToken();
      const res = await fetch('/api/ai/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ reportType })
      });

      if (res.ok) {
        setReportResult(await res.json());
      }
    } catch (err) {
      console.error('Error generating report:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 fade-in">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-indigo-900/60 to-purple-900/40 border border-indigo-500/20 relative overflow-hidden glass shadow-xl">
        <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none">
          <Cpu className="h-64 w-64 animate-spin-slow" />
        </div>
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5" />
            AI Enterprise Copilot Active
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-extrabold text-white tracking-tight">Mentneo Intelligence Engine</h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Harness integrated NLP and machine learning filters to evaluate hiring pipelines, synthesize executive reports, and generate structured interviews.
          </p>
        </div>
      </div>

      {/* Grid selector cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1 */}
        <button 
          onClick={() => setActiveSection('screener')}
          className={`p-6 rounded-2xl border text-left transition-all flex flex-col gap-3 ${
            activeSection === 'screener' 
              ? 'bg-indigo-600/10 border-indigo-500/40 shadow-lg shadow-indigo-500/5' 
              : 'bg-slate-900/40 border-slate-800 hover:border-slate-700/80 glass'
          }`}
        >
          <div className="bg-indigo-500/15 text-indigo-400 p-2.5 rounded-xl self-start">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white">AI Resume Screener</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">Screen applicant resumes and score technical matching metrics.</p>
          </div>
        </button>

        {/* Card 2 */}
        <button 
          onClick={() => setActiveSection('interview')}
          className={`p-6 rounded-2xl border text-left transition-all flex flex-col gap-3 ${
            activeSection === 'interview' 
              ? 'bg-indigo-600/10 border-indigo-500/40 shadow-lg shadow-indigo-500/5' 
              : 'bg-slate-900/40 border-slate-800 hover:border-slate-700/80 glass'
          }`}
        >
          <div className="bg-purple-500/15 text-purple-400 p-2.5 rounded-xl self-start">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white">AI Interview Architect</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">Synthesize structured questions and behavioral grading guidelines.</p>
          </div>
        </button>

        {/* Card 3 */}
        <button 
          onClick={() => setActiveSection('reports')}
          className={`p-6 rounded-2xl border text-left transition-all flex flex-col gap-3 ${
            activeSection === 'reports' 
              ? 'bg-indigo-600/10 border-indigo-500/40 shadow-lg shadow-indigo-500/5' 
              : 'bg-slate-900/40 border-slate-800 hover:border-slate-700/80 glass'
          }`}
        >
          <div className="bg-emerald-500/15 text-emerald-400 p-2.5 rounded-xl self-start">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white">AI Executive Summarizer</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">Generate dynamic summaries of HR, sales, and accounts cashflow.</p>
          </div>
        </button>
      </div>

      {/* Forms & Outputs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Form Column */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass">
          {activeSection === 'screener' && (
            <form onSubmit={handleScreenResume} className="space-y-4">
              <h3 className="font-display font-bold text-lg text-white">Screen Resume</h3>
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Job Designation</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Resume Text Content</label>
                <textarea
                  required
                  rows={8}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600 font-mono"
                  placeholder="Paste CV text containing skills, projects, and work history..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
              >
                {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Cpu className="h-4 w-4" />}
                Evaluate Skills Match
              </button>
            </form>
          )}

          {activeSection === 'interview' && (
            <form onSubmit={handleGenerateQuestions} className="space-y-4">
              <h3 className="font-display font-bold text-lg text-white">Interview Architect</h3>
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Candidate Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Alice Brown"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Job Designation</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  value={candidateJob}
                  onChange={(e) => setCandidateJob(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Evaluation Focus</label>
                <select
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
                  value={interviewFocus}
                  onChange={(e) => setInterviewFocus(e.target.value)}
                >
                  <option value="TECHNICAL">Technical Architecture</option>
                  <option value="BEHAVIORAL">Behavioral / Leadership</option>
                  <option value="HYBRID">Hybrid / SLA management</option>
                </select>
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
              >
                {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
                Generate Round Guidelines
              </button>
            </form>
          )}

          {activeSection === 'reports' && (
            <form onSubmit={handleGenerateReport} className="space-y-4">
              <h3 className="font-display font-bold text-lg text-white">Report Synthesizer</h3>
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Operational Scope</label>
                <select
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                >
                  <option value="HR">HR Operations & Attrition</option>
                  <option value="SALES">Sales Pipeline & CRM Weighted Val</option>
                  <option value="FINANCE">P&L accounts cashflow margins</option>
                </select>
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
              >
                {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
                Compile Executive Report
              </button>
            </form>
          )}
        </div>

        {/* Output Column (occupies 2/3 of grid) */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass min-h-[400px] flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-6">
              <h3 className="font-display font-bold text-lg text-white">AI Output Console</h3>
              <span className="text-[10px] font-mono text-slate-500">SYSTEM: ONLINE</span>
            </div>

            {loading && (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                <span className="text-xs text-slate-400 font-medium">Processing through NLP clusters...</span>
              </div>
            )}

            {!loading && !screenResult && !interviewResult && !reportResult && (
              <div className="text-center py-20 space-y-2.5">
                <HelpCircle className="h-10 w-10 text-slate-600 mx-auto" />
                <h4 className="text-sm font-bold text-slate-300">Awaiting inputs</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">Configure options in the control panel to evaluate applicant files or generate models.</p>
              </div>
            )}

            {/* Resume Screener Output */}
            {!loading && activeSection === 'screener' && screenResult && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex justify-between items-center">
                  <h4 className="font-display font-bold text-base text-white">CV Analysis Breakdown</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Match score:</span>
                    <span className={`text-sm font-extrabold px-2.5 py-1 rounded ${
                      screenResult.score >= 85 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                      'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {screenResult.score}%
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono">
                  {screenResult.analysis.summary}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                    <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Strengths Detected</h5>
                    <ul className="space-y-1.5">
                      {screenResult.analysis.strengths.map((str: string, i: number) => (
                        <li key={i} className="text-xs text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle className="h-3.5 w-3.5" />
                          {str}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                    <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Scope Gaps</h5>
                    <ul className="space-y-1.5">
                      {screenResult.analysis.weaknesses.map((weak: string, i: number) => (
                        <li key={i} className="text-xs text-slate-400 flex items-center gap-1.5">
                          <Code2 className="h-3.5 w-3.5 text-slate-600" />
                          {weak}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Interview Architect Output */}
            {!loading && activeSection === 'interview' && interviewResult && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h4 className="font-display font-bold text-base text-white">Round: {interviewResult.focus} Evaluator Guide</h4>
                  <p className="text-[11px] text-indigo-400 mt-1">Candidate: {interviewResult.candidateName} ({interviewResult.jobTitle})</p>
                </div>

                <div className="space-y-4">
                  {interviewResult.questions.map((q: string, i: number) => (
                    <div key={i} className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 space-y-1">
                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">Question {i+1}</span>
                      <p className="text-xs font-medium text-slate-200 leading-relaxed">{q}</p>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl text-xs text-slate-300 leading-relaxed">
                  <h5 className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-indigo-400" />
                    Grading Rubrics
                  </h5>
                  {interviewResult.evaluationGuidelines}
                </div>
              </div>
            )}

            {/* Summarizer Output */}
            {!loading && activeSection === 'reports' && reportResult && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h4 className="font-display font-bold text-base text-white">{reportResult.title}</h4>
                  <p className="text-[10px] text-slate-500 mt-1">Generated date: {new Date(reportResult.generatedAt).toLocaleString()}</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(reportResult.metrics).map(([key, val]: any) => (
                    <div key={key} className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">{key.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="text-xl font-bold text-white mt-1.5 block">{val}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider">AI Operations Insights</h5>
                  <ul className="space-y-2">
                    {reportResult.insights.map((ins: string, i: number) => (
                      <li key={i} className="text-xs text-slate-300 leading-relaxed flex items-start gap-2 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                        <span className="text-indigo-400 font-bold">#</span>
                        <span>{ins}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {!loading && (screenResult || interviewResult || reportResult) && (
            <div className="border-t border-slate-800 pt-4 mt-8 flex justify-end text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
              <span>Verified under Mentneo AI compliance protocols</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIHub;
