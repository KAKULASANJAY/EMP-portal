import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Laptop, 
  Plus, 
  Calendar, 
  User, 
  Wrench, 
  Package
} from 'lucide-react';

const Assets: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [assets, setAssets] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);

  // Form states
  const [addForm, setAddForm] = useState({
    name: '',
    serialNumber: '',
    type: 'LAPTOP',
    value: '1500'
  });

  const [assignForm, setAssignForm] = useState({
    employeeId: '',
    notes: ''
  });

  const [maintenanceForm, setMaintenanceForm] = useState({
    details: '',
    cost: '150',
    date: '',
    performedBy: '',
    status: 'COMPLETED'
  });

  const isHR = ['SUPER_ADMIN', 'CEO', 'HR'].includes(user?.role || '');

  const fetchAssetsData = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      const assetsRes = await fetch('/api/assets', { headers });
      setAssets(await assetsRes.json());

      if (isHR) {
        const empRes = await fetch('/api/employees', { headers });
        const empData = await empRes.json();
        setEmployees(empData.employees || []);
      }
    } catch (err) {
      console.error('Error fetching assets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAssetsData();
    }
  }, [user]);

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/assets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(addForm)
      });

      if (res.ok) {
        alert('Asset registered successfully!');
        setShowAddModal(false);
        setAddForm({ name: '', serialNumber: '', type: 'LAPTOP', value: '1500' });
        fetchAssetsData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to register asset');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    try {
      const token = await getIdToken();
      const res = await fetch('/api/assets/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          assetId: selectedAsset.id,
          ...assignForm
        })
      });

      if (res.ok) {
        alert('Asset assigned successfully!');
        setShowAssignModal(false);
        setAssignForm({ employeeId: '', notes: '' });
        fetchAssetsData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to assign asset');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReturnAsset = async (assetId: string, assignmentId: string) => {
    if (!window.confirm('Mark this asset as returned to inventory?')) return;
    try {
      const token = await getIdToken();
      const res = await fetch('/api/assets/return', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ assetId, assignmentId })
      });

      if (res.ok) {
        alert('Asset successfully returned to inventory!');
        fetchAssetsData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    try {
      const token = await getIdToken();
      const res = await fetch(`/api/assets/${selectedAsset.id}/maintenance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(maintenanceForm)
      });

      if (res.ok) {
        alert('Maintenance logged successfully!');
        setShowMaintenanceModal(false);
        setMaintenanceForm({ details: '', cost: '150', date: '', performedBy: '', status: 'COMPLETED' });
        fetchAssetsData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to log maintenance');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'ASSIGNED': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'MAINTENANCE': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default: return 'bg-red-500/10 text-red-400 border border-red-500/20';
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
            <Package className="h-8 w-8 text-indigo-400" />
            Asset & Inventory
          </h1>
          <p className="text-slate-400 text-sm mt-1">Track company devices, laptops, software licenses, maintenance schedules, and assignments.</p>
        </div>
        {isHR && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 flex items-center gap-2 text-sm"
          >
            <Plus className="h-4 w-4" />
            Register Asset
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main inventory list */}
        <div className="xl:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Laptop className="h-5 w-5 text-indigo-400" />
            Asset Register
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-slate-950/40 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Asset Details</th>
                  <th className="px-4 py-3">Serial Number</th>
                  <th className="px-4 py-3">Value</th>
                  <th className="px-4 py-3">Status</th>
                  {isHR && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {assets.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">No assets registered yet.</td>
                  </tr>
                ) : (
                  assets.map(asset => {
                    const currentAssignment = asset.assignments?.find((a: any) => !a.returnedAt);
                    return (
                      <tr key={asset.id} className="hover:bg-slate-900/20 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">{asset.name}</div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">{asset.type}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{asset.serialNumber}</td>
                        <td className="px-4 py-3">${asset.value}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadge(asset.status)}`}>
                            {asset.status}
                          </span>
                          {currentAssignment && (
                            <div className="text-[10px] text-indigo-400 mt-1 flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {currentAssignment.employee?.firstName} {currentAssignment.employee?.lastName}
                            </div>
                          )}
                        </td>
                        {isHR && (
                          <td className="px-4 py-3 text-right space-x-1">
                            {asset.status === 'AVAILABLE' && (
                              <button
                                onClick={() => {
                                  setSelectedAsset(asset);
                                  setShowAssignModal(true);
                                }}
                                className="text-xs bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/20 text-indigo-400 px-2 py-1 rounded transition-colors"
                              >
                                Assign
                              </button>
                            )}
                            {asset.status === 'ASSIGNED' && currentAssignment && (
                              <button
                                onClick={() => handleReturnAsset(asset.id, currentAssignment.id)}
                                className="text-xs bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/20 text-emerald-400 px-2 py-1 rounded transition-colors"
                              >
                                Return
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedAsset(asset);
                                setShowMaintenanceModal(true);
                              }}
                              className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-2 py-1 rounded transition-colors"
                            >
                              Service
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Maintenance Logs panel */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Wrench className="h-5 w-5 text-indigo-400" />
            Maintenance & Repairs
          </h2>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {assets.flatMap(a => a.maintenances || []).length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No maintenance logs recorded.</p>
            ) : (
              assets.flatMap(a => (a.maintenances || []).map((m: any) => ({ ...m, assetName: a.name }))).map((log: any) => (
                <div key={log.id} className="p-4 rounded-xl border border-slate-800/80 bg-slate-950/40 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">{log.assetName}</h4>
                      <p className="text-xs text-slate-300 mt-1">{log.details}</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-400">${log.cost}</span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-900">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(log.date).toLocaleDateString()}
                    </span>
                    <span>By: {log.performedBy}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      log.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {log.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Asset Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="h-5 w-5 text-indigo-400" />
              Register New Asset
            </h3>
            <form onSubmit={handleAddAsset} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Asset Name</label>
                <input
                  type="text"
                  required
                  value={addForm.name}
                  onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. MacBook Pro M3 Max"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Serial Number</label>
                <input
                  type="text"
                  required
                  value={addForm.serialNumber}
                  onChange={(e) => setAddForm({ ...addForm, serialNumber: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. C02F8XXXXXXX"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Type</label>
                  <select
                    value={addForm.type}
                    onChange={(e) => setAddForm({ ...addForm, type: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  >
                    <option value="LAPTOP">Laptop</option>
                    <option value="MOBILE">Mobile Phone</option>
                    <option value="SOFTWARE_LICENSE">License</option>
                    <option value="OFFICE_EQUIPMENT">Office Equipment</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Value (USD)</label>
                  <input
                    type="number"
                    required
                    value={addForm.value}
                    onChange={(e) => setAddForm({ ...addForm, value: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Asset Modal */}
      {showAssignModal && selectedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Laptop className="h-5 w-5 text-indigo-400" />
              Assign Asset: {selectedAsset.name}
            </h3>
            <form onSubmit={handleAssignAsset} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Assign to Employee</label>
                <select
                  required
                  value={assignForm.employeeId}
                  onChange={(e) => setAssignForm({ ...assignForm, employeeId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName} ({emp.designation})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Notes</label>
                <textarea
                  value={assignForm.notes}
                  onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-20 resize-none"
                  placeholder="e.g. Needs HDMI adapter, working remotely"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Assign Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Service / Maintenance Modal */}
      {showMaintenanceModal && selectedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Wrench className="h-5 w-5 text-indigo-400" />
              Service Maintenance: {selectedAsset.name}
            </h3>
            <form onSubmit={handleLogMaintenance} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Issue / Service Details</label>
                <textarea
                  required
                  value={maintenanceForm.details}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, details: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-20 resize-none"
                  placeholder="Describe repair actions or diagnostic reports..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Cost (USD)</label>
                  <input
                    type="number"
                    required
                    value={maintenanceForm.cost}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, cost: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Date</label>
                  <input
                    type="date"
                    required
                    value={maintenanceForm.date}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Technician</label>
                  <input
                    type="text"
                    required
                    value={maintenanceForm.performedBy}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, performedBy: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                    placeholder="e.g. GeekSquad, IT Dept"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Status</label>
                  <select
                    value={maintenanceForm.status}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, status: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  >
                    <option value="PENDING">Pending (Lock Asset)</option>
                    <option value="COMPLETED">Completed (Release Asset)</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMaintenanceModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Log Maintenance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assets;
