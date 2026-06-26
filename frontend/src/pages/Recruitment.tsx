import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Briefcase, 
  MapPin, 
  User, 
  Calendar, 
  Clock, 
  Cpu, 
  CheckCircle,
  AlertCircle,
  FileText,
  UserCheck,
  Share2,
  Check
} from 'lucide-react';

const Recruitment: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'jobs' | 'pipeline' | 'interviews'>('pipeline');
  const [jobs, setJobs] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedJobId, setCopiedJobId] = useState<string | null>(null);

  const handleShareLink = (jobId: string) => {
    const shareUrl = `${window.location.origin}/apply/${jobId}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedJobId(jobId);
    setTimeout(() => setCopiedJobId(null), 2000);
  };

  // Form modals
  const [showJobModal, setShowJobModal] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);

  // Form states
  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    department: 'Engineering',
    location: '',
    type: 'FULL_TIME'
  });

  const [intvForm, setIntvForm] = useState({
    candidateId: '',
    scheduledAt: '',
    interviewer: '',
    type: 'TECHNICAL'
  });

  const [candidateForm, setCandidateForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    jobPostingId: '',
    resumeText: ''
  });
  const [showCandidateModal, setShowCandidateModal] = useState(false);

  const fetchRecruitmentData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      const jobsRes = await fetch('/api/recruitment/jobs', { headers });
      setJobs(await jobsRes.json());

      const candRes = await fetch('/api/recruitment/candidates', { headers });
      setCandidates(await candRes.json());

      const intvRes = await fetch('/api/recruitment/interviews', { headers });
      setInterviews(await intvRes.json());
    } catch (err) {
      console.error('Error fetching recruitment data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRecruitmentData();
    }
  }, [user]);

  const handleJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/recruitment/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(jobForm)
      });
      if (res.ok) {
        setShowJobModal(false);
        setJobForm({ title: '', description: '', department: 'Engineering', location: '', type: 'FULL_TIME' });
        fetchRecruitmentData();
      }
    } catch (err) {
      console.error('Error creating job:', err);
    }
  };

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/recruitment/candidates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(candidateForm)
      });
      if (res.ok) {
        setShowCandidateModal(false);
        setCandidateForm({ firstName: '', lastName: '', email: '', phone: '', jobPostingId: '', resumeText: '' });
        fetchRecruitmentData();
      }
    } catch (err) {
      console.error('Error submitting candidate:', err);
    }
  };

  const handleInterviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/recruitment/interviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(intvForm)
      });
      if (res.ok) {
        setShowInterviewModal(false);
        setIntvForm({ candidateId: '', scheduledAt: '', interviewer: '', type: 'TECHNICAL' });
        fetchRecruitmentData();
      }
    } catch (err) {
      console.error('Error scheduling interview:', err);
    }
  };

  const handleMoveCandidate = async (candidateId: string, nextStatus: string) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/recruitment/candidates/${candidateId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchRecruitmentData();
      }
    } catch (err) {
      console.error('Error moving candidate:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  const pipelineStages = [
    { key: 'APPLIED', label: 'Applied' },
    { key: 'SCREENING', label: 'Screening' },
    { key: 'INTERVIEW', label: 'Interview' },
    { key: 'EVALUATION', label: 'Evaluation' },
    { key: 'OFFER_EXTENDED', label: 'Offer' },
    { key: 'HIRED', label: 'Hired' }
  ];

  return (
    <div className="p-8 space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Recruitment & ATS</h1>
          <p className="text-slate-400 text-sm mt-1">Configure active career portals, analyze candidates with AI-Resume scoring, and schedule interviews.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowCandidateModal(true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-xl font-medium transition-all duration-200"
          >
            <User className="h-5 w-5" />
            Add Candidate
          </button>
          <button 
            onClick={() => setShowJobModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-medium shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
          >
            <Plus className="h-5 w-5" />
            Create Posting
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-800 flex gap-6">
        <button 
          onClick={() => setActiveTab('pipeline')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'pipeline' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Candidate Pipeline Board
        </button>
        <button 
          onClick={() => setActiveTab('jobs')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'jobs' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Active Job Postings ({jobs.length})
        </button>
        <button 
          onClick={() => setActiveTab('interviews')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'interviews' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Interviews & Schedules
        </button>
      </div>

      {/* Tab Contents */}
      <div>
        {/* Tab 1: Pipeline Board */}
        {activeTab === 'pipeline' && (
          <div className="flex gap-4 overflow-x-auto pb-6 -mx-8 px-8 max-w-full">
            {pipelineStages.map((stage) => {
              const stageCands = candidates.filter(c => c.status === stage.key);
              return (
                <div key={stage.key} className="w-80 flex-shrink-0 flex flex-col gap-4">
                  <div className="flex justify-between items-center bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{stage.label}</span>
                    <span className="bg-slate-800 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded-full">{stageCands.length}</span>
                  </div>

                  <div className="kanban-column flex-1">
                    {stageCands.map((cand) => (
                      <div 
                        key={cand.id} 
                        className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all cursor-pointer space-y-3"
                        onClick={() => {
                          setSelectedCandidate(cand);
                          setShowResumeModal(true);
                        }}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-sm font-bold text-slate-100">{cand.firstName} {cand.lastName}</h4>
                          {cand.aiScore && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 ${
                              cand.aiScore >= 90 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                              cand.aiScore >= 80 ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 
                              'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>
                              <Cpu className="h-3 w-3" />
                              {cand.aiScore}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-400 truncate">
                          Role: {jobs.find(j => j.id === cand.jobPostingId)?.title || 'React Dev'}
                        </p>

                        <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-900 pt-2.5">
                          <span>{new Date(cand.createdAt).toLocaleDateString()}</span>
                          
                          {/* Navigation quick selectors */}
                          <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                            {stage.key !== 'APPLIED' && (
                              <button 
                                onClick={() => {
                                  const idx = pipelineStages.findIndex(s => s.key === stage.key);
                                  handleMoveCandidate(cand.id, pipelineStages[idx - 1].key);
                                }}
                                className="px-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded text-[9px]"
                              >
                                ◀
                              </button>
                            )}
                            {stage.key !== 'HIRED' && (
                              <button 
                                onClick={() => {
                                  const idx = pipelineStages.findIndex(s => s.key === stage.key);
                                  handleMoveCandidate(cand.id, pipelineStages[idx + 1].key);
                                }}
                                className="px-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded text-[9px]"
                              >
                                ▶
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Job Postings */}
        {activeTab === 'jobs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <div key={job.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col justify-between hover:border-slate-700/80 transition-all">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">{job.title}</h3>
                      <span className="text-xs text-indigo-400 font-semibold">{job.department}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {job.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{job.description}</p>

                  <div className="flex gap-4 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4" />
                      <span>{job.type}</span>
                    </div>
                  </div>
                </div>
                <div className="border-t border-slate-800/80 pt-4 mt-6 flex justify-between items-center">
                  <div className="flex gap-4 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    <span>Created: {new Date(job.createdAt).toLocaleDateString()}</span>
                    <span>Candidates: {candidates.filter(c => c.jobPostingId === job.id).length}</span>
                  </div>
                  <button
                    onClick={() => handleShareLink(job.id)}
                    className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold px-3 py-1.5 rounded-xl bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/10 transition-all duration-200"
                  >
                    {copiedJobId === job.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" />
                        <span>Share Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Interviews */}
        {activeTab === 'interviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Schedule Interview */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-4">
              <h3 className="font-display font-bold text-lg text-white">Schedule Interview</h3>
              <form onSubmit={handleInterviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Candidate</label>
                  <select
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={intvForm.candidateId}
                    onChange={(e) => setIntvForm({ ...intvForm, candidateId: e.target.value })}
                  >
                    <option value="">Select Candidate...</option>
                    {candidates.filter(c => c.status !== 'REJECTED' && c.status !== 'HIRED').map(c => (
                      <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Scheduled Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={intvForm.scheduledAt}
                    onChange={(e) => setIntvForm({ ...intvForm, scheduledAt: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Interviewer Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. Robert Johnson"
                    value={intvForm.interviewer}
                    onChange={(e) => setIntvForm({ ...intvForm, interviewer: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Interview Type</label>
                  <select
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={intvForm.type}
                    onChange={(e) => setIntvForm({ ...intvForm, type: e.target.value })}
                  >
                    <option value="TECHNICAL">Technical Round</option>
                    <option value="HR">HR Culture Round</option>
                    <option value="BEHAVIORAL">Behavioral</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <Calendar className="h-4 w-4" />
                  Schedule Round
                </button>
              </form>
            </div>

            {/* Upcoming Interviews List */}
            <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col gap-4">
              <h3 className="font-display font-bold text-lg text-white">Interview Timelines</h3>
              <div className="space-y-4">
                {interviews.map((intv) => {
                  const cand = candidates.find(c => c.id === intv.candidateId);
                  return (
                    <div 
                      key={intv.id} 
                      className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-700/60 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-indigo-500/10 text-indigo-400 p-2.5 rounded-lg">
                          <Calendar className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-100">{cand ? `${cand.firstName} ${cand.lastName}` : 'Alice Brown'}</h4>
                          <span className="text-[11px] text-slate-400">Interviewer: {intv.interviewer} • Type: {intv.type}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 text-xs">
                        <span className="flex items-center gap-1 text-slate-300">
                          <Clock className="h-4 w-4 text-indigo-400" />
                          {new Date(intv.scheduledAt).toLocaleString()}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {intv.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Candidate Resume details / AI Analysis Modal */}
      {showResumeModal && selectedCandidate && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Candidate File: {selectedCandidate.firstName} {selectedCandidate.lastName}</h3>
              <button onClick={() => setShowResumeModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Profile details */}
              <div className="space-y-4 border-r border-slate-800/80 pr-6">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Status</span>
                  <span className="inline-block mt-1 text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {selectedCandidate.status}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Email</span>
                  <span className="text-xs text-slate-300">{selectedCandidate.email}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Phone</span>
                  <span className="text-xs text-slate-300">{selectedCandidate.phone || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Job Link</span>
                  <span className="text-xs text-slate-300">
                    {jobs.find(j => j.id === selectedCandidate.jobPostingId)?.title || 'N/A'}
                  </span>
                </div>
              </div>

              {/* AI scoring card */}
              <div className="md:col-span-2 space-y-5">
                <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-xl p-4 flex items-start gap-4">
                  <div className="bg-indigo-600/20 text-indigo-400 p-2.5 rounded-lg">
                    <Cpu className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      AI Resume Screener Score
                      <span className="bg-indigo-600 text-white text-xs font-extrabold px-2 py-0.5 rounded">
                        {selectedCandidate.aiScore}% Match
                      </span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      {selectedCandidate.aiAnalysis || 'No analysis available.'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">File Attachment</span>
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-slate-500" />
                      <span>resume_{selectedCandidate.firstName.toLowerCase()}.pdf</span>
                    </div>
                    <a 
                      href={selectedCandidate.resumeUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="text-indigo-400 hover:underline"
                    >
                      Download
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 flex justify-between gap-4">
              <button 
                onClick={() => {
                  handleMoveCandidate(selectedCandidate.id, 'REJECTED');
                  setShowResumeModal(false);
                }}
                className="bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-red-400 text-xs px-4 py-2 rounded-lg font-medium"
              >
                Reject Applicant
              </button>
              <button 
                onClick={() => {
                  handleMoveCandidate(selectedCandidate.id, 'HIRED');
                  setShowResumeModal(false);
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-4 py-2 rounded-lg font-medium shadow-md"
              >
                Hire Candidate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add candidate modal */}
      {showCandidateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Add Job Candidate</h3>
              <button onClick={() => setShowCandidateModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <form onSubmit={handleCandidateSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">First Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={candidateForm.firstName}
                    onChange={(e) => setCandidateForm({ ...candidateForm, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Last Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={candidateForm.lastName}
                    onChange={(e) => setCandidateForm({ ...candidateForm, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Email</label>
                  <input
                    type="email"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={candidateForm.email}
                    onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Phone</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={candidateForm.phone}
                    onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Apply for Position</label>
                <select
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  value={candidateForm.jobPostingId}
                  onChange={(e) => setCandidateForm({ ...candidateForm, jobPostingId: e.target.value })}
                >
                  <option value="">Select Job...</option>
                  {jobs.map(j => (
                    <option key={j.id} value={j.id}>{j.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Resume Text Content (for AI scoring)</label>
                <textarea
                  required
                  rows={4}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                  placeholder="Paste candidate resume skills, summary, and work history here..."
                  value={candidateForm.resumeText}
                  onChange={(e) => setCandidateForm({ ...candidateForm, resumeText: e.target.value })}
                />
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <UserCheck className="h-5 w-5" />
                  Evaluate & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Job Modal */}
      {showJobModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Create Career Job Posting</h3>
              <button onClick={() => setShowJobModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <form onSubmit={handleJobSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Job Title</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Senior Full Stack Engineer"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  required
                  rows={4}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                  placeholder="Summarize roles, responsibilities, and technical stack prerequisites..."
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Department</label>
                  <select
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={jobForm.department}
                    onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Human Resources">HR</option>
                    <option value="Sales & Marketing">Sales</option>
                    <option value="Finance & Accounts">Finance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Location</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. Remote / Austin, TX"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Job Type</label>
                  <select
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={jobForm.type}
                    onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                  >
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="CONTRACT">Contract</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <Plus className="h-5 w-5" />
                  Publish Career Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper SVG Icon component
const XCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default Recruitment;
