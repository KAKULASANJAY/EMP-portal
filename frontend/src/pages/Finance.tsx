import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Coins, 
  FileText, 
  TrendingUp, 
  Calendar, 
  CheckCircle,
  XCircle,
  FileCheck,
  CreditCard,
  PlusCircle,
  Trash2
} from 'lucide-react';

const Finance: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'invoices' | 'expenses'>('invoices');
  const [invoices, setInvoices] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form modals
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);

  // Expense form states
  const [expForm, setExpForm] = useState({
    title: '',
    amount: '',
    category: 'OFFICE',
    date: '',
    submittedBy: user?.name || 'Robert Johnson'
  });

  // Invoice form states (with dynamic items array!)
  const [invoiceForm, setInvoiceForm] = useState({
    clientName: '',
    clientEmail: '',
    issueDate: '',
    dueDate: ''
  });
  const [invoiceItems, setInvoiceItems] = useState<any[]>([
    { description: '', quantity: 1, rate: '' }
  ]);

  const fetchFinanceData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      const invRes = await fetch('/api/finance/invoices', { headers });
      setInvoices(await invRes.json());

      const expRes = await fetch('/api/finance/expenses', { headers });
      setExpenses(await expRes.json());
    } catch (err) {
      console.error('Error fetching finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchFinanceData();
    }
  }, [user]);

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/finance/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(expForm)
      });
      if (res.ok) {
        setShowExpenseModal(false);
        setExpForm({ title: '', amount: '', category: 'OFFICE', date: '', submittedBy: user?.name || '' });
        fetchFinanceData();
      }
    } catch (err) {
      console.error('Error recording expense:', err);
    }
  };

  const handleInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/finance/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...invoiceForm,
          items: invoiceItems
        })
      });
      if (res.ok) {
        setShowInvoiceModal(false);
        setInvoiceForm({ clientName: '', clientEmail: '', issueDate: '', dueDate: '' });
        setInvoiceItems([{ description: '', quantity: 1, rate: '' }]);
        fetchFinanceData();
      }
    } catch (err) {
      console.error('Error generating invoice:', err);
    }
  };

  const handleReviewExpense = async (expenseId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/finance/expenses/${expenseId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchFinanceData();
      }
    } catch (err) {
      console.error('Error reviewing expense:', err);
    }
  };

  const handleUpdateInvoiceStatus = async (invoiceId: string, status: string) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/finance/invoices/${invoiceId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchFinanceData();
      }
    } catch (err) {
      console.error('Error updating invoice status:', err);
    }
  };

  // Dynamic invoice items helpers
  const handleAddItem = () => {
    setInvoiceItems([...invoiceItems, { description: '', quantity: 1, rate: '' }]);
  };

  const handleRemoveItem = (index: number) => {
    if (invoiceItems.length === 1) return;
    setInvoiceItems(invoiceItems.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const updated = invoiceItems.map((item, idx) => {
      if (idx === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setInvoiceItems(updated);
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  const isFinanceManager = ['SUPER_ADMIN', 'CEO', 'ACCOUNTS_MANAGER', 'HR'].includes(user?.role || '');

  return (
    <div className="p-8 space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Finance & Billing</h1>
          <p className="text-slate-400 text-sm mt-1">Manage receivables, client invoicing, operating expenditures, and employee expense reports.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowExpenseModal(true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-xl font-medium transition-all duration-200"
          >
            <CreditCard className="h-5 w-5" />
            File Expense Claim
          </button>
          {isFinanceManager && (
            <button 
              onClick={() => setShowInvoiceModal(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-medium shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
            >
              <Plus className="h-5 w-5" />
              Generate Invoice
            </button>
          )}
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-800 flex gap-6">
        <button 
          onClick={() => setActiveTab('invoices')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'invoices' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Invoice Registry ({invoices.length})
        </button>
        <button 
          onClick={() => setActiveTab('expenses')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'expenses' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Expense Claims ({expenses.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div>
        {/* Tab 1: Invoices */}
        {activeTab === 'invoices' && (
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col gap-4">
            <h3 className="font-display font-bold text-lg text-white">Invoice Registry</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4">Invoice No</th>
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4">Issue Date</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Total Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-800/30 text-slate-300">
                      <td className="py-3 px-4 font-mono font-bold text-white">{inv.invoiceNo}</td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-white block">{inv.clientName}</span>
                        <span className="text-[10px] text-slate-500">{inv.clientEmail}</span>
                      </td>
                      <td className="py-3 px-4">{new Date(inv.issueDate).toLocaleDateString()}</td>
                      <td className="py-3 px-4">{new Date(inv.dueDate).toLocaleDateString()}</td>
                      <td className="py-3 px-4 font-bold text-slate-200">${inv.amount.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          inv.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          inv.status === 'SENT' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex gap-2 justify-end">
                          {inv.status === 'DRAFT' && (
                            <button 
                              onClick={() => handleUpdateInvoiceStatus(inv.id, 'SENT')}
                              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                            >
                              Send Invoice
                            </button>
                          )}
                          {inv.status === 'SENT' && (
                            <button 
                              onClick={() => handleUpdateInvoiceStatus(inv.id, 'PAID')}
                              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Expenses */}
        {activeTab === 'expenses' && (
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col gap-4">
            <h3 className="font-display font-bold text-lg text-white">Expense Claims Directory</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4">Expense Title</th>
                    <th className="py-3 px-4">Submitted By</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    {isFinanceManager && <th className="py-3 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {expenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-800/30 text-slate-300">
                      <td className="py-3 px-4 font-medium text-white">{exp.title}</td>
                      <td className="py-3 px-4">{exp.submittedBy}</td>
                      <td className="py-3 px-4 font-semibold text-slate-400">{exp.category}</td>
                      <td className="py-3 px-4">{new Date(exp.date).toLocaleDateString()}</td>
                      <td className="py-3 px-4 font-bold text-slate-200">${exp.amount.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          exp.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          exp.status === 'REJECTED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {exp.status}
                        </span>
                      </td>
                      {isFinanceManager && (
                        <td className="py-3 px-4 text-right">
                          {exp.status === 'PENDING' && (
                            <div className="flex gap-2 justify-end">
                              <button 
                                onClick={() => handleReviewExpense(exp.id, 'APPROVED')}
                                className="p-1 text-emerald-400 hover:bg-emerald-500/15 rounded transition-colors"
                                title="Approve Claim"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleReviewExpense(exp.id, 'REJECTED')}
                                className="p-1 text-red-400 hover:bg-red-500/15 rounded transition-colors"
                                title="Reject Claim"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Record Operating Expense</h3>
              <button onClick={() => setShowExpenseModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <form onSubmit={handleExpenseSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Claim Description</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Neon Database Server tier"
                  value={expForm.title}
                  onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Claim Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="89.00"
                    value={expForm.amount}
                    onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Date Purchased</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={expForm.date}
                    onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Expense Category</label>
                <select
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
                  value={expForm.category}
                  onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
                >
                  <option value="OFFICE">Office Hardware & Supplies</option>
                  <option value="EQUIPMENT">Software Licenses & DBs</option>
                  <option value="TRAVEL">Travel & Representation</option>
                  <option value="MARKETING">Advertising & Marketing</option>
                  <option value="OTHER">Other Operating Expenses</option>
                </select>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <FileCheck className="h-5 w-5" />
                  File Reimbursement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {showInvoiceModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Generate Client Invoice</h3>
              <button onClick={() => setShowInvoiceModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <form onSubmit={handleInvoiceSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Client Company Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. Stark Industries"
                    value={invoiceForm.clientName}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, clientName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Client Contact Email</label>
                  <input
                    type="email"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="finance@stark.com"
                    value={invoiceForm.clientEmail}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, clientEmail: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Date of Issue</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={invoiceForm.issueDate}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, issueDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Payment Deadline</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={invoiceForm.dueDate}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
                  />
                </div>
              </div>

              {/* Dynamic Items List */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Invoice Line Items</span>
                  <button 
                    type="button" 
                    onClick={handleAddItem}
                    className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    Add Row
                  </button>
                </div>

                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {invoiceItems.map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-end">
                      <div className="flex-1">
                        {idx === 0 && <label className="block text-[9px] font-semibold text-slate-500 uppercase mb-1">Item Description</label>}
                        <input
                          type="text"
                          required
                          className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                          placeholder="Line item description..."
                          value={item.description}
                          onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                        />
                      </div>
                      <div className="w-20">
                        {idx === 0 && <label className="block text-[9px] font-semibold text-slate-500 uppercase mb-1">Qty</label>}
                        <input
                          type="number"
                          required
                          min="1"
                          className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                        />
                      </div>
                      <div className="w-28">
                        {idx === 0 && <label className="block text-[9px] font-semibold text-slate-500 uppercase mb-1">Rate ($)</label>}
                        <input
                          type="number"
                          required
                          className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                          placeholder="250.00"
                          value={item.rate}
                          onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                        />
                      </div>
                      {invoiceItems.length > 1 && (
                        <button 
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <FileText className="h-5 w-5" />
                  Save as Draft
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

export default Finance;
