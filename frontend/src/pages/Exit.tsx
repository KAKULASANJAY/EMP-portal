import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, 
  Plus, 
  ShieldCheck, 
  FileCheck,
  CheckSquare,
  Square,
  DollarSign
} from 'lucide-react';

const Exit: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [exits, setExits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Forms / Modals
  const [showResignModal, setShowResignModal] = useState(false);
  const [showClearanceModal, setShowClearanceModal] = useState(false);
  const [selectedExit, setSelectedExit] = useState<any>(null);

  const [resignForm, setResignForm] = useState({
    noticePeriodDays: '30',
    targetExitDate: '',
    reason: ''
  });

  const [clearanceForm, setClearanceForm] = useState({
    itClearance: false,
    financeClearance: false,
    assetsReturned: false,
    keysHandedOver: false,
    exitInterviewNotes: '',
    finalSettlement: '0',
    status: 'PENDING'
  });

  const isHR = ['SUPER_ADMIN', 'CEO', 'HR'].includes(user?.role || '');

  const fetchExitData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };
      const res = await fetch('/api/exit', { headers });
      setExits(await res.json());
    } catch (err) {
      console.error('Error fetching exit data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchExitData();
    }
  }, [user]);

  const handleSubmitResignation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/exit/resign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(resignForm)
      });

      if (res.ok) {
        alert('Resignation filed successfully. Your department head and HR have been notified.');
        setShowResignModal(false);
        setResignForm({ noticePeriodDays: '30', targetExitDate: '', reason: '' });
        fetchExitData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to file resignation');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateClearance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExit) return;

    try {
      const token = await getIdToken();
      const res = await fetch(`/api/exit/${selectedExit.id}/clearance`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          checklist: {
            itClearance: clearanceForm.itClearance,
            financeClearance: clearanceForm.financeClearance,
            assetsReturned: clearanceForm.assetsReturned,
            keysHandedOver: clearanceForm.keysHandedOver
          },
          exitInterviewNotes: clearanceForm.exitInterviewNotes,
          finalSettlement: clearanceForm.finalSettlement,
          status: clearanceForm.status
        })
      });

      if (res.ok) {
        alert('Exit clearance log updated successfully!');
        setShowClearanceModal(false);
        fetchExitData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save clearance changes');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'MANAGER_APPROVED': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'HR_APPROVED': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      case 'CLEARED': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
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
            <LogOut className="h-8 w-8 text-rose-400" />
            Exit & Offboarding Wizard
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage resignation filings, outstanding asset returns, department approvals, and settlements.</p>
        </div>
        {!isHR && exits.length === 0 && (
          <button
            onClick={() => setShowResignModal(true)}
            className="bg-rose-600 hover:bg-rose-500 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg hover:shadow-rose-500/25 transition-all duration-200 flex items-center gap-2 text-sm"
          >
            <Plus className="h-4 w-4" />
            File Resignation
          </button>
        )}
      </div>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left pane: Clearance statuses */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-indigo-400" />
            Clearance Records
          </h2>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {exits.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No offboarding clearances logged.</p>
            ) : (
              exits.map((item) => {
                const checklist = (item.clearanceChecklist as any) || {};
                return (
                  <div key={item.id} className="p-5 rounded-xl border border-slate-850 bg-slate-950/40 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        {item.employee && (
                          <h4 className="text-sm font-bold text-white">{item.employee.firstName} {item.employee.lastName}</h4>
                        )}
                        <p className="text-xs text-slate-500 mt-1">Resigned on: {new Date(item.resignationDate).toLocaleDateString()}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${getStatusBadge(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-900/40 p-3 rounded-lg border border-slate-900">
                      <div className="flex items-center gap-1.5 text-xs">
                        {checklist.itClearance ? <CheckSquare className="h-4 w-4 text-emerald-400" /> : <Square className="h-4 w-4 text-slate-600" />}
                        <span className={checklist.itClearance ? 'text-slate-200' : 'text-slate-500'}>IT Clearance</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        {checklist.financeClearance ? <CheckSquare className="h-4 w-4 text-emerald-400" /> : <Square className="h-4 w-4 text-slate-600" />}
                        <span className={checklist.financeClearance ? 'text-slate-200' : 'text-slate-500'}>Finance Clearance</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        {checklist.assetsReturned ? <CheckSquare className="h-4 w-4 text-emerald-400" /> : <Square className="h-4 w-4 text-slate-600" />}
                        <span className={checklist.assetsReturned ? 'text-slate-200' : 'text-slate-500'}>Assets Returned</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        {checklist.keysHandedOver ? <CheckSquare className="h-4 w-4 text-emerald-400" /> : <Square className="h-4 w-4 text-slate-600" />}
                        <span className={checklist.keysHandedOver ? 'text-slate-200' : 'text-slate-500'}>Keys Returned</span>
                      </div>
                    </div>

                    {item.exitInterviewNotes && (
                      <p className="text-xs text-slate-400 italic">"Reason: {item.exitInterviewNotes}"</p>
                    )}

                    {isHR && item.status !== 'CLEARED' && (
                      <div className="flex justify-end pt-2">
                        <button
                          onClick={() => {
                            setSelectedExit(item);
                            setClearanceForm({
                              itClearance: checklist.itClearance || false,
                              financeClearance: checklist.financeClearance || false,
                              assetsReturned: checklist.assetsReturned || false,
                              keysHandedOver: checklist.keysHandedOver || false,
                              exitInterviewNotes: item.exitInterviewNotes || '',
                              finalSettlement: (item.finalSettlement || 0).toString(),
                              status: item.status
                            });
                            setShowClearanceModal(true);
                          }}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded transition-all"
                        >
                          Perform Audit Review
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right pane: Offboarding checklists */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-400" />
            Security & Policy Guides
          </h2>

          <div className="text-xs text-slate-400 space-y-3.5 leading-relaxed">
            <div className="p-3 bg-indigo-500/5 rounded-lg border border-indigo-500/10">
              <span className="font-bold text-slate-200 block mb-1">1. IP Protection</span>
              Ensure all company code repositories, database access keys, and cloud configurations are revoked.
            </div>
            <div className="p-3 bg-indigo-500/5 rounded-lg border border-indigo-500/10">
              <span className="font-bold text-slate-200 block mb-1">2. Hardware Inventory</span>
              Laptops, chargers, test equipment, keys, and security passes must be checked back in before clearance signoff.
            </div>
            <div className="p-3 bg-indigo-500/5 rounded-lg border border-indigo-500/10">
              <span className="font-bold text-slate-200 block mb-1">3. Final Settlements</span>
              Calculations should account for pro-rata base salary, unused paid leaves, deductions, and bonuses.
            </div>
          </div>
        </div>
      </div>

      {/* Resignation Form Modal */}
      {showResignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <LogOut className="h-5 w-5 text-rose-400" />
              File Resignation Request
            </h3>
            <form onSubmit={handleSubmitResignation} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Notice Period (Days)</label>
                  <input
                    type="number"
                    required
                    value={resignForm.noticePeriodDays}
                    onChange={(e) => setResignForm({ ...resignForm, noticePeriodDays: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Target Exit Date</label>
                  <input
                    type="date"
                    required
                    value={resignForm.targetExitDate}
                    onChange={(e) => setResignForm({ ...resignForm, targetExitDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Reason for Leaving</label>
                <textarea
                  required
                  value={resignForm.reason}
                  onChange={(e) => setResignForm({ ...resignForm, reason: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-24 resize-none"
                  placeholder="Tell us why you are planning to offboard..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResignModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs transition-colors"
                >
                  Submit Filing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clearance Signoff Modal */}
      {showClearanceModal && selectedExit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-400" />
              Checklist Signoff Audit
            </h3>
            <form onSubmit={handleUpdateClearance} className="space-y-4">
              <div className="space-y-2 border-b border-slate-850 pb-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Clearance Checklist:</span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="it-clearance"
                      checked={clearanceForm.itClearance}
                      onChange={(e) => setClearanceForm({ ...clearanceForm, itClearance: e.target.checked })}
                      className="h-4 w-4 rounded bg-slate-900 border-slate-800 text-indigo-600"
                    />
                    <label htmlFor="it-clearance" className="text-xs text-slate-300 cursor-pointer">IT Revocation</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="finance-clearance"
                      checked={clearanceForm.financeClearance}
                      onChange={(e) => setClearanceForm({ ...clearanceForm, financeClearance: e.target.checked })}
                      className="h-4 w-4 rounded bg-slate-900 border-slate-800 text-indigo-600"
                    />
                    <label htmlFor="finance-clearance" className="text-xs text-slate-300 cursor-pointer">Finance Signoff</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="assets-returned"
                      checked={clearanceForm.assetsReturned}
                      onChange={(e) => setClearanceForm({ ...clearanceForm, assetsReturned: e.target.checked })}
                      className="h-4 w-4 rounded bg-slate-900 border-slate-800 text-indigo-600"
                    />
                    <label htmlFor="assets-returned" className="text-xs text-slate-300 cursor-pointer">Assets Returned</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="keys-returned"
                      checked={clearanceForm.keysHandedOver}
                      onChange={(e) => setClearanceForm({ ...clearanceForm, keysHandedOver: e.target.checked })}
                      className="h-4 w-4 rounded bg-slate-900 border-slate-800 text-indigo-600"
                    />
                    <label htmlFor="keys-returned" className="text-xs text-slate-300 cursor-pointer">Keys Handed Over</label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Final Settlement (USD)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="number"
                    required
                    value={clearanceForm.finalSettlement}
                    onChange={(e) => setClearanceForm({ ...clearanceForm, finalSettlement: e.target.value })}
                    className="w-full pl-8 pr-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Offboarding status</label>
                <select
                  value={clearanceForm.status}
                  onChange={(e) => setClearanceForm({ ...clearanceForm, status: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="PENDING">Pending Checklists</option>
                  <option value="MANAGER_APPROVED">Dept Approved</option>
                  <option value="HR_APPROVED">HR Approved</option>
                  <option value="CLEARED">Cleared (Terminate Employee Status)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Interview / Resignation Notes</label>
                <textarea
                  value={clearanceForm.exitInterviewNotes}
                  onChange={(e) => setClearanceForm({ ...clearanceForm, exitInterviewNotes: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-20 resize-none"
                  placeholder="Record summary details..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClearanceModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Save Clearance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Exit;
