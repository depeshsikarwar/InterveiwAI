import React from 'react';
import {
  LayoutDashboard,
  Mic,
  Code2,
  PlayCircle,
  Building,
  Sparkles,
  Map,
  History,
  Award,
  Settings,
  Users,
  Building2,
  Layers,
  ClipboardCheck,
  Briefcase,
  BarChart3,
  FileSpreadsheet,
  BookOpen,
  UserCheck,
  ClipboardList,
  MessageSquare,
  Sliders,
  TrendingUp,
  Activity,
  GraduationCap,
  Cpu,
  Plug,
  DollarSign,
  Server,
  FileText,
  ShieldAlert
} from 'lucide-react';
import { NavItemConfig } from '../../config/navigationConfig';

const ICON_MAP: Record<string, any> = {
  LayoutDashboard,
  Mic,
  Code2,
  PlayCircle,
  Building,
  Sparkles,
  Map,
  History,
  Award,
  Settings,
  Users,
  Building2,
  Layers,
  ClipboardCheck,
  Briefcase,
  BarChart3,
  FileSpreadsheet,
  BookOpen,
  UserCheck,
  ClipboardList,
  MessageSquare,
  Sliders,
  TrendingUp,
  Activity,
  GraduationCap,
  Cpu,
  Plug,
  DollarSign,
  Server,
  FileText,
  ShieldAlert
};

interface SidebarItemProps {
  item: NavItemConfig;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  isActive,
  isCollapsed,
  onClick
}) => {
  const Icon = ICON_MAP[item.iconName] || LayoutDashboard;

  return (
    <div className="relative group">
      <button
        type="button"
        onClick={onClick}
        aria-current={isActive ? 'page' : undefined}
        aria-label={item.label}
        className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'space-x-3 px-3'} py-2.5 rounded-xl text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
          isActive
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
        }`}
      >
        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
        {!isCollapsed && <span className="truncate">{item.label}</span>}
      </button>

      {/* Tooltip in collapsed mode */}
      {isCollapsed && (
        <div
          role="tooltip"
          className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-full top-1/2 -translate-y-1/2 ml-2.5 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-semibold whitespace-nowrap border border-slate-700 shadow-xl z-50"
        >
          {item.label}
        </div>
      )}
    </div>
  );
};
