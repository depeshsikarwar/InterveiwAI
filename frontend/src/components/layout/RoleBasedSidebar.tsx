import React, { useState } from 'react';
import { Mic, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useAuth, usePermissions } from '../../context/AuthContext';
import { NAVIGATION_CONFIG } from '../../config/navigationConfig';
import { SidebarGroup } from './SidebarGroup';
import { UserMenu } from './UserMenu';

interface RoleBasedSidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const RoleBasedSidebar: React.FC<RoleBasedSidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const { user, currentPath, navigate } = useAuth();
  const { hasPermission } = usePermissions();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!user) return null;
  const navConfig = NAVIGATION_CONFIG[user.role];
  if (!navConfig) return null;

  const renderSidebarInner = (collapsed: boolean) => (
    <div
      className={`flex flex-col h-full bg-slate-900 border-r border-slate-800 transition-all duration-200 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Brand & Collapse Toggle */}
      <div className="h-16 px-3.5 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div
          className={`flex items-center ${collapsed ? 'justify-center w-full' : 'space-x-2.5'} cursor-pointer`}
          onClick={() => navigate(navConfig.landingPath)}
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm shrink-0">
            <Mic className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-bold text-sm text-white tracking-tight truncate">INTERVIEW OS</div>
              <div className="text-[10px] text-slate-400 font-medium truncate">{navConfig.workspaceName}</div>
            </div>
          )}
        </div>

        {/* Desktop Collapse Button */}
        {!collapsed && (
          <button
            type="button"
            onClick={() => setIsCollapsed(true)}
            aria-label="Collapse sidebar"
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <div className="px-2 pt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            aria-label="Expand sidebar"
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Workspace Indicator */}
      {!collapsed && (
        <div className="px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${navConfig.accentBadge}`}>
            {navConfig.displayName}
          </span>
        </div>
      )}

      {/* Grouped Navigation */}
      <nav aria-label={`${navConfig.displayName} Navigation`} className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
        {navConfig.groups.map(group => (
          <SidebarGroup
            key={group.groupLabel}
            group={group}
            currentPath={currentPath}
            isCollapsed={collapsed}
            hasPermission={hasPermission}
            onNavigate={path => {
              navigate(path);
              onCloseMobile();
            }}
          />
        ))}
      </nav>

      {/* Bottom User Profile Menu */}
      <UserMenu isCollapsed={collapsed} onCloseMobile={onCloseMobile} />
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{renderSidebarInner(isCollapsed)}</aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{renderSidebarInner(false)}</div>
        </div>
      )}
    </>
  );
};
