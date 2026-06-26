import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Target, 
  Award, 
  TrendingUp, 
  Plus, 
  Calendar, 
  User, 
  Star
} from 'lucide-react';

const Performance: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [goals, setGoals] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals / forms
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  
  const [goalForm, setGoalForm] = useState({
    employeeId: '',
    title: '',
    description: '',
    targetDate: '',
    weight: '1.0'
  });

  const [reviewForm, setReviewForm] = useState({
    employeeId: '',
    rating: '5',
    feedback: '',
    goals: ''
  });

  const isExecutive = ['SUPER_ADMIN', 'CEO', 'HR', 'TEAM_LEAD'].includes(user?.role || '');

  const fetchPerformanceData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      const goalsRes = await fetch('/api/performance/goals', { headers });
      setGoals(await goalsRes.json());

      const reviewsRes = await fetch('/api/performance/reviews', { headers });
      setReviews(await reviewsRes.json());

      if (isExecutive) {
        const empRes = await fetch('/api/employees', { headers });
        const empData = await empRes.json();
        setEmployees(empData.employees || []);
      }
    } catch (err) {
      console.error('Error fetching performance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchPerformanceData();
    }
  }, [user]);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/performance/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(goalForm)
      });

      if (res.ok) {
        alert('Goal assigned successfully!');
        setShowGoalModal(false);
        setGoalForm({ employeeId: '', title: '', description: '', targetDate: '', weight: '1.0' });
        fetchPerformanceData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to assign goal');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/performance/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reviewForm)
      });

      if (res.ok) {
        alert('Performance review saved!');
        setShowReviewModal(false);
        setReviewForm({ employeeId: '', rating: '5', feedback: '', goals: '' });
        fetchPerformanceData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save review');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateGoalStatus = async (goalId: string, status: string) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/performance/goals/${goalId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchPerformanceData();
      }
    } catch (err) {
      console.error(err);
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 glass">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <Award className="h-8 w-8 text-indigo-400" />
            Performance & Goals
          </h1>
          <p className="text-slate-400 text-sm mt-1">Track key performance indicators, OKRs, and employee evaluations.</p>
        </div>
        {isExecutive && (
          <div className="flex gap-3">
            <button
              onClick={() => setShowGoalModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 flex items-center gap-2 text-sm"
            >
              <Plus className="h-4 w-4" />
              Assign Goal
            </button>
            <button
              onClick={() => setShowReviewModal(true)}
              className="bg-slate-800 hover:bg-slate-700 text-white font-medium px-4 py-2.5 rounded-xl border border-slate-700 transition-colors flex items-center gap-2 text-sm"
            >
              <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
              Log Evaluation
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Goals Management panel */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-indigo-400" />
              Goals & KPIs
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/10">
              {goals.length} active
            </span>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {goals.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No goals set for this period.</p>
            ) : (
              goals.map((goal) => (
                <div key={goal.id} className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-semibold text-white">{goal.title}</h4>
                      <p className="text-xs text-slate-400 mt-1">{goal.description}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      goal.status === 'ACHIEVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      goal.status === 'IN_PROGRESS' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      goal.status === 'MISSED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                      'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}>
                      {goal.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-2 border-t border-slate-900">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Target: {new Date(goal.targetDate).toLocaleDateString()}
                    </span>
                    <span>Weight: {goal.weight}x</span>
                    {goal.employee && (
                      <span className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded text-[11px] text-slate-400">
                        <User className="h-3 w-3" />
                        {goal.employee.firstName} {goal.employee.lastName}
                      </span>
                    )}
                  </div>

                  {/* Actions for current user to progress own goals */}
                  {(!isExecutive || goal.employeeId === user?.uid) && goal.status !== 'ACHIEVED' && goal.status !== 'MISSED' && (
                    <div className="flex gap-2 pt-2 justify-end">
                      <button
                        onClick={() => handleUpdateGoalStatus(goal.id, 'IN_PROGRESS')}
                        className="text-[10px] text-amber-400 hover:bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20 transition-colors"
                      >
                        Set In Progress
                      </button>
                      <button
                        onClick={() => handleUpdateGoalStatus(goal.id, 'ACHIEVED')}
                        className="text-[10px] text-emerald-400 hover:bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 transition-colors"
                      >
                        Mark Achieved
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Performance Reviews panel */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-400" />
              Evaluation History
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 bg-amber-500/10 text-amber-400 rounded-full border border-amber-500/10">
              Reviews Logged
            </span>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No performance reviews recorded yet.</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${i < review.rating ? 'fill-amber-400' : 'text-slate-600'}`} 
                          />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-slate-300">({review.rating}/5)</span>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {new Date(review.reviewDate).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 italic">"{review.feedback}"</p>

                  {review.goals && (
                    <div className="text-[11px] text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-800/40">
                      <span className="font-semibold text-slate-200">OKR Targets: </span>
                      {review.goals}
                    </div>
                  )}

                  {review.employee && (
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-900">
                      <span>Evaluated: {review.employee.firstName} {review.employee.lastName}</span>
                      <span>Reviewer: {review.reviewerId.substring(0, 8)}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Goal Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="h-5 w-5 text-indigo-400" />
              Assign Performance Goal
            </h3>
            <form onSubmit={handleAddGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Select Employee</label>
                <select
                  required
                  value={goalForm.employeeId}
                  onChange={(e) => setGoalForm({ ...goalForm, employeeId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">-- Choose Staff --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName} ({emp.designation})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Goal Title</label>
                <input
                  type="text"
                  required
                  value={goalForm.title}
                  onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Complete AWS Certification"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  value={goalForm.description}
                  onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500 h-20 resize-none"
                  placeholder="Specify key deliverables..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Target Date</label>
                  <input
                    type="date"
                    required
                    value={goalForm.targetDate}
                    onChange={(e) => setGoalForm({ ...goalForm, targetDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Weight multiplier</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="5.0"
                    required
                    value={goalForm.weight}
                    onChange={(e) => setGoalForm({ ...goalForm, weight: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGoalModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Assign Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
              Log Evaluation Review
            </h3>
            <form onSubmit={handleAddReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Select Employee</label>
                <select
                  required
                  value={reviewForm.employeeId}
                  onChange={(e) => setReviewForm({ ...reviewForm, employeeId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="">-- Choose Staff --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Rating</label>
                <select
                  required
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="5">5 - Excellent performance</option>
                  <option value="4">4 - Exceeds expectations</option>
                  <option value="3">3 - Meets expectations</option>
                  <option value="2">2 - Needs improvement</option>
                  <option value="1">1 - Unsatisfactory</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Feedback Notes</label>
                <textarea
                  required
                  value={reviewForm.feedback}
                  onChange={(e) => setReviewForm({ ...reviewForm, feedback: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-24 resize-none"
                  placeholder="Summarize employee performance during this period..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Strategic Goals set for next period</label>
                <input
                  type="text"
                  value={reviewForm.goals}
                  onChange={(e) => setReviewForm({ ...reviewForm, goals: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. Learn React Native, optimize API response times"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Performance;
