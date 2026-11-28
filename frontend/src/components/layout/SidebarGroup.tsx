import React from 'react';
import { NavGroupConfig } from '../../config/navigationConfig';
import { SidebarItem } from './SidebarItem';

interface SidebarGroupProps {
  group: NavGroupConfig;
  currentPath: string;
  isCollapsed: boolean;
  hasPermission: (perm: string) => boolean;
  onNavigate: (path: string) => void;
}

export const SidebarGroup: React.FC<SidebarGroupProps> = ({
  group,
  currentPath,
  isCollapsed,
  hasPermission,
  onNavigate
}) => {
  const allowedItems = group.items.filter(item => hasPermission(item.permission));
  if (allowedItems.length === 0) return null;

  return (
    <div className="space-y-1">
      {!isCollapsed && (
        <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {group.groupLabel}
        </div>
      )}
      {isCollapsed && <div className="border-t border-slate-800/80 my-2 mx-2" />}
      {allowedItems.map(item => (
        <SidebarItem
          key={item.id}
          item={item}
          isActive={currentPath === item.path}
          isCollapsed={isCollapsed}
          onClick={() => onNavigate(item.path)}
        />
      ))}
    </div>
  );
};
