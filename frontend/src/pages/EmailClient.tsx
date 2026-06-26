import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Mail, 
  Send, 
  Trash2, 
  Star, 
  Plus, 
  Inbox, 
  Calendar, 
  Search, 
  Clock, 
  FileText,
  ExternalLink
} from 'lucide-react';

const EmailClient: React.FC = () => {
  const { user, getIdToken } = useAuth();
  
  // Folders: 'INBOX' | 'SENT' | 'STARRED' | 'DRAFTS' | 'TRASH' | 'CALENDAR'
  const [folder, setFolder] = useState<'INBOX' | 'SENT' | 'STARRED' | 'DRAFTS' | 'TRASH' | 'CALENDAR'>('INBOX');
  const [messages, setMessages] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showCompose, setShowCompose] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);

  // Form states
  const [composeForm, setComposeForm] = useState({
    recipientEmail: '',
    subject: '',
    body: '',
    category: 'DIRECT'
  });

  const [scheduleForm, setScheduleForm] = useState({
    title: '',
    description: '',
    scheduledAt: '',
    durationMinutes: '30',
    location: '',
    attendees: '' // comma-separated emails
  });

  const isHR = ['SUPER_ADMIN', 'CEO', 'HR'].includes(user?.role || '');

  const fetchEmailData = async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      if (folder === 'CALENDAR') {
        const eventsRes = await fetch('/api/email/events', { headers });
        setEvents(await eventsRes.json());
      } else {
        let endpoint = '/api/email';
        if (folder === 'SENT') endpoint = '/api/email/sent';
        else if (folder === 'STARRED') endpoint = '/api/email/starred';
        else if (folder === 'DRAFTS') endpoint = '/api/email/drafts';
        else if (folder === 'TRASH') endpoint = '/api/email/trash';

        const res = await fetch(endpoint, { headers });
        const list = await res.json();
        setMessages(list);
        if (list.length > 0 && !selectedMessage) {
          setSelectedMessage(list[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching email client data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchEmailData();
    }
  }, [user, folder]);

  const handleCompose = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const res = await fetch('/api/email/compose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(composeForm)
      });

      if (res.ok) {
        alert('Email sent successfully!');
        setShowCompose(false);
        setComposeForm({ recipientEmail: '', subject: '', body: '', category: 'DIRECT' });
        fetchEmailData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to send email');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedAttendees = scheduleForm.attendees.split(',').map(e => e.trim()).filter(Boolean);
      const token = await getIdToken();
      const res = await fetch('/api/email/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...scheduleForm,
          attendees: parsedAttendees
        })
      });

      if (res.ok) {
        alert('Meeting scheduled and calendar invitations broadcasted!');
        setShowSchedule(false);
        setScheduleForm({ title: '', description: '', scheduledAt: '', durationMinutes: '30', location: '', attendees: '' });
        fetchEmailData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to schedule event');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTrash = async (id: string) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/email/${id}/trash`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Message moved to Trash');
        setSelectedMessage(null);
        fetchEmailData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStar = async (id: string, currentlyStarred: boolean) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/email/${id}/star`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isStarred: !currentlyStarred })
      });
      if (res.ok) {
        fetchEmailData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 h-[calc(100vh-64px)] flex flex-col gap-6 fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80 glass">
        <div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <Mail className="h-6 w-6 text-indigo-400" />
            Secure Enterprise Mail & Calendar
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">Encrypted internal communications directory, corporate announcements, and meeting invitations.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowCompose(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded-xl shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 flex items-center gap-2 text-xs"
          >
            <Plus className="h-4 w-4" />
            Compose
          </button>
          <button
            onClick={() => setShowSchedule(true)}
            className="bg-slate-800 hover:bg-slate-700 text-white font-medium px-4 py-2 rounded-xl border border-slate-700 transition-colors flex items-center gap-2 text-xs"
          >
            <Calendar className="h-4 w-4 text-indigo-400" />
            New Meeting
          </button>
        </div>
      </div>

      {/* Main interface split screen */}
      <div className="flex-1 flex gap-6 overflow-hidden min-h-0">
        {/* Left Folder directory */}
        <div className="w-56 glass border border-slate-800 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2 block">Folders</span>
          {[
            { id: 'INBOX', label: 'Inbox', icon: Inbox },
            { id: 'SENT', label: 'Sent', icon: Send },
            { id: 'STARRED', label: 'Starred', icon: Star },
            { id: 'DRAFTS', label: 'Drafts', icon: FileText },
            { id: 'TRASH', label: 'Trash', icon: Trash2 },
            { id: 'CALENDAR', label: 'Calendar', icon: Calendar }
          ].map(f => {
            const Icon = f.icon;
            const active = folder === f.id;
            return (
              <button
                key={f.id}
                onClick={() => {
                  setFolder(f.id as any);
                  setSelectedMessage(null);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                  active 
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/10' 
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Mid / Right panes depending on Folder selected */}
        {folder === 'CALENDAR' ? (
          <div className="flex-1 glass border border-slate-800 rounded-2xl p-6 flex flex-col gap-6 overflow-y-auto">
            <div>
              <h2 className="text-lg font-bold text-white">Your Calendar Schedule</h2>
              <p className="text-xs text-slate-400 mt-0.5">Meetings you organize or are invited to.</p>
            </div>

            {loading ? (
              <div className="flex-1 flex justify-center items-center">
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-indigo-500"></div>
              </div>
            ) : events.length === 0 ? (
              <p className="text-slate-500 text-center py-12 text-sm">No scheduled events found.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {events.map(ev => (
                  <div key={ev.id} className="p-4 rounded-xl border border-slate-850 bg-slate-950/40 space-y-3.5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-white">{ev.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{ev.description}</p>
                      </div>
                      <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">
                        {ev.durationMinutes} mins
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-3 text-[10px] text-slate-500 border-t border-slate-900 pt-2.5">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(ev.scheduledAt).toLocaleString()}
                      </span>
                      {ev.location && (
                        <span className="flex items-center gap-1 text-indigo-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-850">
                          <ExternalLink className="h-3 w-3" />
                          {ev.location}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Split Screen: Mid Pane Message list & Right Detailed Pane */
          <div className="flex-1 flex gap-6 overflow-hidden">
            {/* Mid Pane: Thread List */}
            <div className="w-1/3 glass border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
              <div className="p-3 border-b border-slate-800 flex items-center bg-slate-950/30">
                <Search className="h-4 w-4 text-slate-500 ml-2" />
                <input
                  type="text"
                  placeholder={`Search ${folder.toLowerCase()}...`}
                  className="w-full bg-transparent border-0 text-xs pl-3 focus:ring-0 text-slate-200 placeholder-slate-500"
                />
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-850">
                {loading ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin inline-block rounded-full h-5 w-5 border-t-2 border-indigo-500"></div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">No emails in this folder.</div>
                ) : (
                  messages.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMessage(m)}
                      className={`w-full text-left p-4 hover:bg-slate-900/30 transition-all flex flex-col gap-1.5 ${
                        selectedMessage?.id === m.id ? 'bg-indigo-600/10 border-l-4 border-indigo-500' : ''
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="text-[10px] font-bold text-indigo-400 truncate max-w-[120px]">{m.senderEmail}</span>
                        <span className="text-[9px] text-slate-500">{new Date(m.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-200 line-clamp-1">{m.subject}</h4>
                      <p className="text-[10px] text-slate-500 line-clamp-2">{m.body}</p>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Right Pane: Selected message details */}
            <div className="flex-1 glass border border-slate-800 rounded-2xl p-6 flex flex-col justify-between overflow-hidden">
              {selectedMessage ? (
                <div className="flex flex-col h-full justify-between">
                  <div className="space-y-6 overflow-y-auto pr-1">
                    {/* Message Header info */}
                    <div className="flex justify-between items-start border-b border-slate-850 pb-4">
                      <div>
                        <h2 className="text-base font-bold text-white">{selectedMessage.subject}</h2>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-slate-500">From:</span>
                          <span className="text-xs font-bold text-indigo-300">{selectedMessage.senderEmail}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-slate-500">To:</span>
                          <span className="text-xs text-slate-400">{selectedMessage.recipientEmail}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleStar(selectedMessage.id, selectedMessage.status === 'STARRED')}
                          className={`p-2 rounded-lg border transition-colors ${
                            selectedMessage.status === 'STARRED' 
                              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                              : 'bg-slate-900 border-slate-850 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <Star className="h-4 w-4" />
                        </button>
                        {selectedMessage.status !== 'TRASH' && (
                          <button
                            onClick={() => handleTrash(selectedMessage.id)}
                            className="p-2 rounded-lg bg-slate-900 border border-slate-850 text-slate-500 hover:text-red-400 hover:border-red-500/20 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Message Body */}
                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {selectedMessage.body}
                    </p>
                  </div>

                  {/* Reply shortcut */}
                  <div className="mt-6 pt-4 border-t border-slate-850">
                    <button
                      onClick={() => {
                        setComposeForm({
                          recipientEmail: selectedMessage.senderEmail,
                          subject: `Re: ${selectedMessage.subject}`,
                          body: `\n\n----- Original Message -----\nFrom: ${selectedMessage.senderEmail}\nSubject: ${selectedMessage.subject}\n\n${selectedMessage.body}`,
                          category: 'DIRECT'
                        });
                        setShowCompose(true);
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Reply to Sender
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col justify-center items-center text-slate-500 text-sm">
                  <Mail className="h-8 w-8 text-slate-700 animate-pulse mb-2" />
                  Select an email message to read.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Compose Email Modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Mail className="h-5 w-5 text-indigo-400" />
              Compose Secure Message
            </h3>
            <form onSubmit={handleCompose} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Recipient Email</label>
                <input
                  type="email"
                  required
                  value={composeForm.recipientEmail}
                  onChange={(e) => setComposeForm({ ...composeForm, recipientEmail: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. employee@mentneo.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Subject</label>
                  <input
                    type="text"
                    required
                    value={composeForm.subject}
                    onChange={(e) => setComposeForm({ ...composeForm, subject: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                    placeholder="Subject heading"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Announcement Category</label>
                  <select
                    value={composeForm.category}
                    onChange={(e) => setComposeForm({ ...composeForm, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  >
                    <option value="DIRECT">Direct Email (Confidential)</option>
                    {isHR && <option value="BROADCAST">Company Broadcast</option>}
                    {isHR && <option value="ANNOUNCEMENT">Department Announcement</option>}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Body Content</label>
                <textarea
                  required
                  value={composeForm.body}
                  onChange={(e) => setComposeForm({ ...composeForm, body: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-44 resize-none"
                  placeholder="Type your message here..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCompose(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors flex items-center gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Meeting Schedule Modal */}
      {showSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md glass border border-slate-800 rounded-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-400" />
              Schedule Event Meeting
            </h3>
            <form onSubmit={handleSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Meeting Title</label>
                <input
                  type="text"
                  required
                  value={scheduleForm.title}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. Design sprint review"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  value={scheduleForm.description}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none h-16 resize-none"
                  placeholder="Outline meeting details..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduleForm.scheduledAt}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, scheduledAt: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Duration (mins)</label>
                  <input
                    type="number"
                    required
                    value={scheduleForm.durationMinutes}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, durationMinutes: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Location / Video Link</label>
                <input
                  type="text"
                  value={scheduleForm.location}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="Zoom link or Conference Room A"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Invited Attendees (Emails, comma-separated)</label>
                <input
                  type="text"
                  required
                  value={scheduleForm.attendees}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, attendees: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none"
                  placeholder="e.g. employee1@mentneo.com, employee2@mentneo.com"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSchedule(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
                >
                  Schedule Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailClient;
