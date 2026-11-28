import React from 'react';
import { Menu, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth, useRole } from '../../context/AuthContext';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';

interface RoleBasedHeaderProps {
  onOpenMobileMenu: () => void;
}

export const RoleBasedHeader: React.FC<RoleBasedHeaderProps> = ({ onOpenMobileMenu }) => {
  const { user, logout } = useAuth();
  const { roleConfig } = useRole();

  if (!user || !roleConfig) return null;

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-sm font-bold text-white leading-tight">{roleConfig.workspaceName}</h2>
          <p className="text-[11px] text-slate-400 hidden sm:block">{user.collegeName}</p>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <WorkspaceSwitcher />

        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
          <User className="w-3.5 h-3.5 text-indigo-400" />
          <div className="hidden sm:block text-left">
            <div className="font-bold text-white leading-none">{user.name}</div>
            <div className="text-[10px] text-slate-400 flex items-center space-x-1 mt-0.5">
              <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
              <span>{roleConfig.displayName}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          aria-label="Sign out"
          className="p-2 rounded-xl bg-slate-800/70 hover:bg-rose-950/60 hover:text-rose-300 text-slate-400 border border-slate-700/60 transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
