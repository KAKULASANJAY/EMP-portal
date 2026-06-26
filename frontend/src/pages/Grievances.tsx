import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldAlert, 
  Plus, 
  Calendar, 
  User, 
  MessageSquare, 
  Lock, 
  Unlock
} from 'lucide-react';

const Grievances: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [grievances, setGrievances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [selectedGrievance, setSelectedGrievance] = useState<any>(null);

  const [submitForm, setSubmitForm] = useState({
    title: '',
    category: 'WORK_ENVIRONMENT',
    description: '',
    isAnonymous: false
  });

  const [resolveForm, setResolveForm] = useState({
    status: 'INVESTIGATING',
    resolutionNotes: '',
    assignedTo: ''
  });

  const isHR = ['SUPER_ADMIN', 'CEO', 'HR'].includes(user?.role || '');

  const fetchGrievances = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };
      const res = await fetch('/api/grievances', { headers });
      setGrievances(await res.json());
    } catch (err) {
      console.error('Error fetching grievances:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchGrievances();
    }
  }, [user]);

  const handleSubmitGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/grievances', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submitForm)
      });

      if (res.ok) {
        alert('Grievance filed successfully! Thank you for speaking up.');
        setShowSubmitModal(false);
        setSubmitForm({ title: '', category: 'WORK_ENVIRONMENT', description: '', isAnonymous: false });
        fetchGrievances();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to submit grievance');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGrievance) return;

    try {
      const token = await getIdToken();
      const res = await fetch(`/api/grievances/${selectedGrievance.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(resolveForm)
      });

      if (res.ok) {
        alert('Grievance log updated successfully!');
        setShowResolveModal(false);
        setResolveForm({ status: 'INVESTIGATING', resolutionNotes: '', assignedTo: '' });
        fetchGrievances();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update grievance');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'INVESTIGATING': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'RESOLVED': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      default: return 'bg-slate-800 text-slate-400 border border-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 glass">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="h-8 w-8 text-rose-400" />
            Compliance & Grievance Portal
          </h1>
          <p className="text-slate-400 text-sm mt-1">A secure, confidential space to raise workplace issues, harassment reports, or operational concerns.</p>
        </div>
        <button
          onClick={() => setShowSubmitModal(true)}
          className="bg-rose-600 hover:bg-rose-500 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg hover:shadow-rose-500/25 transition-all duration-200 flex items-center gap-2 text-sm"
        >
          <Plus className="h-4 w-4" />
          File Grievance
        </button>
      </div>

      {/* Main Grievances Grid */}
      <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-6">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-rose-400" />
            Active Incident Reports
          </h2>
          <span className="text-xs font-semibold px-2.5 py-1 bg-rose-500/10 text-rose-400 rounded-full border border-rose-500/10">
            {grievances.length} total reports
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {grievances.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-500 text-sm">
              No active grievances recorded.
            </div>
          ) : (
            grievances.map((grievance) => (
              <div key={grievance.id} className="p-5 rounded-xl border border-slate-850 bg-slate-950/30 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        grievance.isAnonymous ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'
                      } flex items-center gap-1 w-max`}>
                        {grievance.isAnonymous ? (
                          <>
                            <Lock className="h-3 w-3" /> Anonymous
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3 w-3" /> Standard
                          </>
                        )}
                      </span>
                      <h3 className="text-sm font-bold text-white mt-2">{grievance.title}</h3>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusStyle(grievance.status)}`}>
                      {grievance.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/40 p-3 rounded-lg border border-slate-900">
                    {grievance.description}
                  </p>

                  {/* Incident metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-900/60">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(grievance.createdAt).toLocaleDateString()}
                    </span>
                    <span>Category: {grievance.category}</span>
                    {grievance.employee && (
                      <span className="flex items-center gap-1 text-slate-400">
                        <User className="h-3.5 w-3.5 text-indigo-400" />
                        By: {grievance.employee.firstName} {grievance.employee.lastName}
                      </span>
                    )}
                  </div>

                  {/* Resolution Notes */}
                  {grievance.resolutionNotes && (
                    <div className="p-3 bg-indigo-500/5 rounded-lg border border-indigo-500/10 text-xs space-y-1">
                      <span className="font-bold text-slate-300 block">Resolution notes (Investigator: {grievance.assignedTo || 'Unassigned'}):</span>
                      <p className="text-slate-400 italic">"{grievance.resolutionNotes}"</p>
                    </div>
                  )}
                </div>

                {isHR && grievance.status !== 'RESOLVED' && grievance.status !== 'CLOSED' && (
                  <div className="pt-2 border-t border-slate-900 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedGrievance(grievance);
                        setShowResolveModal(true);
                      }}
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg transition-all"
                    >
                      Process Investigation
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Submit Grievance Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-rose-400" />
              File Incident Report
            </h3>
            <form onSubmit={handleSubmitGrievance} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Issue Category</label>
                <select
                  value={submitForm.category}
                  onChange={(e) => setSubmitForm({ ...submitForm, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="HARASSMENT">Harassment & Bullying</option>
                  <option value="DISCRIMINATION">Discrimination</option>
                  <option value="COMPENSATION">Compensation / Payroll Dispute</option>
                  <option value="WORK_ENVIRONMENT">Workplace Safety & Environment</option>
                  <option value="OTHER">Other Professional Grievance</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Subject / Title</label>
                <input
                  type="text"
                  required
                  value={submitForm.title}
                  onChange={(e) => setSubmitForm({ ...submitForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. Compensation delay dispute"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Detailed Description</label>
                <textarea
                  required
                  value={submitForm.description}
                  onChange={(e) => setSubmitForm({ ...submitForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-28 resize-none"
                  placeholder="Please state dates, details, and context clearly..."
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="anonymous-checkbox"
                  checked={submitForm.isAnonymous}
                  onChange={(e) => setSubmitForm({ ...submitForm, isAnonymous: e.target.checked })}
                  className="h-4 w-4 rounded bg-slate-900 border-slate-800 text-rose-600 focus:ring-rose-500"
                />
                <label htmlFor="anonymous-checkbox" className="text-xs font-medium text-slate-300 select-none cursor-pointer">
                  Submit anonymously (Hides your identity from HR)
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs transition-colors"
                >
                  File Complaint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Grievance Modal */}
      {showResolveModal && selectedGrievance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-rose-400" />
              Update Incident Investigation
            </h3>
            <form onSubmit={handleResolveGrievance} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Investigation Status</label>
                <select
                  value={resolveForm.status}
                  onChange={(e) => setResolveForm({ ...resolveForm, status: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="INVESTIGATING">Under Active Investigation</option>
                  <option value="RESOLVED">Resolved (Case Complete)</option>
                  <option value="CLOSED">Closed (Archived)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Assigned Investigator</label>
                <input
                  type="text"
                  required
                  value={resolveForm.assignedTo}
                  onChange={(e) => setResolveForm({ ...resolveForm, assignedTo: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. HR Director, Legal Officer"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Resolution Notes</label>
                <textarea
                  required
                  value={resolveForm.resolutionNotes}
                  onChange={(e) => setResolveForm({ ...resolveForm, resolutionNotes: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-24 resize-none"
                  placeholder="Outline findings, disciplinary actions, or final verdicts..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResolveModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Grievances;
