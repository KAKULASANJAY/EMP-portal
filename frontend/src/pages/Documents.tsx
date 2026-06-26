import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, 
  Folder, 
  Upload, 
  Download, 
  Trash2, 
  History, 
  Search
} from 'lucide-react';

const Documents: React.FC = () => {
  const { user, getIdToken } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Modals
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);

  const [uploadForm, setUploadForm] = useState({
    name: '',
    fileUrl: '',
    fileType: 'pdf',
    fileSize: '0',
    category: 'POLICY',
    status: 'APPROVED'
  });

  const [versionForm, setVersionForm] = useState({
    fileUrl: '',
    fileSize: '0',
    changelog: ''
  });

  const isExecutive = ['SUPER_ADMIN', 'CEO', 'HR'].includes(user?.role || '');

  const fetchDocuments = async () => {
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };
      const res = await fetch('/api/documents', { headers });
      setDocuments(await res.json());
    } catch (err) {
      console.error('Error fetching documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDocuments();
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'UPLOAD' | 'VERSION') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Only PDF files are allowed!');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = reader.result as string;
      if (type === 'UPLOAD') {
        setUploadForm(prev => ({
          ...prev,
          name: file.name.replace(/\.[^/.]+$/, ""), // clean display name
          fileUrl: base64Data,
          fileSize: file.size.toString()
        }));
      } else {
        setVersionForm(prev => ({
          ...prev,
          fileUrl: base64Data,
          fileSize: file.size.toString()
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.fileUrl) {
      alert('Please select a PDF file first!');
      return;
    }
    try {
      const token = await getIdToken();
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(uploadForm)
      });

      if (res.ok) {
        alert('Document uploaded successfully!');
        setShowUploadModal(false);
        setUploadForm({
          name: '',
          fileUrl: '',
          fileType: 'pdf',
          fileSize: '0',
          category: 'POLICY',
          status: 'APPROVED'
        });
        fetchDocuments();
      } else {
        let errMsg = 'Failed to upload document';
        try {
          const err = await res.json();
          errMsg = err.error || err.message || errMsg;
        } catch (_) {
          try {
            errMsg = await res.text() || errMsg;
          } catch (_) {}
        }
        alert(errMsg);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc) return;
    if (!versionForm.fileUrl) {
      alert('Please select a PDF file first!');
      return;
    }

    try {
      const token = await getIdToken();
      const res = await fetch(`/api/documents/${selectedDoc.id}/versions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(versionForm)
      });

      if (res.ok) {
        alert('New version uploaded successfully!');
        setShowVersionModal(false);
        setVersionForm({ fileUrl: '', fileSize: '0', changelog: '' });
        fetchDocuments();
      } else {
        let errMsg = 'Failed to upload version';
        try {
          const err = await res.json();
          errMsg = err.error || err.message || errMsg;
        } catch (_) {
          try {
            errMsg = await res.text() || errMsg;
          } catch (_) {}
        }
        alert(errMsg);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this document and its entire version history?')) return;
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Document deleted.');
        fetchDocuments();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || doc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'POLICY': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'CONTRACT': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'AGREEMENT': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'EMPLOYEE': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 glass">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <Folder className="h-8 w-8 text-indigo-400" />
            Document Management (DMS)
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage corporate policies, employee agreements, NDAs, and view version control.</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 flex items-center gap-2 text-sm"
        >
          <Upload className="h-4 w-4" />
          Upload Document
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search documents by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors text-sm"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {['ALL', 'POLICY', 'CONTRACT', 'AGREEMENT', 'EMPLOYEE', 'OTHER'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                selectedCategory === cat 
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' 
                  : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main DMS Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDocs.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500 text-sm">
            No documents found matching the filter criteria.
          </div>
        ) : (
          filteredDocs.map((doc) => (
            <div key={doc.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 glass hover:border-slate-700/80 transition-all flex flex-col justify-between gap-4 group">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="bg-indigo-600/10 text-indigo-400 p-2.5 rounded-xl border border-indigo-500/10">
                    <FileText className="h-6 w-6" />
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryColor(doc.category)}`}>
                    {doc.category}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">{doc.name}</h4>
                  <p className="text-xs text-slate-500 mt-1">Uploaded by {doc.uploadedBy}</p>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                  <span>Version: v{doc.version}</span>
                  <span>Size: {(doc.fileSize / 1024).toFixed(1)} KB</span>
                </div>
              </div>

              {/* Version History logs */}
              {doc.versions && doc.versions.length > 1 && (
                <div className="border-t border-slate-800/80 pt-3 space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Changelog history:</span>
                  <div className="space-y-1 max-h-16 overflow-y-auto pr-1">
                    {doc.versions.slice().reverse().map((v: any) => (
                      <div key={v.id} className="flex justify-between text-[10px] text-slate-400">
                        <span className="truncate">v{v.version}: {v.changelog}</span>
                        <span className="text-slate-600 ml-1">{(v.fileSize / 1024).toFixed(0)}K</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Card Actions */}
              <div className="flex gap-2 pt-2 border-t border-slate-850">
                <a
                  href={doc.fileUrl || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 rounded-lg border border-slate-700 transition-colors flex items-center justify-center gap-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <button
                  onClick={() => {
                    setSelectedDoc(doc);
                    setShowVersionModal(true);
                  }}
                  className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 font-medium px-3 py-2 rounded-lg border border-indigo-500/20 transition-colors flex items-center justify-center text-xs"
                  title="Upload New Version"
                >
                  <History className="h-3.5 w-3.5" />
                </button>
                {isExecutive && (
                  <button
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium px-3 py-2 rounded-lg border border-red-500/20 transition-colors flex items-center justify-center text-xs"
                    title="Delete Document"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Upload className="h-5 w-5 text-indigo-400" />
              Upload Corporate Document
            </h3>
            <form onSubmit={handleUploadDocument} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Document Name</label>
                <input
                  type="text"
                  required
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. Employee Handbook 2026"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Select PDF Document</label>
                <input
                  type="file"
                  accept="application/pdf"
                  required
                  onChange={(e) => handleFileChange(e, 'UPLOAD')}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg focus:outline-none file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-600/20 file:text-indigo-400 hover:file:bg-indigo-600/30 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Category</label>
                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  >
                    <option value="POLICY">Policy</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="AGREEMENT">Agreement</option>
                    <option value="EMPLOYEE">Employee Record</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Status</label>
                  <select
                    value={uploadForm.status}
                    onChange={(e) => setUploadForm({ ...uploadForm, status: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  >
                    <option value="APPROVED">Approved</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Version Modal */}
      {showVersionModal && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <History className="h-5 w-5 text-indigo-400" />
              Upload Version for: {selectedDoc.name}
            </h3>
            <form onSubmit={handleAddVersion} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Select New PDF Revision</label>
                <input
                  type="file"
                  accept="application/pdf"
                  required
                  onChange={(e) => handleFileChange(e, 'VERSION')}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg focus:outline-none file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-600/20 file:text-indigo-400 hover:file:bg-indigo-600/30 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Changelog / Version Notes</label>
                <textarea
                  required
                  value={versionForm.changelog}
                  onChange={(e) => setVersionForm({ ...versionForm, changelog: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-20 resize-none"
                  placeholder="Describe changes in this revision..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowVersionModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Upload New Revision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
