import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { 
  Sparkles, 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Cpu, 
  CheckCircle,
  FileCheck,
  Briefcase
} from 'lucide-react';

const Apply: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form states
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    resumeText: ''
  });

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const res = await fetch(`/api/public/jobs/${jobId}`);
        if (res.ok) {
          setJob(await res.json());
        } else {
          setJob(null);
        }
      } catch (err) {
        console.error('Error fetching job detail:', err);
      } finally {
        setLoading(false);
      }
    };
    if (jobId) fetchJobDetails();
  }, [jobId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        setSuccess(true);
        // Trigger confetti celebration!
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#a5b4fc', '#d946ef', '#10b981']
        });
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit application.');
      }
    } catch (err) {
      console.error('Error submitting application:', err);
      alert('An error occurred during submission.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <Briefcase className="h-12 w-12 text-red-400" />
        <h2 className="text-xl font-bold">Job Posting Not Found</h2>
        <p className="text-sm text-slate-500 max-w-sm">The job listing you are trying to access is closed or does not exist.</p>
        <Link to="/careers" className="text-xs text-indigo-400 hover:underline flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to Careers Portal
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Glow layers */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>

      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/careers" className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Careers
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Mentneo Applicant Portal</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto px-6 py-12 w-full z-10">
        {success ? (
          <div className="p-8 bg-slate-900/30 border border-slate-800 rounded-3xl glass text-center space-y-6 animate-fadeIn py-16">
            <div className="inline-flex bg-emerald-500/10 text-emerald-400 p-4 rounded-2xl border border-emerald-500/20">
              <CheckCircle className="h-10 w-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-display font-extrabold text-white">Application Received!</h2>
              <p className="text-sm text-slate-400 leading-relaxed max-w-sm mx-auto">
                Thank you for applying. Your profile has been queued for review by our recruitment managers.
              </p>
            </div>
            <div className="bg-indigo-950/10 border border-indigo-500/10 rounded-2xl p-4 flex items-center justify-center gap-3 text-xs text-indigo-300 max-w-md mx-auto">
              <Cpu className="h-5 w-5 text-indigo-400" />
              <span>Mentneo AI is currently grading matching skills in your resume description.</span>
            </div>
            <div className="pt-4">
              <Link 
                to="/careers"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-6 py-3 rounded-xl font-semibold shadow-md transition-all inline-block"
              >
                Return to Careers
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-fadeIn">
            {/* Job title brief */}
            <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-2xl glass space-y-3">
              <span className="text-xs text-indigo-400 font-bold uppercase tracking-wide">{job.department}</span>
              <h2 className="text-2xl font-display font-extrabold text-white">{job.title}</h2>
              <div className="flex gap-4 text-xs text-slate-400 pt-1">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-slate-500" /> {job.location}</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4 text-slate-500" /> {job.type.replace('_', ' ')}</span>
              </div>
            </div>

            {/* Description details brief */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Job Description Overview</h3>
              <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">{job.description}</p>
            </div>

            {/* Application form */}
            <form onSubmit={handleSubmit} className="p-8 bg-slate-900/30 border border-slate-800 rounded-3xl glass space-y-6">
              <h3 className="font-display font-bold text-lg text-white border-b border-slate-800 pb-2.5">Application Form</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">First Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="John"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Last Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="Doe"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="john.doe@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Phone Number</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="+1-555-0199"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1">
                  Resume Copy-Paste Content
                  <span className="text-[9px] text-indigo-400 lowercase font-medium">(evaluated by AI screener)</span>
                </label>
                <textarea
                  required
                  rows={8}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-700 font-mono"
                  placeholder="Paste your resume description, experience, and core programming skills here..."
                  value={form.resumeText}
                  onChange={(e) => setForm({ ...form, resumeText: e.target.value })}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200 disabled:opacity-50"
              >
                {submitting ? 'Submitting File...' : 'Submit Application'}
                {!submitting && <FileCheck className="h-4 w-4" />}
              </button>
            </form>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950/40 py-8 text-center text-xs text-slate-600 mt-20">
        <p>© 2026 Mentneo Enterprise Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Apply;
