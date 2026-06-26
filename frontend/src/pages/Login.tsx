import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, ShieldCheck, Mail, Lock, KeyRound, AlertCircle, ArrowLeft } from 'lucide-react';

const Login: React.FC = () => {
  const { login } = useAuth();
  
  // View states: 'LOGIN' | 'MFA_CHALLENGE' | 'FORGOT_PASSWORD' | 'VERIFICATION_PENDING'
  const [view, setView] = useState<'LOGIN' | 'MFA_CHALLENGE' | 'FORGOT_PASSWORD' | 'VERIFICATION_PENDING'>('LOGIN');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  
  const [failedAttempts, setFailedAttempts] = useState(0);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfoMessage('');

    try {
      // 1. Audit log before login success/failure
      // Let's call /api/auth/login-success or failed-attempt depending on simulated criteria
      // (Normally we call firebase login)
      await login(email, password);

      // Successfully logged in via Firebase! Now audit on backend.
      await fetch('/api/auth/login-success', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      // 2. Trigger simulated Email Verification checking
      if (email.includes('unverified')) {
        setView('VERIFICATION_PENDING');
        setLoading(false);
        return;
      }

      // 3. Trigger simulated MFA Verification Challenge
      setView('MFA_CHALLENGE');
    } catch (err: any) {
      console.error(err);
      const nextFailures = failedAttempts + 1;
      setFailedAttempts(nextFailures);

      // Lock account simulation
      try {
        const res = await fetch('/api/auth/failed-attempt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const auditRes = await res.json();
        if (nextFailures >= 5 || res.status === 403) {
          setError(auditRes.error || 'Account locked due to too many failed attempts. Try again in 15 mins.');
        } else {
          setError(err.message || 'Failed to sign in. Please verify credentials.');
        }
      } catch (logErr) {
        setError(err.message || 'Failed to sign in');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Simulate verifying code (allow '123456' or any 6 digit code for demo purposes)
    if (mfaCode.length === 6) {
      // Complete login - reload application state so user is redirected to dashboard
      window.location.reload();
    } else {
      setError('Invalid verification code. Please try again.');
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Simulate sending recovery email
    setTimeout(() => {
      setInfoMessage('Recovery link has been sent to your email address.');
      setLoading(false);
      setView('LOGIN');
    }, 1500);
  };

  const resendVerificationEmail = () => {
    setInfoMessage('A new verification email has been sent. Please check your inbox.');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>

      <div className="w-full max-w-md glass rounded-2xl border border-slate-800 p-8 shadow-2xl z-10 space-y-6">
        <div className="text-center">
          <div className="inline-flex bg-indigo-600/20 text-indigo-400 p-3 rounded-2xl border border-indigo-500/20 mb-3">
            <Sparkles className="h-8 w-8 animate-pulse" />
          </div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight">Mentneo</h2>
          <p className="text-xs text-indigo-400 font-semibold tracking-wider uppercase mt-1">Enterprise Core Platform</p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl">
            {infoMessage}
          </div>
        )}

        {view === 'LOGIN' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Corporate Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-500" />
                <input
                  type="email"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors text-sm"
                  placeholder="e.g. employee@mentneo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Password</label>
                <button
                  type="button"
                  onClick={() => setView('FORGOT_PASSWORD')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-slate-500" />
                <input
                  type="password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-lg shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 flex items-center justify-center gap-2 text-sm mt-6"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        )}

        {view === 'MFA_CHALLENGE' && (
          <form onSubmit={handleMfaVerify} className="space-y-4">
            <div className="text-center space-y-2 mb-4">
              <KeyRound className="h-10 w-10 text-indigo-400 mx-auto animate-bounce" />
              <h3 className="text-lg font-bold text-white">Multi-Factor Challenge</h3>
              <p className="text-xs text-slate-400">Please enter the 6-digit verification code from your authenticator app.</p>
            </div>

            <div>
              <input
                type="text"
                maxLength={6}
                required
                className="w-full text-center px-4 py-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-600 focus:outline-none tracking-widest text-lg font-bold"
                placeholder="123456"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-lg shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 text-sm mt-6"
            >
              {loading ? 'Verifying...' : 'Verify MFA Code'}
            </button>
          </form>
        )}

        {view === 'FORGOT_PASSWORD' && (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
            <div className="text-center space-y-2 mb-4">
              <h3 className="text-lg font-bold text-white font-display">Reset Password</h3>
              <p className="text-xs text-slate-400">Enter your email and we'll send you instructions to recover your account.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Corporate Email</label>
              <input
                type="email"
                required
                className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm"
                placeholder="e.g. employee@mentneo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between mt-6">
              <button
                type="button"
                onClick={() => setView('LOGIN')}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Login
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded-lg text-xs transition-colors"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </div>
          </form>
        )}

        {view === 'VERIFICATION_PENDING' && (
          <div className="text-center space-y-4 py-4">
            <div className="h-12 w-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400">
              <Mail className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Email Verification Required</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Your account is currently locked because your email address has not been verified yet. Please check your inbox for the activation link.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-4 border-t border-slate-900">
              <button
                onClick={resendVerificationEmail}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2 rounded-lg transition-colors border border-slate-700"
              >
                Resend Verification Link
              </button>
              <button
                onClick={() => setView('LOGIN')}
                className="w-full text-xs text-slate-500 hover:text-slate-400 py-1 transition-colors"
              >
                Back to Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
