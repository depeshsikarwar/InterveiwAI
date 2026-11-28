import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck, GraduationCap, Briefcase, Terminal } from 'lucide-react';
import { AuthSession, UserRole } from '../../types';
import { loginUser, registerUser } from '../../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (session: AuthSession) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('aarav.sharma@mitwpu.edu.in');
  const [password, setPassword] = useState('Student@123');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const session =
        mode === 'login'
          ? await loginUser(email, password)
          : await registerUser({ name, email, password, role });
      onAuthSuccess(session);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickLogin = async (presetEmail: string, presetPass: string) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const session = await loginUser(presetEmail, presetPass);
      onAuthSuccess(session);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3 h-3" />
            <span>RBAC & IDOR Protected Auth</span>
          </div>
          <h2 className="text-xl font-black text-white">
            {mode === 'login' ? 'Sign In to INTERVIEW OS' : 'Create INTERVIEW OS Account'}
          </h2>
        </div>

        {/* Quick Persona Switcher for Reviewers / Demo */}
        <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            1-Click Role Demo Sign-In
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => quickLogin('aarav.sharma@mitwpu.edu.in', 'Student@123')}
              className="p-2 rounded-xl bg-slate-900 hover:bg-indigo-950/50 border border-slate-800 hover:border-indigo-500/40 text-left transition flex items-center space-x-2 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <div className="font-bold text-white text-[11px]">Student</div>
                <div className="text-[9px] text-slate-400">Aarav Sharma</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => quickLogin('tpo.head@mitwpu.edu.in', 'Placement@123')}
              className="p-2 rounded-xl bg-slate-900 hover:bg-emerald-950/50 border border-slate-800 hover:border-emerald-500/40 text-left transition flex items-center space-x-2 cursor-pointer"
            >
              <Briefcase className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="font-bold text-white text-[11px]">Placement Officer</div>
                <div className="text-[9px] text-slate-400">Dr. R. Deshmukh</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => quickLogin('prof.deshmukh@mitwpu.edu.in', 'Mentor@123')}
              className="p-2 rounded-xl bg-slate-900 hover:bg-purple-950/50 border border-slate-800 hover:border-purple-500/40 text-left transition flex items-center space-x-2 cursor-pointer"
            >
              <User className="w-4 h-4 text-purple-400 shrink-0" />
              <div>
                <div className="font-bold text-white text-[11px]">Mentor / Faculty</div>
                <div className="text-[9px] text-slate-400">Prof. S. Kulkarni</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => quickLogin('admin@interviewos.org', 'Admin@123')}
              className="p-2 rounded-xl bg-slate-900 hover:bg-amber-950/50 border border-slate-800 hover:border-amber-500/40 text-left transition flex items-center space-x-2 cursor-pointer"
            >
              <Terminal className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <div className="font-bold text-white text-[11px]">OS Admin</div>
                <div className="text-[9px] text-slate-400">Core Maintainer</div>
              </div>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Priya Nair"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Account Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as UserRole)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="student">Student</option>
                  <option value="placement_officer">Placement Officer (TPO)</option>
                  <option value="mentor">Mentor / Faculty</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-slate-400 font-medium mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {error && (
            <div className="text-rose-400 bg-rose-950/40 p-2.5 rounded-xl border border-rose-500/20">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400">
          {mode === 'login' ? (
            <>
              New to INTERVIEW OS?{' '}
              <button onClick={() => setMode('register')} className="text-indigo-400 hover:underline font-semibold">
                Create account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button onClick={() => setMode('login')} className="text-indigo-400 hover:underline font-semibold">
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
