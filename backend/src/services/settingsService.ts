import { UserRole } from '../models/types.js';
import { getUserById, updateUserProfile } from './authService.js';
import { updatePassport } from './passportService.js';

export interface StudentSettings {
  theme: 'dark' | 'light' | 'system';
  preferredLanguage: 'English' | 'Hindi' | 'Hinglish';
  defaultDurationMinutes: 15 | 30 | 45;
  preferredDifficulty: 'Easy' | 'Medium' | 'Hard';
  voiceEnabled: boolean;
  practiceMode: 'guided' | 'timed';
  emailNotifications: boolean;
  practiceReminders: boolean;
  assessmentNotifications: boolean;
  audioRecordingConsent: boolean;
  retentionDays: 30 | 90 | 365;
  transcriptVisibility: 'private' | 'mentors_and_tpo';
}

export interface PlacementOfficerSettings {
  collegeName: string;
  collegeCode: string;
  defaultPassThreshold: number;
  allowCsvAutoEnroll: boolean;
  driveAlerts: boolean;
  weeklyDigest: boolean;
  requireStudentConsentForExport: boolean;
  anonymizeExternalReports: boolean;
}

export interface MentorSettings {
  assignedDepartments: string[];
  newSubmissionAlert: boolean;
  studentAtRiskAlert: boolean;
  showAiScoreBeforeHumanReview: boolean;
  defaultFeedbackTone: 'constructive' | 'direct';
}

export interface AdminSettings {
  platformName: string;
  allowSelfRegistration: boolean;
  maintenanceMode: boolean;
  defaultProvider: 'deterministic-core' | 'gemini' | 'openai' | 'ollama';
  defaultModel: string;
  maxRequestsPerMinute: number;
  monthlyTokenCapMillions: number;
  maxUploadSizeMb: number;
  auditRetentionDays: number;
  enforceStrictIdor: boolean;
  providerKeysConfigured: {
    gemini: boolean;
    openai: boolean;
    anthropic: boolean;
  };
}

const studentSettingsStore = new Map<string, StudentSettings>();
const collegeSettingsStore = new Map<string, PlacementOfficerSettings>();
const mentorSettingsStore = new Map<string, MentorSettings>();

// Provider keys stored strictly server-side, never returned in GET responses
const serverSecrets = new Map<string, string>();

let adminSettingsStore: AdminSettings = {
  platformName: 'INTERVIEW OS',
  allowSelfRegistration: true,
  maintenanceMode: false,
  defaultProvider: 'deterministic-core',
  defaultModel: 'interview-os-rubric-v2',
  maxRequestsPerMinute: 120,
  monthlyTokenCapMillions: 50,
  maxUploadSizeMb: 10,
  auditRetentionDays: 365,
  enforceStrictIdor: true,
  providerKeysConfigured: {
    gemini: Boolean(process.env.GEMINI_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY),
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY)
  }
};

export function getStudentSettings(userId: string): StudentSettings {
  let s = studentSettingsStore.get(userId);
  if (!s) {
    s = {
      theme: 'dark',
      preferredLanguage: 'English',
      defaultDurationMinutes: 30,
      preferredDifficulty: 'Medium',
      voiceEnabled: true,
      practiceMode: 'guided',
      emailNotifications: true,
      practiceReminders: true,
      assessmentNotifications: true,
      audioRecordingConsent: true,
      retentionDays: 90,
      transcriptVisibility: 'mentors_and_tpo'
    };
    studentSettingsStore.set(userId, s);
  }
  return s;
}

export function updateStudentSettings(
  userId: string,
  updates: Partial<StudentSettings> & { name?: string; department?: string; graduationYear?: number }
): { profile: any; settings: StudentSettings } {
  const current = getStudentSettings(userId);
  const next: StudentSettings = {
    ...current,
    ...(updates.theme ? { theme: updates.theme } : {}),
    ...(updates.preferredLanguage ? { preferredLanguage: updates.preferredLanguage } : {}),
    ...(updates.defaultDurationMinutes ? { defaultDurationMinutes: Number(updates.defaultDurationMinutes) as any } : {}),
    ...(updates.preferredDifficulty ? { preferredDifficulty: updates.preferredDifficulty } : {}),
    ...(typeof updates.voiceEnabled === 'boolean' ? { voiceEnabled: updates.voiceEnabled } : {}),
    ...(updates.practiceMode ? { practiceMode: updates.practiceMode } : {}),
    ...(typeof updates.emailNotifications === 'boolean' ? { emailNotifications: updates.emailNotifications } : {}),
    ...(typeof updates.practiceReminders === 'boolean' ? { practiceReminders: updates.practiceReminders } : {}),
    ...(typeof updates.assessmentNotifications === 'boolean' ? { assessmentNotifications: updates.assessmentNotifications } : {}),
    ...(typeof updates.audioRecordingConsent === 'boolean' ? { audioRecordingConsent: updates.audioRecordingConsent } : {}),
    ...(updates.retentionDays ? { retentionDays: Number(updates.retentionDays) as any } : {}),
    ...(updates.transcriptVisibility ? { transcriptVisibility: updates.transcriptVisibility } : {})
  };
  studentSettingsStore.set(userId, next);

  // Sync profile fields & Placement Passport language preference
  const profile = updateUserProfile(userId, {
    name: updates.name,
    department: updates.department,
    graduationYear: updates.graduationYear
  });

  if (updates.preferredLanguage) {
    updatePassport(userId, {
      fullName: profile.name,
      preferences: {
        targetCompanies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'],
        preferredRoles: ['Software Engineer', 'SDE-1 (Full Stack)'],
        preferredLanguage: updates.preferredLanguage,
        relocationPreference: 'Flexible'
      }
    });
  }

  return { profile, settings: next };
}

export function getPlacementOfficerSettings(collegeId: string, collegeName: string): PlacementOfficerSettings {
  let s = collegeSettingsStore.get(collegeId);
  if (!s) {
    s = {
      collegeName,
      collegeCode: collegeId === 'iit-bombay' ? 'IITB-2026' : 'MITWPU-2026',
      defaultPassThreshold: 70,
      allowCsvAutoEnroll: true,
      driveAlerts: true,
      weeklyDigest: true,
      requireStudentConsentForExport: true,
      anonymizeExternalReports: false
    };
    collegeSettingsStore.set(collegeId, s);
  }
  return s;
}

export function updatePlacementOfficerSettings(
  collegeId: string,
  collegeName: string,
  updates: Partial<PlacementOfficerSettings>
): PlacementOfficerSettings {
  const current = getPlacementOfficerSettings(collegeId, collegeName);
  if (updates.defaultPassThreshold !== undefined && (updates.defaultPassThreshold < 40 || updates.defaultPassThreshold > 95)) {
    throw new Error('Default pass threshold must be between 40% and 95%');
  }
  const next = { ...current, ...updates };
  collegeSettingsStore.set(collegeId, next);
  return next;
}

export function getMentorSettings(userId: string): MentorSettings {
  let s = mentorSettingsStore.get(userId);
  if (!s) {
    s = {
      assignedDepartments: ['Computer Science & Engineering', 'Information Technology'],
      newSubmissionAlert: true,
      studentAtRiskAlert: true,
      showAiScoreBeforeHumanReview: true,
      defaultFeedbackTone: 'constructive'
    };
    mentorSettingsStore.set(userId, s);
  }
  return s;
}

export function updateMentorSettings(
  userId: string,
  updates: Partial<MentorSettings> & { name?: string; department?: string }
): { profile: any; settings: MentorSettings } {
  const current = getMentorSettings(userId);
  const next: MentorSettings = {
    ...current,
    ...(updates.assignedDepartments ? { assignedDepartments: updates.assignedDepartments } : {}),
    ...(typeof updates.newSubmissionAlert === 'boolean' ? { newSubmissionAlert: updates.newSubmissionAlert } : {}),
    ...(typeof updates.studentAtRiskAlert === 'boolean' ? { studentAtRiskAlert: updates.studentAtRiskAlert } : {}),
    ...(typeof updates.showAiScoreBeforeHumanReview === 'boolean' ? { showAiScoreBeforeHumanReview: updates.showAiScoreBeforeHumanReview } : {}),
    ...(updates.defaultFeedbackTone ? { defaultFeedbackTone: updates.defaultFeedbackTone } : {})
  };
  mentorSettingsStore.set(userId, next);
  const profile = updateUserProfile(userId, { name: updates.name, department: updates.department });
  return { profile, settings: next };
}

export function getAdminSettings(): AdminSettings {
  return {
    ...adminSettingsStore,
    providerKeysConfigured: {
      gemini: Boolean(process.env.GEMINI_API_KEY || serverSecrets.get('gemini')),
      openai: Boolean(process.env.OPENAI_API_KEY || serverSecrets.get('openai')),
      anthropic: Boolean(process.env.ANTHROPIC_API_KEY || serverSecrets.get('anthropic'))
    }
  };
}

export function updateAdminSettings(updates: Partial<AdminSettings>): AdminSettings {
  if (updates.maxRequestsPerMinute !== undefined && updates.maxRequestsPerMinute < 10) {
    throw new Error('Rate limit must be at least 10 requests/minute');
  }
  adminSettingsStore = {
    ...adminSettingsStore,
    ...updates,
    providerKeysConfigured: adminSettingsStore.providerKeysConfigured
  };
  return getAdminSettings();
}

export function updateProviderSecret(provider: 'gemini' | 'openai' | 'anthropic', apiKey: string): AdminSettings {
  if (!apiKey || apiKey.trim().length < 12) {
    throw new Error('API key must be at least 12 characters');
  }
  serverSecrets.set(provider, apiKey.trim());
  return getAdminSettings();
}

export function getRoleScopedSettings(userId: string, role: UserRole) {
  const user = getUserById(userId, role);
  if (!user) throw new Error('User not found');

  switch (role) {
    case 'student':
      return { role, profile: user, settings: getStudentSettings(userId) };
    case 'placement_officer':
      return { role, profile: user, settings: getPlacementOfficerSettings(user.collegeId, user.collegeName) };
    case 'mentor':
      return { role, profile: user, settings: getMentorSettings(userId) };
    case 'admin':
      return { role, profile: user, settings: getAdminSettings() };
  }
}
