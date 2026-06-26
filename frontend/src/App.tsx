import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';

// Pages
import Dashboard from './pages/Dashboard';
import HR from './pages/HR';
import Recruitment from './pages/Recruitment';
import CRM from './pages/CRM';
import Projects from './pages/Projects';
import Finance from './pages/Finance';
import AIHub from './pages/AIHub';
import Careers from './pages/Careers';
import Apply from './pages/Apply';
import Payroll from './pages/Payroll';
import Performance from './pages/Performance';
import Documents from './pages/Documents';
import Assets from './pages/Assets';
import Grievances from './pages/Grievances';
import Exit from './pages/Exit';
import EmailClient from './pages/EmailClient';
import Login from './pages/Login';

// Route protection component
const ProtectedRoute: React.FC<{ children: React.ReactNode, roles?: string[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  const { user } = useAuth();

  return (
    <Router>
      <div className="flex bg-slate-950 min-h-screen">
        {user && <Sidebar />}
        <main className="flex-1 overflow-x-hidden">
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />

            <Route path="/hr" element={
              <ProtectedRoute roles={['SUPER_ADMIN', 'CEO', 'HR', 'TEAM_LEAD']}>
                <HR />
              </ProtectedRoute>
            } />

            <Route path="/recruitment" element={
              <ProtectedRoute roles={['SUPER_ADMIN', 'CEO', 'HR']}>
                <Recruitment />
              </ProtectedRoute>
            } />

            <Route path="/crm" element={
              <ProtectedRoute roles={['SUPER_ADMIN', 'CEO', 'SALES_MANAGER', 'HR']}>
                <CRM />
              </ProtectedRoute>
            } />

            <Route path="/projects" element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            } />

            <Route path="/finance" element={
              <ProtectedRoute roles={['SUPER_ADMIN', 'CEO', 'ACCOUNTS_MANAGER', 'HR']}>
                <Finance />
              </ProtectedRoute>
            } />

            <Route path="/ai-hub" element={
              <ProtectedRoute roles={['SUPER_ADMIN', 'CEO', 'HR', 'SALES_MANAGER', 'ACCOUNTS_MANAGER']}>
                <AIHub />
              </ProtectedRoute>
            } />

            <Route path="/payroll" element={
              <ProtectedRoute>
                <Payroll />
              </ProtectedRoute>
            } />

            <Route path="/performance" element={
              <ProtectedRoute>
                <Performance />
              </ProtectedRoute>
            } />

            <Route path="/dms" element={
              <ProtectedRoute>
                <Documents />
              </ProtectedRoute>
            } />

            <Route path="/assets" element={
              <ProtectedRoute>
                <Assets />
              </ProtectedRoute>
            } />

            <Route path="/grievances" element={
              <ProtectedRoute>
                <Grievances />
              </ProtectedRoute>
            } />

            <Route path="/exit" element={
              <ProtectedRoute>
                <Exit />
              </ProtectedRoute>
            } />

            <Route path="/email" element={
              <ProtectedRoute>
                <EmailClient />
              </ProtectedRoute>
            } />

            {/* Public Candidates Careers Routes */}
            <Route path="/careers" element={<Careers />} />
            <Route path="/apply/:jobId" element={<Apply />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
