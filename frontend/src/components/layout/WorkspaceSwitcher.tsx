import React, { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { useAuth, useRole } from '../../context/AuthContext';
import { NAVIGATION_CONFIG } from '../../config/navigationConfig';
import { UserRole } from '../../types';

export const WorkspaceSwitcher: React.FC = () => {
  const { switchRole } = useAuth();
  const { activeRole, authorizedRoles } = useRole();
  const [isSwitching, setIsSwitching] = useState(false);

  if (authorizedRoles.length <= 1 || !activeRole) return null;

  const handleSwitch = async (targetRole: UserRole) => {
    if (targetRole === activeRole) return;
    setIsSwitching(true);
    try {
      await switchRole(targetRole);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5">
      <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
      <label htmlFor="workspace-switcher" className="sr-only">
        Switch Authorized Workspace
      </label>
      <select
        id="workspace-switcher"
        value={activeRole}
        disabled={isSwitching}
        onChange={e => handleSwitch(e.target.value as UserRole)}
        className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
      >
        {authorizedRoles.map(r => (
          <option key={r} value={r} className="bg-slate-900 text-white">
            {NAVIGATION_CONFIG[r].displayName} Workspace
          </option>
        ))}
      </select>
    </div>
  );
};
