import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  Briefcase, 
  FolderGit2, 
  HeartHandshake, 
  Coins, 
  Bell,
  Sparkles,
  TrendingUp,
  ArrowUpRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar 
} from 'recharts';

const Dashboard: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [stats, setStats] = useState({
    employeesCount: 0,
    internsCount: 0,
    leadsValue: 0,
    projectsCount: 0,
    tasksCount: 0,
    monthlyBilling: 0,
  });
  const [notifications, setNotifications] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;
      
      try {
        const token = await getIdToken();
        const headers = { 'Authorization': `Bearer ${token}` };

        // Fetch employees
        const empRes = await fetch('/api/employees', { headers });
        const empData = await empRes.json();
        
        // Fetch CRM leads
        const crmRes = await fetch('/api/crm/leads', { headers });
        const crmData = await crmRes.json();

        // Fetch Projects
        const projRes = await fetch('/api/projects', { headers });
        const projData = await projRes.json();

        // Fetch Invoices
        const finRes = await fetch('/api/finance/invoices', { headers });
        const finData = await finRes.json();

        const activeEmployees = empData.employees?.length || 0;
        const activeInterns = empData.interns?.length || 0;
        const totalLeadsValue = crmData?.reduce((acc: number, lead: any) => acc + (lead.status !== 'CLOSED_LOST' ? lead.value : 0), 0) || 0;
        const projectsCount = projData.projects?.length || 0;
        const tasksCount = projData.tasks?.length || 0;
        const totalInvoiced = finData?.reduce((acc: number, inv: any) => acc + (inv.status === 'PAID' ? inv.amount : 0), 0) || 0;

        setStats({
          employeesCount: activeEmployees,
          internsCount: activeInterns,
          leadsValue: totalLeadsValue,
          projectsCount,
          tasksCount,
          monthlyBilling: totalInvoiced,
        });

        // Set up mock notifications (could be fetched)
        setNotifications([
          { id: 1, title: 'Intern Review Needed', message: 'David Miller has pending tasks in peer review.', time: '10 mins ago', type: 'alert' },
          { id: 2, title: 'Lead Updated', message: 'Stark Industries Cloud Migration contract moved to Negotiation.', time: '2 hours ago', type: 'info' },
          { id: 3, title: 'Invoice Paid', message: 'Wayne Enterprises paid Invoice No. INV-2026-001.', time: '4 hours ago', type: 'success' },
        ]);

        // Setup chart data
        setChartData([
          { month: 'Jan', Revenue: 45000, Expenses: 32000 },
          { month: 'Feb', Revenue: 52000, Expenses: 35000 },
          { month: 'Mar', Revenue: 49000, Expenses: 34000 },
          { month: 'Apr', Revenue: 68000, Expenses: 41000 },
          { month: 'May', Revenue: 75000, Expenses: 45000 },
          { month: 'Jun', Revenue: totalInvoiced || 85000, Expenses: 48000 },
        ]);

      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  const isExecutive = ['SUPER_ADMIN', 'CEO', 'HR', 'ACCOUNTS_MANAGER'].includes(user?.role || '');

  return (
    <div className="p-8 space-y-8 fade-in">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 glass">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-display font-bold text-white tracking-tight">Welcome back, {user?.name}</h1>
            <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse" />
          </div>
          <p className="text-slate-400 text-sm mt-1">Here is a quick summary of what is happening across your enterprise today.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-2">
          <Bell className="h-4 w-4 text-indigo-400" />
          <span className="text-xs text-slate-300 font-medium">Status: Operations Running Smoothly</span>
        </div>
      </div>

      {/* Grid Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stat 1 */}
        {isExecutive ? (
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass hover:border-slate-700/80 transition-all group">
            <div className="flex justify-between items-start">
              <div className="bg-indigo-600/10 text-indigo-400 p-3 rounded-xl">
                <Users className="h-6 w-6" />
              </div>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" />
                100% active
              </span>
            </div>
            <h3 className="text-3xl font-display font-bold text-white mt-4">{stats.employeesCount + stats.internsCount}</h3>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">Total Headcount</p>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>{stats.employeesCount} Staff</span>
              <span>•</span>
              <span>{stats.internsCount} Interns</span>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass hover:border-slate-700/80 transition-all">
            <div className="bg-indigo-600/10 text-indigo-400 p-3 rounded-xl inline-block">
              <FolderGit2 className="h-6 w-6" />
            </div>
            <h3 className="text-3xl font-display font-bold text-white mt-4">{stats.projectsCount}</h3>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">Active Projects</p>
            <p className="text-[11px] text-slate-500 mt-4">Assigned to your department</p>
          </div>
        )}

        {/* Stat 2 */}
        {isExecutive ? (
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass hover:border-slate-700/80 transition-all group">
            <div className="flex justify-between items-start">
              <div className="bg-purple-600/10 text-purple-400 p-3 rounded-xl">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <span className="text-indigo-400 hover:text-indigo-300 transition-colors">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </div>
            <h3 className="text-3xl font-display font-bold text-white mt-4">
              ${stats.leadsValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">CRM Deal Pipeline</p>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>Active Leads</span>
              <span>Weighted forecast</span>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass hover:border-slate-700/80 transition-all">
            <div className="bg-purple-600/10 text-purple-400 p-3 rounded-xl inline-block">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-3xl font-display font-bold text-white mt-4">{stats.tasksCount}</h3>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">Sprint Tasks Assigned</p>
            <p className="text-[11px] text-slate-500 mt-4">Pending progress updates</p>
          </div>
        )}

        {/* Stat 3 */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass hover:border-slate-700/80 transition-all">
          <div className="bg-emerald-600/10 text-emerald-400 p-3 rounded-xl inline-block">
            <FolderGit2 className="h-6 w-6" />
          </div>
          <h3 className="text-3xl font-display font-bold text-white mt-4">{stats.projectsCount}</h3>
          <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">Running Initiatives</p>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Sprint Board Active</span>
          </div>
        </div>

        {/* Stat 4 */}
        {isExecutive ? (
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass hover:border-slate-700/80 transition-all">
            <div className="bg-amber-600/10 text-amber-400 p-3 rounded-xl inline-block">
              <Coins className="h-6 w-6" />
            </div>
            <h3 className="text-3xl font-display font-bold text-white mt-4">
              ${stats.monthlyBilling.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">Collected Revenue (June)</p>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>Paid Invoices Only</span>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass hover:border-slate-700/80 transition-all">
            <div className="bg-amber-600/10 text-amber-400 p-3 rounded-xl inline-block">
              <Coins className="h-6 w-6" />
            </div>
            <h3 className="text-3xl font-display font-bold text-white mt-4">ACTIVE</h3>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">Contract Status</p>
            <p className="text-[11px] text-slate-500 mt-4">Next review: Dec 2026</p>
          </div>
        )}
      </div>

      {/* Main Section: Chart & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Chart */}
        {isExecutive ? (
          <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col gap-4">
            <div>
              <h3 className="font-display font-bold text-lg text-white">Cashflow Overview</h3>
              <p className="text-xs text-slate-400">Comparing total client billing against operational expenses</p>
            </div>
            <div className="h-80 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d946ef" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#d946ef" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                  <Area type="monotone" dataKey="Revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                  <Area type="monotone" dataKey="Expenses" stroke="#d946ef" strokeWidth={2} fillOpacity={1} fill="url(#colorExp)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col gap-4">
            <div>
              <h3 className="font-display font-bold text-lg text-white">Task Priority Distribution</h3>
              <p className="text-xs text-slate-400">Active tasks grouped by complexity level</p>
            </div>
            <div className="h-80 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'Low', count: 3, fill: '#38bdf8' },
                  { name: 'Medium', count: 5, fill: '#fbbf24' },
                  { name: 'High', count: 2, fill: '#ef4444' },
                ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Right Side: Alerts / Notifications */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-white">System Feed</h3>
            <p className="text-xs text-slate-400">Real-time alerts and activity history</p>
          </div>
          <div className="flex-1 flex flex-col gap-3.5 mt-2">
            {notifications.map((item) => (
              <div 
                key={item.id} 
                className="p-4 rounded-xl border border-slate-800/60 bg-slate-950/40 hover:border-slate-700/60 transition-colors flex items-start gap-3"
              >
                <div className={`p-1.5 rounded-lg text-white mt-0.5 ${
                  item.type === 'alert' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                  item.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                  'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                }`}>
                  <Bell className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-slate-200">{item.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1">{item.message}</p>
                  <span className="text-[10px] text-slate-500 mt-2 block">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
