import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  FolderGit2, 
  Calendar, 
  User, 
  Clock, 
  AlertTriangle,
  FolderOpen,
  Filter,
  CheckSquare,
  XCircle,
  FileEdit
} from 'lucide-react';

const Projects: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'board' | 'projects'>('board');
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [interns, setInterns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');

  // Form modals
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  // Form states
  const [projForm, setProjForm] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    departmentId: 'dept-3' // Default Engineering
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    dueDate: '',
    assigneeType: 'EMPLOYEE', // EMPLOYEE or INTERN
    assigneeId: ''
  });

  const fetchProjectData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch projects & tasks
      const projRes = await fetch('/api/projects', { headers });
      const projData = await projRes.json();
      setProjects(projData.projects || []);
      setTasks(projData.tasks || []);

      if (projData.projects?.length > 0 && !selectedProjectId) {
        setSelectedProjectId(projData.projects[0].id);
      }

      // Fetch staff for assignment
      const empRes = await fetch('/api/employees', { headers });
      const empData = await empRes.json();
      setEmployees(empData.employees || []);
      setInterns(empData.interns || []);
    } catch (err) {
      console.error('Error fetching project data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProjectData();
    }
  }, [user]);

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(projForm)
      });
      if (res.ok) {
        setShowProjectModal(false);
        setProjForm({ name: '', description: '', startDate: '', endDate: '', departmentId: 'dept-3' });
        fetchProjectData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to create project.');
      }
    } catch (err) {
      console.error('Error creating project:', err);
      alert('An unexpected error occurred while creating the project.');
    }
  };

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;

    const payload = {
      title: taskForm.title,
      description: taskForm.description,
      priority: taskForm.priority,
      dueDate: taskForm.dueDate,
      employeeId: taskForm.assigneeType === 'EMPLOYEE' ? taskForm.assigneeId : null,
      internId: taskForm.assigneeType === 'INTERN' ? taskForm.assigneeId : null
    };

    try {
      const token = await getIdToken();
      const res = await fetch(`/api/projects/${selectedProjectId}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setShowTaskModal(false);
        setTaskForm({ title: '', description: '', priority: 'MEDIUM', dueDate: '', assigneeType: 'EMPLOYEE', assigneeId: '' });
        fetchProjectData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to create task.');
      }
    } catch (err) {
      console.error('Error creating task:', err);
      alert('An unexpected error occurred while creating the task.');
    }
  };

  const handleMoveTask = async (taskId: string, nextStatus: string) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/projects/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchProjectData();
      }
    } catch (err) {
      console.error('Error moving task:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  const taskStages = [
    { key: 'TODO', label: 'To Do' },
    { key: 'IN_PROGRESS', label: 'In Progress' },
    { key: 'REVIEW', label: 'Peer Review' },
    { key: 'DONE', label: 'Completed' }
  ];

  const filteredTasks = tasks.filter(t => t.projectId === selectedProjectId);

  return (
    <div className="p-8 space-y-8 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">Project & Task Management</h1>
          <p className="text-slate-400 text-sm mt-1">Assign sprint checklists, monitor milestones, and organize department initiatives.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowProjectModal(true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-xl font-medium transition-all duration-200"
          >
            <FolderGit2 className="h-5 w-5" />
            New Initiative
          </button>
          <button 
            onClick={() => setShowTaskModal(true)}
            disabled={!selectedProjectId}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-medium shadow-lg hover:shadow-indigo-500/20 transition-all duration-200 disabled:opacity-50"
          >
            <Plus className="h-5 w-5" />
            Create Task
          </button>
        </div>
      </div>

      {/* Tabs & Project filter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800">
        <div className="flex gap-6">
          <button 
            onClick={() => setActiveTab('board')}
            className={`pb-4 text-sm font-semibold transition-all relative ${
              activeTab === 'board' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sprint Kanban Board
          </button>
          <button 
            onClick={() => setActiveTab('projects')}
            className={`pb-4 text-sm font-semibold transition-all relative ${
              activeTab === 'projects' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Project Directory ({projects.length})
          </button>
        </div>

        {activeTab === 'board' && (
          <div className="pb-4 flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <select
              className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Tab Contents */}
      <div>
        {/* Tab 1: Kanban Board */}
        {activeTab === 'board' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-6">
            {taskStages.map((stage) => {
              const stageTasks = filteredTasks.filter(t => t.status === stage.key);
              return (
                <div key={stage.key} className="flex flex-col gap-4">
                  <div className="flex justify-between items-center bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{stage.label}</span>
                    <span className="bg-slate-800 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded-full">{stageTasks.length}</span>
                  </div>

                  <div className="kanban-column flex-1">
                    {stageTasks.map((task) => {
                      const empAssignee = task.employeeId ? employees.find(e => e.id === task.employeeId) : null;
                      const internAssignee = task.internId ? interns.find(i => i.id === task.internId) : null;
                      const name = empAssignee ? `${empAssignee.firstName} ${empAssignee.lastName.charAt(0)}.` : 
                                   internAssignee ? `${internAssignee.firstName} ${internAssignee.lastName.charAt(0)}. (Int)` : 
                                   'Unassigned';

                      return (
                        <div 
                          key={task.id} 
                          className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm font-bold text-slate-100">{task.title}</h4>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              task.priority === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                              task.priority === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                              'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}>
                              {task.priority}
                            </span>
                          </div>

                          {task.description && (
                            <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-900 pt-2.5">
                            <span className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5 text-indigo-400" />
                              {name}
                            </span>

                            {task.dueDate && (
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>

                          {/* Controls */}
                          <div className="flex gap-1.5 justify-end pt-1">
                            {stage.key !== 'TODO' && (
                              <button 
                                onClick={() => {
                                  const idx = taskStages.findIndex(s => s.key === stage.key);
                                  handleMoveTask(task.id, taskStages[idx - 1].key);
                                }}
                                className="px-1 text-slate-500 hover:text-white text-[9px]"
                              >
                                ◀
                              </button>
                            )}
                            {stage.key !== 'DONE' && (
                              <button 
                                onClick={() => {
                                  const idx = taskStages.findIndex(s => s.key === stage.key);
                                  handleMoveTask(task.id, taskStages[idx + 1].key);
                                }}
                                className="px-1 text-slate-500 hover:text-white text-[9px]"
                              >
                                ▶
                              </button>
                            )}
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

        {/* Tab 2: Project list */}
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {projects.map((proj) => (
              <div key={proj.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass flex flex-col justify-between hover:border-slate-700/80 transition-all">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">{proj.name}</h3>
                      <span className="text-xs text-indigo-400 font-semibold">Initiative Status: {proj.status}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{proj.description}</p>

                  <div className="flex gap-4 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      <span>Start: {new Date(proj.startDate).toLocaleDateString()}</span>
                    </div>
                    {proj.endDate && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        <span>Deadline: {new Date(proj.endDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="border-t border-slate-800/80 pt-4 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  <span>Tasks Checklist: {tasks.filter(t => t.projectId === proj.id).length} items</span>
                  <span>Completed: {tasks.filter(t => t.projectId === proj.id && t.status === 'DONE').length} items</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Create Enterprise Initiative</h3>
              <button onClick={() => setShowProjectModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <form onSubmit={handleProjectSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Project Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Cloud Migration Core"
                  value={projForm.name}
                  onChange={(e) => setProjForm({ ...projForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Scope Description</label>
                <textarea
                  required
                  rows={3}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                  placeholder="Define deliverables, departments, and integration parameters..."
                  value={projForm.description}
                  onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Start Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={projForm.startDate}
                    onChange={(e) => setProjForm({ ...projForm, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Target End Date</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={projForm.endDate}
                    onChange={(e) => setProjForm({ ...projForm, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <FolderOpen className="h-5 w-5" />
                  Save Initiative
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-display font-bold text-lg text-white">Create Sprint Task</h3>
              <button onClick={() => setShowTaskModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircleIcon />
              </button>
            </div>

            <form onSubmit={handleTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Task Title</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Map database relationships"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Description Details</label>
                <textarea
                  rows={2}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 placeholder-slate-600"
                  placeholder="Detail instructions, dependencies..."
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Task Priority</label>
                  <select
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Target Date</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Assignee Segment</label>
                  <select
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
                    value={taskForm.assigneeType}
                    onChange={(e) => setTaskForm({ ...taskForm, assigneeType: e.target.value, assigneeId: '' })}
                  >
                    <option value="EMPLOYEE">Full Employee</option>
                    <option value="INTERN">Internship Student</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Assignee Name</label>
                  <select
                    required
                    className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
                    value={taskForm.assigneeId}
                    onChange={(e) => setTaskForm({ ...taskForm, assigneeId: e.target.value })}
                  >
                    <option value="">Select Assignee...</option>
                    {taskForm.assigneeType === 'EMPLOYEE' ? (
                      employees.map(e => (
                        <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                      ))
                    ) : (
                      interns.map(i => (
                        <option key={i.id} value={i.id}>{i.firstName} {i.lastName}</option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 mt-6">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  <CheckSquare className="h-5 w-5" />
                  Save Task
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

export default Projects;
