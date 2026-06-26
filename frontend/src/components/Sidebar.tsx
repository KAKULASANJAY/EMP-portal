import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FolderGit2, 
  HeartHandshake, 
  Coins, 
  Cpu, 
  LogOut, 
  Sparkles,
  ShieldCheck,
  Target,
  Folder,
  Laptop,
  ShieldAlert,
  UserMinus,
  Mail,
  Receipt
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  // Role permissions checking
  const hasAccess = (allowedRoles: string[]) => {
    return allowedRoles.includes(user.role);
  };

  const navItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'SALES_MANAGER', 'ACCOUNTS_MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/hr',
      label: 'HR & Employees',
      icon: Users,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'TEAM_LEAD']
    },
    {
      to: '/recruitment',
      label: 'Recruitment (ATS)',
      icon: Briefcase,
      roles: ['SUPER_ADMIN', 'CEO', 'HR']
    },
    {
      to: '/crm',
      label: 'CRM & Sales',
      icon: HeartHandshake,
      roles: ['SUPER_ADMIN', 'CEO', 'SALES_MANAGER', 'HR']
    },
    {
      to: '/projects',
      label: 'Projects & Tasks',
      icon: FolderGit2,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'SALES_MANAGER', 'ACCOUNTS_MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/finance',
      label: 'Finance & Accounts',
      icon: Coins,
      roles: ['SUPER_ADMIN', 'CEO', 'ACCOUNTS_MANAGER', 'HR']
    },
    {
      to: '/payroll',
      label: 'Payroll Processing',
      icon: Receipt,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'ACCOUNTS_MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/performance',
      label: 'Performance Reviews',
      icon: Target,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/dms',
      label: 'Document DMS',
      icon: Folder,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'SALES_MANAGER', 'ACCOUNTS_MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/assets',
      label: 'Assets Inventory',
      icon: Laptop,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'ACCOUNTS_MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/grievances',
      label: 'Grievance Compliance',
      icon: ShieldAlert,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/exit',
      label: 'Exit Clearance',
      icon: UserMinus,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'ACCOUNTS_MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/email',
      label: 'Secure Email & Cal',
      icon: Mail,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'SALES_MANAGER', 'ACCOUNTS_MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'INTERN']
    },
    {
      to: '/ai-hub',
      label: 'AI Automation Hub',
      icon: Cpu,
      roles: ['SUPER_ADMIN', 'CEO', 'HR', 'SALES_MANAGER', 'ACCOUNTS_MANAGER']
    }
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/60 backdrop-blur-md flex flex-col h-screen sticky top-0">
      {/* Brand Logo Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <Sparkles className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-white tracking-wide">MENTNEO</h1>
          <p className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">Enterprise OS</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          if (!hasAccess(item.roles)) return null;
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-400 border-l-4 border-indigo-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700/80 text-sm font-semibold text-indigo-300">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold text-slate-200 truncate">{user.name}</h4>
              <div className="flex items-center gap-1 mt-0.5">
                <ShieldCheck className="h-3 w-3 text-indigo-400" />
                <span className="text-[10px] text-slate-400 font-medium uppercase truncate">{user.role}</span>
              </div>
            </div>
          </div>
          <button 
            onClick={logout}
            className="p-1.5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-lg transition-colors duration-200"
            title="Log Out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
