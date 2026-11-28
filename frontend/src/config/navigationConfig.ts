import { UserRole } from '../types';

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  iconName: string;
  permission: string;
}

export interface NavGroupConfig {
  groupLabel: string;
  items: NavItemConfig[];
}

export interface RoleNavConfig {
  id: UserRole;
  displayName: string;
  workspaceName: string;
  landingPath: string;
  routePrefix: string;
  accentBadge: string;
  groups: NavGroupConfig[];
}

export const NAVIGATION_CONFIG: Record<UserRole, RoleNavConfig> = {
  student: {
    id: 'student',
    displayName: 'Student',
    workspaceName: 'Student Prep',
    landingPath: '/student/overview',
    routePrefix: '/student',
    accentBadge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    groups: [
      {
        groupLabel: 'Preparation',
        items: [
          { id: 'overview', label: 'Overview', path: '/student/overview', iconName: 'LayoutDashboard', permission: 'student:overview' },
          { id: 'ai-interview', label: 'AI Interview', path: '/student/ai-interview', iconName: 'Mic', permission: 'student:interview' },
          { id: 'coding-arena', label: 'Coding Arena', path: '/student/coding-arena', iconName: 'Code2', permission: 'student:coding' },
          { id: 'practice', label: 'Practice', path: '/student/practice', iconName: 'PlayCircle', permission: 'student:practice' },
          { id: 'company-prep', label: 'Company Preparation', path: '/student/company-prep', iconName: 'Building', permission: 'student:company_prep' }
        ]
      },
      {
        groupLabel: 'Growth & Profile',
        items: [
          { id: 'skills', label: 'My Skills', path: '/student/skills', iconName: 'Sparkles', permission: 'student:skills' },
          { id: 'roadmap', label: 'Learning Roadmap', path: '/student/roadmap', iconName: 'Map', permission: 'student:roadmap' },
          { id: 'history', label: 'Interview History', path: '/student/history', iconName: 'History', permission: 'student:history' },
          { id: 'passport', label: 'Placement Passport', path: '/student/passport', iconName: 'Award', permission: 'student:passport' }
        ]
      },
      {
        groupLabel: 'Preferences',
        items: [
          { id: 'settings', label: 'Settings', path: '/student/settings', iconName: 'Settings', permission: 'student:settings' }
        ]
      }
    ]
  },
  placement_officer: {
    id: 'placement_officer',
    displayName: 'Placement Officer',
    workspaceName: 'College Placement Cell',
    landingPath: '/college/overview',
    routePrefix: '/college',
    accentBadge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    groups: [
      {
        groupLabel: 'Campus Overview',
        items: [
          { id: 'overview', label: 'Overview', path: '/college/overview', iconName: 'LayoutDashboard', permission: 'college:overview' },
          { id: 'students', label: 'Students', path: '/college/students', iconName: 'Users', permission: 'college:students' },
          { id: 'departments', label: 'Departments', path: '/college/departments', iconName: 'Building2', permission: 'college:departments' },
          { id: 'batches', label: 'Batches', path: '/college/batches', iconName: 'Layers', permission: 'college:batches' }
        ]
      },
      {
        groupLabel: 'Placement Operations',
        items: [
          { id: 'assessments', label: 'Assessments', path: '/college/assessments', iconName: 'ClipboardCheck', permission: 'college:assessments' },
          { id: 'drives', label: 'Placement Drives', path: '/college/drives', iconName: 'Briefcase', permission: 'college:drives' },
          { id: 'question-bank', label: 'Question Bank', path: '/college/question-bank', iconName: 'BookOpen', permission: 'college:question_bank' },
          { id: 'faculty', label: 'Faculty Management', path: '/college/faculty', iconName: 'UserCheck', permission: 'college:faculty' }
        ]
      },
      {
        groupLabel: 'Intelligence & Admin',
        items: [
          { id: 'analytics', label: 'Analytics', path: '/college/analytics', iconName: 'BarChart3', permission: 'college:analytics' },
          { id: 'reports', label: 'Reports', path: '/college/reports', iconName: 'FileSpreadsheet', permission: 'college:reports' },
          { id: 'settings', label: 'Settings', path: '/college/settings', iconName: 'Settings', permission: 'college:settings' }
        ]
      }
    ]
  },
  mentor: {
    id: 'mentor',
    displayName: 'Mentor / Faculty',
    workspaceName: 'Faculty Evaluation',
    landingPath: '/mentor/overview',
    routePrefix: '/mentor',
    accentBadge: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    groups: [
      {
        groupLabel: 'Student Evaluation',
        items: [
          { id: 'overview', label: 'Overview', path: '/mentor/overview', iconName: 'LayoutDashboard', permission: 'mentor:overview' },
          { id: 'assigned-students', label: 'Assigned Students', path: '/mentor/assigned-students', iconName: 'Users', permission: 'mentor:students' },
          { id: 'assessments', label: 'Assessments', path: '/mentor/assessments', iconName: 'ClipboardList', permission: 'mentor:assessments' },
          { id: 'review-answers', label: 'Review Answers', path: '/mentor/review-answers', iconName: 'MessageSquare', permission: 'mentor:review_answers' }
        ]
      },
      {
        groupLabel: 'Curriculum & Feedback',
        items: [
          { id: 'question-bank', label: 'Question Bank', path: '/mentor/question-bank', iconName: 'BookOpen', permission: 'mentor:question_bank' },
          { id: 'rubrics', label: 'Rubric Management', path: '/mentor/rubrics', iconName: 'Sliders', permission: 'mentor:rubrics' },
          { id: 'feedback', label: 'Feedback', path: '/mentor/feedback', iconName: 'UserCheck', permission: 'mentor:feedback' },
          { id: 'progress-reports', label: 'Progress Reports', path: '/mentor/progress-reports', iconName: 'TrendingUp', permission: 'mentor:reports' }
        ]
      },
      {
        groupLabel: 'Preferences',
        items: [
          { id: 'settings', label: 'Settings', path: '/mentor/settings', iconName: 'Settings', permission: 'mentor:settings' }
        ]
      }
    ]
  },
  admin: {
    id: 'admin',
    displayName: 'Platform Administrator',
    workspaceName: 'Platform Control',
    landingPath: '/admin/overview',
    routePrefix: '/admin',
    accentBadge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    groups: [
      {
        groupLabel: 'Control Plane',
        items: [
          { id: 'overview', label: 'Platform Overview', path: '/admin/overview', iconName: 'Activity', permission: 'admin:overview' },
          { id: 'users', label: 'Users', path: '/admin/users', iconName: 'Users', permission: 'admin:users' },
          { id: 'colleges', label: 'Colleges', path: '/admin/colleges', iconName: 'GraduationCap', permission: 'admin:colleges' },
          { id: 'organizations', label: 'Organizations', path: '/admin/organizations', iconName: 'Building2', permission: 'admin:organizations' }
        ]
      },
      {
        groupLabel: 'AI & Integrations',
        items: [
          { id: 'ai-providers', label: 'AI Providers', path: '/admin/ai-providers', iconName: 'Cpu', permission: 'admin:ai_providers' },
          { id: 'models', label: 'Model Configuration', path: '/admin/models', iconName: 'Sliders', permission: 'admin:models' },
          { id: 'integrations', label: 'Integrations', path: '/admin/integrations', iconName: 'Plug', permission: 'admin:integrations' }
        ]
      },
      {
        groupLabel: 'Telemetry & Security',
        items: [
          { id: 'usage', label: 'Usage and Costs', path: '/admin/usage', iconName: 'DollarSign', permission: 'admin:usage' },
          { id: 'health', label: 'System Health', path: '/admin/health', iconName: 'Server', permission: 'admin:health' },
          { id: 'audit-logs', label: 'Audit Logs', path: '/admin/audit-logs', iconName: 'FileText', permission: 'admin:audit_logs' },
          { id: 'security', label: 'Security', path: '/admin/security', iconName: 'ShieldAlert', permission: 'admin:security' },
          { id: 'settings', label: 'Platform Settings', path: '/admin/settings', iconName: 'Settings', permission: 'admin:settings' }
        ]
      }
    ]
  }
};
