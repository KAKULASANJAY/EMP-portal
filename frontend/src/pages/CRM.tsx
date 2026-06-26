import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Building2, 
  Mail, 
  Phone, 
  DollarSign, 
  User, 
  FileText, 
  TrendingUp,
  XCircle,
  FolderPlus
} from 'lucide-react';

const CRM: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'pipeline' | 'clients'>('pipeline');
  const [clients, setClients] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form modals
  const [showClientModal, setShowClientModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

  // Form states
  const [clientForm, setClientForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: ''
  });

  const [leadForm, setLeadForm] = useState({
    title: '',
    value: '',
    customerId: '',
    assignedTo: '',
    notes: ''
  });

  const fetchCRMData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      const clientRes = await fetch('/api/crm/customers', { headers });
      setClients(await clientRes.json());

      const leadRes = await fetch('/api/crm/leads', { headers });
      setLeads(await leadRes.json());
    } catch (err) {
      console.error('Error fetching CRM data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCRMData();
    }
  }, [user]);

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/crm/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(clientForm)
      });
      if (res.ok) {
        setShowClientModal(false);
        setClientForm({ name: '', company: '', email: '', phone: '' });
        fetchCRMData();
      }
    } catch (err) {
      console.error('Error creating client:', err);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/crm/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(leadForm)
      });
      if (res.ok) {
        setShowLeadModal(false);
        setLeadForm({ title: '', value: '', customerId: '', assignedTo: '', notes: '' });
        fetchCRMData();
      }
    } catch (err) {
      console.error('Error creating lead:', err);
    }
  };

  const handleMoveLead = async (leadId: string, nextStatus: string) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/crm/leads/${leadId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchCRMData();
      }
    } catch (err) {
      console.error('Error moving lead:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  const pipelineColumns = [
    { key: 'LEAD', label: 'Lead' },
    { key: 'QUALIFIED', label: 'Qualified' },
    { key: 'PROPOSAL', label: 'Proposal' },
    { key: 'NEGOTIATION', label: 'Negotiation' },
    { key: 'CLOSED_WON', label: 'Closed Won' }
  ];

  return (
    <div className="p-8 space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Customer Relationship Management</h1>
          <p className="text-slate-400 text-sm mt-1">Acquire and retain accounts. Monitor opportunities through the sales pipeline.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowClientModal(true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-xl font-medium transition-all duration-200"
          >
            <Building2 className="h-5 w-5" />
            New Client Account
          </button>
          <button 
            onClick={() => setShowLeadModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-medium shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
          >
            <Plus className="h-5 w-5" />
            Add Lead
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
          Sales Pipeline Board
        </button>
        <button 
          onClick={() => setActiveTab('clients')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'clients' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Client Directory ({clients.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div>
        {/* Tab 1: Sales Board */}
        {activeTab === 'pipeline' && (
          <div className="flex gap-4 overflow-x-auto pb-6 -mx-8 px-8 max-w-full">
            {pipelineColumns.map((col) => {
              const colLeads = leads.filter(l => l.status === col.key);
              const totalVal = colLeads.reduce((sum, l) => sum + l.value, 0);
              return (
                <div key={col.key} className="w-80 flex-shrink-0 flex flex-col gap-4">
                  <div className="flex justify-between items-center bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                    <div>
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">{col.label}</span>
                      <span className="text-[10px] text-slate-500 mt-0.5 block">Val: ${totalVal.toLocaleString()}</span>
                    </div>
                    <span className="bg-slate-800 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded-full">{colLeads.length}</span>
                  </div>

                  <div className="kanban-column flex-1">
                    {colLeads.map((lead) => {
                      const client = clients.find(c => c.id === lead.customerId);
                      return (
                        <div 
                          key={lead.id} 
                          className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm font-bold text-slate-100">{lead.title}</h4>
                            <span className="text-xs font-bold text-emerald-400 flex items-center">
                              <DollarSign className="h-3 w-3" />
                              {lead.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-400 truncate">
                            Client: {client ? client.company : 'N/A'}
                          </p>

                          {lead.notes && (
                            <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed bg-slate-900/40 p-2 rounded">
                              {lead.notes}
                            </p>
                          )}

                          <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-900 pt-2.5">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3 text-slate-600" />
                              {lead.assignedTo || 'Unassigned'}
                            </span>
                            
                            {/* Navigation */}
                            <div className="flex gap-1.5">
                              {col.key !== 'LEAD' && (
                                <button 
                                  onClick={() => {
                                    const idx = pipelineColumns.findIndex(c => c.key === col.key);
                                    handleMoveLead(lead.id, pipelineColumns[idx - 1].key);
                                  }}
                                  className="px-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded text-[9px]"
                                >
                                  ◀
                                </button>
                              )}
                              {col.key !== 'CLOSED_WON' && (
                                <button 
                                  onClick={() => {
                                    const idx = pipelineColumns.findIndex(c => c.key === col.key);
                                    handleMoveLead(lead.id, pipelineColumns[idx + 1].key);
                                  }}
                                  className="px-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded text-[9px]"
                                >
                                  ▶
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Client Directory */}
        {activeTab === 'clients' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clients.map((client) => (
              <div key={client.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col justify-between hover:border-slate-700/80 transition-all">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">{client.company}</h3>
                      <span className="text-xs text-indigo-400 font-semibold">POC: {client.name}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-500" />
                      <span>{client.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-500" />
                      <span>{client.phone || 'N/A'}</span>
                    </div>
                  </div>
                </div>
                <div className="border-t border-slate-800/80 pt-4 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  <span>Registered: {new Date(client.createdAt || Date.now()).toLocaleDateString()}</span>
                  <span>Active Deals: {leads.filter(l => l.customerId === client.id).length}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Client Modal */}
      {showClientModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Create Client Profile</h3>
              <button onClick={() => setShowClientModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <form onSubmit={handleClientSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Company Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Stark Industries"
                  value={clientForm.company}
                  onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Primary Contact Person</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Pepper Potts"
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="billing@stark.com"
                    value={clientForm.email}
                    onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Phone</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="+1-800-555-9999"
                    value={clientForm.phone}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <Building2 className="h-5 w-5" />
                  Save Company
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showLeadModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Log Opportunity Lead</h3>
              <button onClick={() => setShowLeadModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Lead Interest Title</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. SaaS License expansion"
                  value={leadForm.title}
                  onChange={(e) => setLeadForm({ ...leadForm, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Deal Value ($)</label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="25000"
                    value={leadForm.value}
                    onChange={(e) => setLeadForm({ ...leadForm, value: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Account Owner</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. Emily Davis"
                    value={leadForm.assignedTo}
                    onChange={(e) => setLeadForm({ ...leadForm, assignedTo: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Link Customer Profile</label>
                <select
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  value={leadForm.customerId}
                  onChange={(e) => setLeadForm({ ...leadForm, customerId: e.target.value })}
                >
                  <option value="">Select Account...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.company} (POC: {c.name})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Pipeline Notes</label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                  placeholder="Record customer constraints, follow-up timelines..."
                  value={leadForm.notes}
                  onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
                />
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <FolderPlus className="h-5 w-5" />
                  Save Lead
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

export default CRM;
