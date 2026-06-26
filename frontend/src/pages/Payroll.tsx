import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  CreditCard, 
  DollarSign, 
  Download, 
  FileText, 
  CheckCircle, 
  TrendingUp, 
  AlertCircle,
  Plus,
  Settings
} from 'lucide-react';

const Payroll: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [payrollHistory, setPayrollHistory] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter / Process states
  const [selectedMonth, setSelectedMonth] = useState('6'); // June
  const [selectedYear, setSelectedYear] = useState('2026');
  const [processing, setProcessing] = useState(false);

  // Structure Modal states
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [salaryStructure, setSalaryStructure] = useState({
    baseSalary: '50000',
    allowances: '{"housing": 500, "travel": 200}',
    deductions: '{"tax": 300, "health": 150}',
    bonuses: '{"performance": 1000}'
  });

  const isHR = ['SUPER_ADMIN', 'CEO', 'HR'].includes(user?.role || '');

  const fetchPayrollData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      if (isHR) {
        const histRes = await fetch('/api/payroll', { headers });
        setPayrollHistory(await histRes.json());

        const empRes = await fetch('/api/employees', { headers });
        const empData = await empRes.json();
        setEmployees(empData.employees || []);
      } else {
        const myRes = await fetch('/api/payroll/my-payslips', { headers });
        setPayrollHistory(await myRes.json());
      }
    } catch (err) {
      console.error('Error fetching payroll data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchPayrollData();
    }
  }, [user]);

  const handleProcessPayroll = async () => {
    setProcessing(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/payroll/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ month: selectedMonth, year: selectedYear })
      });

      if (res.ok) {
        alert('Payroll processed successfully!');
        fetchPayrollData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to process payroll');
      }
    } catch (err) {
      console.error('Error processing payroll:', err);
    } finally {
      setProcessing(false);
    }
  };

  const handleApprovePayroll = async (id: string) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/payroll/${id}/approve`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Payroll approved!');
        fetchPayrollData();
      }
    } catch (err) {
      console.error('Error approving payroll:', err);
    }
  };

  const handleDisbursePayroll = async (id: string) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/payroll/${id}/pay`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Salary disbursed and payslip generated!');
        fetchPayrollData();
      }
    } catch (err) {
      console.error('Error disbursing payroll:', err);
    }
  };

  const handleOpenStructure = async (empId: string) => {
    setSelectedEmployeeId(empId);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/payroll/employees/${empId}/structure`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSalaryStructure({
          baseSalary: data.baseSalary.toString(),
          allowances: JSON.stringify(data.allowances || {}),
          deductions: JSON.stringify(data.deductions || {}),
          bonuses: JSON.stringify(data.bonuses || {})
        });
        setShowStructureModal(true);
      }
    } catch (err) {
      console.error('Error fetching structure:', err);
    }
  };

  const handleSaveStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Validate JSON fields
      let allowancesObj, deductionsObj, bonusesObj;
      try {
        allowancesObj = JSON.parse(salaryStructure.allowances);
        deductionsObj = JSON.parse(salaryStructure.deductions);
        bonusesObj = JSON.parse(salaryStructure.bonuses);
      } catch (jsonErr) {
        alert('Invalid JSON formatting in allowances, deductions, or bonuses.');
        return;
      }

      const token = await getIdToken();
      const res = await fetch(`/api/payroll/employees/${selectedEmployeeId}/structure`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          baseSalary: salaryStructure.baseSalary,
          allowances: allowancesObj,
          deductions: deductionsObj,
          bonuses: bonusesObj
        })
      });

      if (res.ok) {
        alert('Salary structure updated successfully!');
        setShowStructureModal(false);
      } else {
        alert('Failed to update salary structure.');
      }
    } catch (err) {
      console.error('Error saving structure:', err);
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
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight">Payroll & Compensations</h1>
        <p className="text-slate-400 text-sm mt-1">Review compensation registries, payslip distribution schedules, and structures.</p>
      </div>

      {isHR ? (
        <div className="space-y-8">
          {/* Quick Actions Panel */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="font-bold text-white text-base">Monthly Salary Processing</h3>
              <p className="text-xs text-slate-400">Process gross pay, allowances, and taxes dynamically for all active employees.</p>
            </div>
            <div className="flex items-center gap-4">
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="1">January</option>
                <option value="2">February</option>
                <option value="3">March</option>
                <option value="4">April</option>
                <option value="5">May</option>
                <option value="6">June</option>
                <option value="7">July</option>
                <option value="8">August</option>
                <option value="9">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </select>
              <select 
                value={selectedYear} 
                onChange={(e) => setSelectedYear(e.target.value)}
                className="px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="2026">2026</option>
                <option value="2027">2027</option>
              </select>
              <button 
                onClick={handleProcessPayroll}
                disabled={processing}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white px-4 py-2 rounded-xl font-medium shadow-lg hover:shadow-indigo-500/20 transition-all duration-200 text-xs"
              >
                <CreditCard className="h-4 w-4" />
                {processing ? 'Processing...' : 'Run Payroll Engine'}
              </button>
            </div>
          </div>

          {/* Salary Structures & Employee List */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* List of employees */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="font-display font-bold text-lg text-white">Employee salary profiles</h3>
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                {employees.map(emp => (
                  <div key={emp.id} className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 glass flex items-center justify-between hover:border-slate-700 transition-all">
                    <div>
                      <h4 className="font-bold text-xs text-white">{emp.firstName} {emp.lastName}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{emp.designation}</p>
                    </div>
                    <button 
                      onClick={() => handleOpenStructure(emp.id)}
                      className="p-1.5 hover:bg-indigo-600/20 text-indigo-400 rounded-lg border border-indigo-500/10 hover:border-indigo-500/30 transition-all"
                      title="Adjust Salary Structure"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Payroll History Ledger */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display font-bold text-lg text-white">Payroll registry ledger</h3>
              <div className="border border-slate-800 bg-slate-900/20 glass rounded-2xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-950/40 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                      <th className="p-4">Employee</th>
                      <th className="p-4">Period</th>
                      <th className="p-4">Net Salary</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    {payrollHistory.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500">No payroll entries processed yet.</td>
                      </tr>
                    ) : (
                      payrollHistory.map((pr) => (
                        <tr key={pr.id} className="hover:bg-slate-800/20 transition-all">
                          <td className="p-4 font-medium text-white">{pr.employee.firstName} {pr.employee.lastName}</td>
                          <td className="p-4">{pr.month}/{pr.year}</td>
                          <td className="p-4 font-bold text-emerald-400">${pr.netPaid.toLocaleString()}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              pr.status === 'PAID' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : pr.status === 'APPROVED'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-slate-500/10 text-slate-400 border border-slate-700/80'
                            }`}>
                              {pr.status}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2">
                            {pr.status === 'DRAFT' && (
                              <button 
                                onClick={() => handleApprovePayroll(pr.id)}
                                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded font-semibold text-[10px] transition-all"
                              >
                                Approve
                              </button>
                            )}
                            {pr.status === 'APPROVED' && (
                              <button 
                                onClick={() => handleDisbursePayroll(pr.id)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold text-[10px] transition-all"
                              >
                                Disburse Pay
                              </button>
                            )}
                            {pr.status === 'PAID' && pr.payslipUrl && (
                              <a 
                                href={pr.payslipUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-400 rounded font-semibold text-[10px] border border-slate-700 transition-all"
                              >
                                <Download className="h-3 w-3" /> Payslip
                              </a>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Employee View (Payslip download list)
        <div className="space-y-6">
          <h3 className="font-display font-bold text-lg text-white">Your Paid Payslips</h3>
          <div className="border border-slate-800 bg-slate-900/20 glass rounded-2xl overflow-hidden max-w-3xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/40 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="p-4">Billing Period</th>
                  <th className="p-4">Disbursed Salary</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                {payrollHistory.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">No payslips issued yet.</td>
                  </tr>
                ) : (
                  payrollHistory.map((pr) => (
                    <tr key={pr.id} className="hover:bg-slate-800/20 transition-all">
                      <td className="p-4 font-semibold text-white">Month of {pr.month}/{pr.year}</td>
                      <td className="p-4 font-bold text-emerald-400">${pr.netPaid.toLocaleString()}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          DISBURSED
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <a 
                          href={pr.payslipUrl || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg border border-indigo-500/10 transition-all font-medium text-[11px]"
                        >
                          <Download className="h-3.5 w-3.5" /> Download Payslip
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Salary Structure Modal */}
      {showStructureModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white font-bold">Salary Structure Profile</h3>
              <button onClick={() => setShowStructureModal(false)} className="text-slate-400 hover:text-slate-200">
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveStructure} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Base Salary ($)</label>
                <input
                  type="number"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none"
                  value={salaryStructure.baseSalary}
                  onChange={(e) => setSalaryStructure({ ...salaryStructure, baseSalary: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Allowances (JSON)</label>
                <textarea
                  rows={2}
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none font-mono"
                  value={salaryStructure.allowances}
                  onChange={(e) => setSalaryStructure({ ...salaryStructure, allowances: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Deductions (JSON)</label>
                <textarea
                  rows={2}
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none font-mono"
                  value={salaryStructure.deductions}
                  onChange={(e) => setSalaryStructure({ ...salaryStructure, deductions: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Target Bonuses (JSON)</label>
                <textarea
                  rows={2}
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none font-mono"
                  value={salaryStructure.bonuses}
                  onChange={(e) => setSalaryStructure({ ...salaryStructure, bonuses: e.target.value })}
                />
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold transition-all duration-200"
                >
                  Save Salary Structure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payroll;
