import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  Sparkles, 
  ChevronRight,
  TrendingUp
} from 'lucide-react';

const Careers: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOpenJobs = async () => {
      try {
        const res = await fetch('/api/public/jobs');
        if (res.ok) {
          setJobs(await res.json());
        }
      } catch (err) {
        console.error('Error fetching open jobs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOpenJobs();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background glowing gradients */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>

      {/* Header Banner */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl tracking-wide">MENTNEO</h1>
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Careers Portal</p>
            </div>
          </div>
          <span className="text-xs text-slate-400 font-medium">Join our world-class team</span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 w-full space-y-12 z-10">
        {/* Intro */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-4xl font-display font-extrabold text-white tracking-tight sm:text-5xl">
            Build the Future of Enterprise Technology
          </h2>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed">
            We are looking for creative engineers, designers, and managers to help us construct organizational operating systems at startup and enterprise scale.
          </p>
        </div>

        {/* Listings */}
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <h3 className="font-display font-bold text-lg text-white">Open Opportunities</h3>
            <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {jobs.length} Positions
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
              <span className="text-xs text-slate-400">Loading career listings...</span>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/20 border border-slate-900 rounded-2xl glass space-y-2">
              <Briefcase className="h-10 w-10 text-slate-700 mx-auto" />
              <h4 className="text-sm font-bold text-slate-400">No open positions currently</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">Check back soon or follow us on social portals for hiring announcements.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div 
                  key={job.id} 
                  className="p-6 rounded-2xl border border-slate-900 bg-slate-900/20 hover:border-slate-800 transition-all glass hover:shadow-lg hover:shadow-indigo-500/5 group flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 cursor-pointer"
                  onClick={() => navigate(`/apply/${job.id}`)}
                >
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-display font-bold text-lg text-white group-hover:text-indigo-400 transition-colors">
                        {job.title}
                      </h4>
                      <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">{job.department}</span>
                    </div>

                    <div className="flex gap-4 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-slate-500" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-slate-500" />
                        <span>{job.type.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>

                  <button className="flex items-center gap-1 bg-indigo-600/10 group-hover:bg-indigo-600 text-indigo-400 group-hover:text-white px-4 py-2 rounded-xl text-xs font-semibold border border-indigo-500/20 group-hover:border-indigo-600 transition-all duration-300">
                    Apply Now
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/40 py-8 text-center text-xs text-slate-600 mt-20">
        <p>© 2026 Mentneo Enterprise Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Careers;
