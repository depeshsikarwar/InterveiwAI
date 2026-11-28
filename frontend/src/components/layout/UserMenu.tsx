import React from 'react';
import { Settings, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth, useRole } from '../../context/AuthContext';

interface UserMenuProps {
  isCollapsed: boolean;
  onCloseMobile?: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ isCollapsed, onCloseMobile }) => {
  const { user, logout, navigate } = useAuth();
  const { roleConfig } = useRole();

  if (!user || !roleConfig) return null;

  const initials = user.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="p-3 border-t border-slate-800 space-y-2">
      <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-2.5 px-2'} py-1.5`}>
        <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
          {initials}
        </div>
        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-white truncate">{user.name}</div>
            <div className="text-[10px] text-slate-400 flex items-center space-x-1 truncate">
              <ShieldCheck className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
              <span className="truncate">{roleConfig.displayName}</span>
            </div>
          </div>
        )}
      </div>

      {!isCollapsed && (
        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => {
              navigate(`${roleConfig.routePrefix}/settings`);
              onCloseMobile?.();
            }}
            className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 flex items-center justify-center space-x-1 transition cursor-pointer"
          >
            <Settings className="w-3 h-3" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            className="py-1.5 px-2.5 rounded-lg bg-slate-950 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-500/30 text-[11px] font-semibold text-slate-400 hover:text-rose-300 flex items-center justify-center transition cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
