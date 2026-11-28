import React from 'react';
import {
  Mic,
  GraduationCap,
  Award,
  UserCheck,
  GitBranch,
  LogIn,
  LogOut,
  User
} from 'lucide-react';
import { UserProfile } from '../../types';

export type NavTab = 'interview' | 'passport' | 'placement' | 'mentor' | 'opensource';

interface NavbarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  currentUser,
  onOpenAuth,
  onLogout
}) => {
  const navItems: Array<{ id: NavTab; label: string; icon: any }> = [
    { id: 'interview', label: 'Voice Room', icon: Mic },
    { id: 'passport', label: 'Passport', icon: Award },
    { id: 'placement', label: 'Placement Cell', icon: GraduationCap },
    { id: 'mentor', label: 'Mentor Suite', icon: UserCheck },
    { id: 'opensource', label: 'Open Source', icon: GitBranch },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center space-x-3 cursor-pointer shrink-0" onClick={() => onTabChange('interview')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
            <Mic className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-black text-base sm:text-lg text-white tracking-tight">INTERVIEW OS</span>
              <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Open Source
              </span>
            </div>
            <p className="hidden md:block text-[10px] text-slate-400 font-medium">
              Practise. Understand. Improve. Get Placement-Ready.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center space-x-1 overflow-x-auto">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Auth Controls */}
        <div className="flex items-center space-x-2 shrink-0">
          {currentUser ? (
            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs transition cursor-pointer"
                title="Switch Role / Account"
              >
                <User className="w-3.5 h-3.5 text-indigo-400" />
                <div className="text-left hidden sm:block">
                  <div className="font-bold text-white leading-none">{currentUser.name}</div>
                  <div className="text-[9px] text-indigo-400 uppercase font-semibold">{currentUser.role.replace('_', ' ')}</div>
                </div>
              </button>
              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Role Demo</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
