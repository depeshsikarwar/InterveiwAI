import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth, useRole } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, navigate } = useAuth();
  const { activeRole, roleConfig } = useRole();

  if (!user || !activeRole || !roleConfig) {
    return null;
  }

  if (!allowedRoles.includes(activeRole)) {
    return (
      <div className="max-w-lg mx-auto my-16 bg-slate-900 border border-rose-500/30 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7 text-rose-400" />
        </div>
        <h2 className="text-xl font-black text-white">403 — Unauthorized Workspace</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Your active role (<strong className="text-slate-200">{roleConfig.displayName}</strong>) does not have permission to access this route.
        </p>
        <button
          onClick={() => navigate(roleConfig.landingPath)}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center space-x-2 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to {roleConfig.displayName} Overview</span>
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
