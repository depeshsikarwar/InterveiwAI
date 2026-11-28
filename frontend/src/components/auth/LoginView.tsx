import React, { useState } from 'react';
import {
  Mic,
  Lock,
  Mail,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  UserCheck,
  Terminal,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

export const LoginView: React.FC = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('aarav.sharma@mitwpu.edu.in');
  const [password, setPassword] = useState('Student@123');
  const [role, setRole] = useState<UserRole>('student');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, role });
      }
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
      await login(presetEmail, presetPass);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        {/* Left: Brand & Role-Aware Overview */}
        <div className="lg:col-span-6 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 p-8 flex flex-col justify-between space-y-6 border-b lg:border-b-0 lg:border-r border-slate-800">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center shadow-lg">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-black text-xl text-white tracking-tight">INTERVIEW OS</div>
                <div className="text-[11px] text-indigo-300 font-semibold">Open-Source Campus Placement Platform</div>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight pt-2">
              Practise. Understand. Improve. Get Placement-Ready.
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Sign in to access your role-specific workspace. The backend verifies your identity and loads your authorized dashboard, navigation, and permissions.
            </p>
          </div>

          {/* 1-Click Authorized Role Accounts */}
          <div className="space-y-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              1-Click Role-Based Sign-In (Backend Verified)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => quickLogin('aarav.sharma@mitwpu.edu.in', 'Student@123')}
                className="p-3 rounded-xl bg-slate-950/80 hover:bg-indigo-950/60 border border-slate-800 hover:border-indigo-500/50 text-left transition flex items-center space-x-2.5 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <div className="font-bold text-white">Student</div>
                  <div className="text-[10px] text-slate-400">/student/overview</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => quickLogin('tpo.head@mitwpu.edu.in', 'Placement@123')}
                className="p-3 rounded-xl bg-slate-950/80 hover:bg-emerald-950/60 border border-slate-800 hover:border-emerald-500/50 text-left transition flex items-center space-x-2.5 cursor-pointer"
              >
                <Briefcase className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold text-white">Placement Officer</div>
                  <div className="text-[10px] text-slate-400">/college/overview</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => quickLogin('prof.deshmukh@mitwpu.edu.in', 'Mentor@123')}
                className="p-3 rounded-xl bg-slate-950/80 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-500/50 text-left transition flex items-center space-x-2.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-purple-400 shrink-0" />
                <div>
                  <div className="font-bold text-white">Mentor + TPO</div>
                  <div className="text-[10px] text-slate-400">Multi-Role Switcher</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => quickLogin('admin@interviewos.org', 'Admin@123')}
                className="p-3 rounded-xl bg-slate-950/80 hover:bg-amber-950/60 border border-slate-800 hover:border-amber-500/50 text-left transition flex items-center space-x-2.5 cursor-pointer"
              >
                <Terminal className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-bold text-white">Platform Admin</div>
                  <div className="text-[10px] text-slate-400">/admin/overview</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Login / Register Form */}
        <div className="lg:col-span-6 p-8 flex flex-col justify-center space-y-5">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase mb-2">
              <ShieldCheck className="w-3 h-3" />
              <span>PBKDF2 + HMAC-SHA256 Auth</span>
            </div>
            <h2 className="text-xl font-black text-white">
              {mode === 'login' ? 'Sign In to Your Workspace' : 'Create Account'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="reg-name" className="block text-slate-400 font-medium mb-1">Full Name</label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Priya Nair"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="reg-role" className="block text-slate-400 font-medium mb-1">Role</label>
                  <select
                    id="reg-role"
                    value={role}
                    onChange={e => setRole(e.target.value as UserRole)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="student">Student</option>
                    <option value="placement_officer">Placement Officer</option>
                    <option value="mentor">Mentor / Faculty</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-slate-400 font-medium mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-slate-400 font-medium mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {error && (
              <div role="alert" className="text-rose-400 bg-rose-950/40 p-3 rounded-xl border border-rose-500/20">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center space-x-2 transition cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Verifying Credentials...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-xs text-slate-400">
            {mode === 'login' ? (
              <>
                New student or faculty?{' '}
                <button onClick={() => setMode('register')} className="text-indigo-400 hover:underline font-semibold cursor-pointer">
                  Create account
                </button>
              </>
            ) : (
              <>
                Already registered?{' '}
                <button onClick={() => setMode('login')} className="text-indigo-400 hover:underline font-semibold cursor-pointer">
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
