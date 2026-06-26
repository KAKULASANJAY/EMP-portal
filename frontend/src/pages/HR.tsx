import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  UserPlus, 
  Clock, 
  Calendar, 
  MapPin, 
  Phone, 
  Mail, 
  CheckCircle, 
  XCircle,
  FileCheck,
  UserCheck,
  Copy
} from 'lucide-react';

const HR: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'staff' | 'interns' | 'attendance' | 'leaves'>('staff');
  const [employees, setEmployees] = useState<any[]>([]);
  const [interns, setInterns] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  
  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [formType, setFormType] = useState<'EMPLOYEE' | 'INTERN'>('EMPLOYEE');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    departmentId: '',
    designation: '',
    salary: '',
    mentorId: '',
    joiningDate: ''
  });

  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'CASUAL',
    startDate: '',
    endDate: '',
    reason: ''
  });

  // Invitation links
  const [generatedLink, setGeneratedLink] = useState('');
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(true);

  const fetchHRData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      const empRes = await fetch('/api/employees', { headers });
      const empData = await empRes.json();
      setEmployees(empData.employees || []);
      setInterns(empData.interns || []);
      setDepartments(empData.departments || []);

      const attRes = await fetch('/api/employees/attendance', { headers });
      const attData = await attRes.json();
      setAttendance(attData || []);

      const leaveRes = await fetch('/api/employees/leaves', { headers });
      const leaveData = await leaveRes.json();
      setLeaves(leaveData || []);
    } catch (err) {
      console.error('Error fetching HR data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHRData();
    }
  }, [user]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type: formType,
          ...formData
        })
      });

      if (res.ok) {
        const data = await res.json();
        setShowAddModal(false);
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          departmentId: '',
          designation: '',
          salary: '',
          mentorId: '',
          joiningDate: ''
        });
        fetchHRData();

        if (data.invitationLink) {
          setGeneratedLink(data.invitationLink);
          setShowLinkModal(true);
          setCopied(false);
        }
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to add staff');
      }
    } catch (err) {
      console.error('Error adding staff:', err);
      alert('An unexpected error occurred while adding staff.');
    }
  };

  const handleLogAttendance = async (type: 'CHECK_IN' | 'CHECK_OUT') => {
    // Find active employee ID linked to this user (we map mock-ceo, mock-hr, etc. to Jane/John etc.)
    let employeeId = 'emp-3'; // Default Robert
    if (user?.role === 'HR') employeeId = 'emp-2'; // Jane
    else if (user?.role === 'CEO') employeeId = 'emp-1'; // John
    else if (user?.role === 'SALES_MANAGER') employeeId = 'emp-4'; // Emily
    else if (user?.role === 'ACCOUNTS_MANAGER') employeeId = 'emp-5'; // Michael

    try {
      const token = await getIdToken();
      const res = await fetch('/api/employees/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ employeeId, type })
      });

      if (res.ok) {
        alert(`${type === 'CHECK_IN' ? 'Check-in' : 'Check-out'} logged successfully!`);
        fetchHRData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to log attendance');
      }
    } catch (err) {
      console.error('Error logging attendance:', err);
    }
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let employeeId = 'emp-3'; // Default Robert
    if (user?.role === 'HR') employeeId = 'emp-2';
    else if (user?.role === 'CEO') employeeId = 'emp-1';

    try {
      const token = await getIdToken();
      const res = await fetch('/api/employees/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ employeeId, ...leaveForm })
      });

      if (res.ok) {
        setLeaveForm({ leaveType: 'CASUAL', startDate: '', endDate: '', reason: '' });
        alert('Leave request submitted!');
        fetchHRData();
      }
    } catch (err) {
      console.error('Error submitting leave:', err);
    }
  };

  const handleReviewLeave = async (leaveId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/employees/leaves/${leaveId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, approvedBy: user?.name })
      });

      if (res.ok) {
        fetchHRData();
      }
    } catch (err) {
      console.error('Error reviewing leave:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  const isHRManager = ['SUPER_ADMIN', 'CEO', 'HR'].includes(user?.role || '');

  return (
    <div className="p-8 space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Human Resource Management</h1>
          <p className="text-slate-400 text-sm mt-1">Manage employee files, intern mentoring, leaves, and daily clock-ins.</p>
        </div>
        {isHRManager && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-medium shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
          >
            <UserPlus className="h-5 w-5" />
            Add Staff
          </button>
        )}
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-800 flex gap-6">
        <button 
          onClick={() => setActiveTab('staff')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'staff' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Staff Directory ({employees.length})
        </button>
        <button 
          onClick={() => setActiveTab('interns')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'interns' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Internship Department ({interns.length})
        </button>
        <button 
          onClick={() => setActiveTab('attendance')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'attendance' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Attendance Tracker
        </button>
        <button 
          onClick={() => setActiveTab('leaves')}
          className={`pb-4 text-sm font-semibold transition-all relative ${
            activeTab === 'leaves' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Leave Requests ({leaves.filter(l => l.status === 'PENDING').length} Pending)
        </button>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* Tab 1: Staff Directory */}
        {activeTab === 'staff' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {employees.map((emp) => (
              <div key={emp.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col justify-between hover:border-slate-700/80 transition-all">
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">{emp.firstName} {emp.lastName}</h3>
                      <span className="text-xs text-indigo-400 font-medium">{emp.designation}</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      emp.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400'
                    }`}>
                      {emp.status}
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-500" />
                      <span>{emp.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-500" />
                      <span>{emp.phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      <span>{departments.find(d => d.id === emp.departmentId)?.name || 'Engineering'}</span>
                    </div>
                  </div>
                </div>
                <div className="border-t border-slate-800/80 pt-4 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  <span>Joined: {new Date(emp.joiningDate).toLocaleDateString()}</span>
                  {emp.salary && <span>Salary: ${emp.salary.toLocaleString()}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Interns Directory */}
        {activeTab === 'interns' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {interns.map((intern) => (
              <div key={intern.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col justify-between hover:border-slate-700/80 transition-all">
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">{intern.firstName} {intern.lastName}</h3>
                      <span className="text-xs text-indigo-400 font-medium">Internship Program</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      Rating: {intern.performance || 'Pending'}
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-500" />
                      <span>{intern.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-500" />
                      <span>{intern.phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-slate-500" />
                      <span>Mentor: {employees.find(e => e.id === intern.mentorId)?.firstName || 'Robert Johnson'}</span>
                    </div>
                  </div>
                </div>
                <div className="border-t border-slate-800/80 pt-4 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  <span>Start: {new Date(intern.joiningDate).toLocaleDateString()}</span>
                  <span>End: {intern.endDate ? new Date(intern.endDate).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Attendance Tracker */}
        {activeTab === 'attendance' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Clock-in actions */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-4">
              <h3 className="font-display font-bold text-lg text-white">Daily Attendance Logger</h3>
              <p className="text-xs text-slate-400">Clock in or clock out for your daily shift. Records are timestamped relative to standard working hours.</p>
              <div className="flex gap-4 pt-2">
                <button 
                  onClick={() => handleLogAttendance('CHECK_IN')}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-semibold shadow-lg hover:shadow-emerald-500/20 transition-all duration-200"
                >
                  <Clock className="h-4 w-4" />
                  Clock In
                </button>
                <button 
                  onClick={() => handleLogAttendance('CHECK_OUT')}
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-3 rounded-xl font-semibold border border-slate-700 transition-all duration-200"
                >
                  Clock Out
                </button>
              </div>
            </div>

            {/* Attendance logs table */}
            <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col gap-4">
              <h3 className="font-display font-bold text-lg text-white">Attendance Logs</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">Staff Member</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Check In</th>
                      <th className="py-3 px-4">Check Out</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {attendance.map((log) => {
                      const empName = log.employee ? `${log.employee.firstName} ${log.employee.lastName}` : 'Jane Smith';
                      return (
                        <tr key={log.id} className="hover:bg-slate-800/30 text-slate-300">
                          <td className="py-3 px-4 font-medium text-white">{empName}</td>
                          <td className="py-3 px-4">{new Date(log.date).toLocaleDateString()}</td>
                          <td className="py-3 px-4">{new Date(log.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                          <td className="py-3 px-4">{log.checkOut ? new Date(log.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '---'}</td>
                          <td className="py-3 px-4">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Leave Requests */}
        {activeTab === 'leaves' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Create Leave request */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass">
              <h3 className="font-display font-bold text-lg text-white mb-4">Request Leave</h3>
              <form onSubmit={handleLeaveSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Leave Type</label>
                  <select
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={leaveForm.leaveType}
                    onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                  >
                    <option value="SICK">Sick Leave</option>
                    <option value="CASUAL">Casual Leave</option>
                    <option value="ANNUAL">Annual Leave</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Start Date</label>
                    <input
                      type="date"
                      required
                      className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                      value={leaveForm.startDate}
                      onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">End Date</label>
                    <input
                      type="date"
                      required
                      className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                      value={leaveForm.endDate}
                      onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Reason</label>
                  <textarea
                    required
                    rows={3}
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                    placeholder="Provide brief explanation..."
                    value={leaveForm.reason}
                    onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <Calendar className="h-4 w-4" />
                  Submit Request
                </button>
              </form>
            </div>

            {/* Leave requests table */}
            <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col gap-4">
              <h3 className="font-display font-bold text-lg text-white">Leave Requests Board</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                      <th className="py-3 px-4">Employee</th>
                      <th className="py-3 px-4">Dates</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Reason</th>
                      <th className="py-3 px-4">Status</th>
                      {isHRManager && <th className="py-3 px-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {leaves.map((leave) => {
                      const emp = employees.find(e => e.id === leave.employeeId);
                      const name = emp ? `${emp.firstName} ${emp.lastName}` : 'Jane Smith';
                      return (
                        <tr key={leave.id} className="hover:bg-slate-800/30 text-slate-300">
                          <td className="py-3 px-4 font-medium text-white">{name}</td>
                          <td className="py-3 px-4">
                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">{leave.leaveType}</td>
                          <td className="py-3 px-4 max-w-xs truncate" title={leave.reason}>{leave.reason}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              leave.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              leave.status === 'REJECTED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                              'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>
                              {leave.status}
                            </span>
                          </td>
                          {isHRManager && (
                            <td className="py-3 px-4 text-right">
                              {leave.status === 'PENDING' && (
                                <div className="flex gap-2 justify-end">
                                  <button 
                                    onClick={() => handleReviewLeave(leave.id, 'APPROVED')}
                                    className="p-1 text-emerald-400 hover:bg-emerald-500/15 rounded transition-colors"
                                    title="Approve"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </button>
                                  <button 
                                    onClick={() => handleReviewLeave(leave.id, 'REJECTED')}
                                    className="p-1 text-red-400 hover:bg-red-500/15 rounded transition-colors"
                                    title="Reject"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                </div>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Add Enterprise Staff</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => setFormType('EMPLOYEE')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                    formType === 'EMPLOYEE' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Full Employee
                </button>
                <button 
                  type="button"
                  onClick={() => setFormType('INTERN')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                    formType === 'INTERN' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Internship Candidate
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">First Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Last Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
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
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Phone</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              {formType === 'EMPLOYEE' ? (
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Designation</label>
                    <input
                      type="text"
                      required={formType === 'EMPLOYEE'}
                      className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Salary ($)</label>
                    <input
                      type="number"
                      required={formType === 'EMPLOYEE'}
                      className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                      value={formData.salary}
                      onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Mentor Assignment</label>
                  <select
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={formData.mentorId}
                    onChange={(e) => setFormData({ ...formData, mentorId: e.target.value })}
                  >
                    <option value="">Select Mentor...</option>
                    {employees.map(e => (
                      <option key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.designation})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Department</label>
                  <select
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  >
                    <option value="">Select Dept...</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Joining Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={formData.joiningDate}
                    onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <FileCheck className="h-5 w-5" />
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Account Activation Invitation Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <CheckCircle className="h-5.5 w-5.5 text-emerald-400" />
                Staff Member Added!
              </h3>
              <button 
                onClick={() => setShowLinkModal(false)} 
                className="text-slate-400 hover:text-slate-200"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed">
                An invitation has been generated. Since no automated mail carrier is connected, copy this link to invite the employee to configure their password:
              </p>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between gap-3 text-xs text-slate-400">
                <input
                  type="text"
                  readOnly
                  className="bg-transparent border-none text-slate-300 focus:outline-none w-full font-mono select-all text-[11px]"
                  value={generatedLink}
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(generatedLink);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold flex-shrink-0"
                >
                  <Copy className="h-4 w-4" />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="bg-indigo-950/10 border border-indigo-500/10 p-3.5 rounded-xl text-[11px] text-slate-400 leading-relaxed">
                <strong>How to complete activation:</strong> Send this link to the employee. They will see Firebase's secure password setup form. Once they save, they can log in using their credentials.
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 flex justify-end">
              <button
                onClick={() => setShowLinkModal(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-5 py-2.5 rounded-xl font-semibold shadow-md transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HR;
