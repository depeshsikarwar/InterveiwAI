import {
  AuthSession,
  UserProfile,
  UserRole,
  PlacementPassport,
  InterviewSession,
  InterviewConfig,
  CodeExecutionResult,
  MentorEvaluation,
  AIProviderInfo
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

let authToken: string | null = typeof window !== 'undefined' ? localStorage.getItem('interview_os_token') : null;

export function getAuthToken(): string | null {
  return authToken;
}

export function setAuthToken(token: string | null) {
  authToken = token;
  if (typeof window !== 'undefined') {
    if (token) localStorage.setItem('interview_os_token', token);
    else localStorage.removeItem('interview_os_token');
  }
}

function getHeaders(isJson = true): HeadersInit {
  const headers: Record<string, string> = {};
  if (isJson) headers['Content-Type'] = 'application/json';
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  return headers;
}

// ==========================================
// MODULE 1: Auth & Multi-Role RBAC
// ==========================================
export async function loginUser(email: string, password: string): Promise<AuthSession> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ email, password })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Login failed');
  setAuthToken(json.data.token);
  return json.data;
}

export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  collegeName?: string;
  department?: string;
}): Promise<AuthSession> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(params)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Registration failed');
  setAuthToken(json.data.token);
  return json.data;
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Session expired');
  return json.data;
}

export async function switchWorkspaceRole(targetRole: UserRole): Promise<AuthSession> {
  const res = await fetch(`${API_BASE}/auth/switch-role`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ targetRole })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Role switch denied');
  setAuthToken(json.data.token);
  return json.data;
}

// ==========================================
// MODULE 2: Student Placement Passport
// ==========================================
export async function getStudentPassport(studentId: string): Promise<PlacementPassport> {
  const res = await fetch(`${API_BASE}/passport/${studentId}`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to fetch passport');
  return json.data;
}

export async function updateStudentPassport(studentId: string, updates: Partial<PlacementPassport>): Promise<PlacementPassport> {
  const res = await fetch(`${API_BASE}/passport/${studentId}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(updates)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to update passport');
  return json.data;
}

export async function uploadResumeToPassport(studentId: string, file: File): Promise<PlacementPassport> {
  const formData = new FormData();
  formData.append('resume', file);
  const res = await fetch(`${API_BASE}/passport/${studentId}/resume`, {
    method: 'POST',
    headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    body: formData
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to parse resume');
  return json.data;
}

// ==========================================
// MODULE 3: AI Voice Interview Room & Sandbox
// ==========================================
export async function startInterviewSession(params: {
  studentId?: string;
  studentName?: string;
  config: InterviewConfig;
}): Promise<InterviewSession> {
  const res = await fetch(`${API_BASE}/interview/start`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(params)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to start interview');
  return json.data;
}

export async function sendVoiceTurn(
  sessionId: string,
  userSpeechText: string
): Promise<{ session: InterviewSession; aiReply: string; nextStage?: string }> {
  const res = await fetch(`${API_BASE}/interview/${sessionId}/voice-turn`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ userSpeechText })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to process voice turn');
  return json.data;
}

export async function runCodeSandbox(
  language: string,
  code: string,
  testCases: any[]
): Promise<CodeExecutionResult> {
  const res = await fetch(`${API_BASE}/dsa/run`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ language, code, testCases })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Code execution failed');
  return json.data;
}

export async function getDSAProblems(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/dsa/problems`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to load DSA problems');
  return json.data;
}

export async function finishInterviewSession(
  sessionId: string,
  codeSubmission?: { language: string; code: string }
): Promise<InterviewSession> {
  const res = await fetch(`${API_BASE}/interview/${sessionId}/finish`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ codeSubmission })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to finish interview');
  return json.data;
}

// ==========================================
// MODULE 4: Placement Officer Suite
// ==========================================
export async function getPlacementAnalytics(): Promise<any> {
  const res = await fetch(`${API_BASE}/placement/analytics`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to load placement analytics');
  return json.data;
}

export async function importStudentsCSV(csvText: string): Promise<{ importedCount: number }> {
  const res = await fetch(`${API_BASE}/placement/import-csv`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ csvText })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to import CSV');
  return json.data;
}

export async function createBatchProgram(program: any): Promise<any> {
  const res = await fetch(`${API_BASE}/placement/programs`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(program)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to create program');
  return json.data;
}

export async function downloadPlacementCSV(): Promise<void> {
  const res = await fetch(`${API_BASE}/placement/export-csv`, { headers: getHeaders(false) });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Export failed');
  }
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'interview_os_batch_readiness.csv';
  a.click();
  window.URL.revokeObjectURL(url);
}

// ==========================================
// MODULE 5: Mentor Evaluation
// ==========================================
export async function getMentorStudents(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/mentor/students`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to load assigned students');
  return json.data;
}

export async function getMentorEvaluations(): Promise<MentorEvaluation[]> {
  const res = await fetch(`${API_BASE}/mentor/evaluations`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to load mentor evaluations');
  return json.data;
}

export async function submitMentorEvaluation(evaluation: Omit<MentorEvaluation, 'id' | 'reviewedAt'>): Promise<MentorEvaluation> {
  const res = await fetch(`${API_BASE}/mentor/evaluations`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(evaluation)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to submit evaluation');
  return json.data;
}

// ==========================================
// MODULE 6: Platform Admin Suite
// ==========================================
export async function getAdminOverview(): Promise<any> {
  const res = await fetch(`${API_BASE}/admin/overview`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to load admin overview');
  return json.data;
}

export async function getAIProviders(): Promise<AIProviderInfo[]> {
  const res = await fetch(`${API_BASE}/opensource/providers`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to load AI providers');
  return json.data;
}

// ==========================================
// MODULE 7: Persistent Role-Scoped Settings
// ==========================================
export async function fetchRoleSettings(): Promise<any> {
  const res = await fetch(`${API_BASE}/settings`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to load settings');
  return json.data;
}

export async function saveRoleSettings(payload: any): Promise<any> {
  const res = await fetch(`${API_BASE}/settings`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to save settings');
  return json.data;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const res = await fetch(`${API_BASE}/settings/password`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ currentPassword, newPassword })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Password change failed');
}

export async function fetchActiveSessions(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/settings/sessions`, { headers: getHeaders(false) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to load sessions');
  return json.data;
}

export async function revokeOtherUserSessions(): Promise<number> {
  const res = await fetch(`${API_BASE}/settings/sessions/revoke-others`, {
    method: 'POST',
    headers: getHeaders()
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to revoke sessions');
  return json.data.revokedCount;
}

export async function saveAdminProviderSecret(provider: 'gemini' | 'openai' | 'anthropic', apiKey: string): Promise<any> {
  const res = await fetch(`${API_BASE}/admin/settings/provider-key`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ provider, apiKey })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed to update provider key');
  return json.data;
}
