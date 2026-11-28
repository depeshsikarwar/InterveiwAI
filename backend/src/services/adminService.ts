import { AuditLogEntry } from '../models/types.js';
import { getAllUsersSafe } from './authService.js';
import { getAIProviders } from './placementAnalytics.js';

const auditLogs: AuditLogEntry[] = [
  {
    id: 'aud_1',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    actorId: 'usr_tpo_1',
    actorEmail: 'tpo.head@mitwpu.edu.in',
    actorRole: 'placement_officer',
    action: 'EXPORT_BATCH_REPORT',
    resource: '/api/placement/export-csv',
    status: 'ALLOWED',
    detail: 'Exported MITWPU-2026 batch readiness CSV'
  },
  {
    id: 'aud_2',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    actorId: 'usr_mentor_1',
    actorEmail: 'prof.deshmukh@mitwpu.edu.in',
    actorRole: 'mentor',
    action: 'SUBMIT_EVALUATION',
    resource: '/api/mentor/evaluations',
    status: 'ALLOWED',
    detail: 'Calibrated AI concordance for Aarav Sharma'
  }
];

let totalAiRequests = 14820;
let totalTokensConsumed = 4820500;
let failedRequestsCount = 14;

export function recordAuditEvent(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) {
  auditLogs.unshift({
    ...entry,
    id: 'aud_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    timestamp: new Date().toISOString()
  });
  if (auditLogs.length > 200) auditLogs.pop();
}

export function incrementAiMetrics(tokens = 650) {
  totalAiRequests += 1;
  totalTokensConsumed += tokens;
}

export function getAdminPlatformOverview() {
  const users = getAllUsersSafe();
  const providers = getAIProviders();

  const colleges = [
    { id: 'mit-pune-engineering', name: 'MIT World Peace University', code: 'MITWPU-2026', activeStudents: 842, status: 'Healthy', plan: 'Institutional Unlimited' },
    { id: 'iit-bombay', name: 'IIT Bombay Placement Cell', code: 'IITB-2026', activeStudents: 1120, status: 'Healthy', plan: 'Enterprise' },
    { id: 'vjti-mumbai', name: 'VJTI Mumbai', code: 'VJTI-2026', activeStudents: 410, status: 'Pilot', plan: 'Pilot Edition' }
  ];

  const organizations = [
    { id: 'org_1', name: 'MIT WPU Placement Directorate', type: 'University', members: 14, status: 'Active' },
    { id: 'org_2', name: 'IITB Training & Placement', type: 'University', members: 22, status: 'Active' },
    { id: 'org_3', name: 'INTERVIEW OS Open-Source Maintainers', type: 'Open Source', members: 8, status: 'Active' }
  ];

  const securityEvents = auditLogs.filter(a => a.status === 'DENIED');

  return {
    metrics: {
      totalUsers: users.length,
      activeOrganizations: organizations.length,
      registeredColleges: colleges.length,
      aiRequestsCount: totalAiRequests,
      tokenConsumption: totalTokensConsumed,
      failedRequestsCount,
      storageUsageMb: 412.8,
      uptimePercent: 99.98,
      securityEventsCount: securityEvents.length
    },
    users,
    colleges,
    organizations,
    providers,
    auditLogs: auditLogs.slice(0, 30),
    securityEvents: securityEvents.slice(0, 15),
    infrastructureHealth: [
      { service: 'Auth & RBAC Gateway', status: 'Operational', latencyMs: 12 },
      { service: 'Voice Interview State Engine', status: 'Operational', latencyMs: 28 },
      { service: 'Judge0 Code Execution Sandbox', status: 'Operational', latencyMs: 44 },
      { service: 'Answer Correction Pipeline', status: 'Operational', latencyMs: 19 }
    ]
  };
}
