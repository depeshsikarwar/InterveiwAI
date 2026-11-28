import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { UserRole } from './models/types.js';
import {
  authenticateUser,
  registerUser,
  verifyToken,
  getUserById,
  switchUserWorkspaceRole,
  changeUserPassword,
  getActiveSessionsForUser,
  revokeOtherSessions
} from './services/authService.js';
import {
  getRoleScopedSettings,
  updateStudentSettings,
  updatePlacementOfficerSettings,
  updateMentorSettings,
  updateAdminSettings,
  updateProviderSecret
} from './services/settingsService.js';
import {
  getPassport,
  updatePassport,
  processResumeToPassport
} from './services/passportService.js';
import { parseResumeBuffer, parseResumeText } from './services/resumeParser.js';
import { DSA_PROBLEMS } from './data/seedData.js';
import { executeCodeSandbox } from './services/codeSandbox.js';
import {
  createInterviewSession,
  getSession,
  processUserVoiceTurn,
  finishInterview
} from './services/voiceInterviewer.js';
import {
  getCollegeAnalytics,
  importStudentsFromCSV,
  createBatchProgram,
  createCustomRubric,
  getMentorEvaluations,
  submitMentorEvaluation,
  getAIProviders,
  registerStudentInterviewResult,
  exportBatchCSV
} from './services/placementAnalytics.js';
import {
  getAdminPlatformOverview,
  recordAuditEvent,
  incrementAiMetrics
} from './services/adminService.js';

dotenv.config();

export const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

export interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string;
    email: string;
    role: UserRole;
    roles: UserRole[];
    collegeId: string;
    assignedStudentIds: string[];
  };
}

function attachAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    const payload = verifyToken(token);
    if (payload) {
      req.auth = payload;
    }
  }
  next();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.auth) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

function requireRole(roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return res.status(401).json({ error: 'Authentication required for this endpoint' });
    }
    if (!roles.includes(req.auth.role)) {
      recordAuditEvent({
        actorId: req.auth.userId,
        actorEmail: req.auth.email,
        actorRole: req.auth.role,
        action: 'UNAUTHORIZED_ACCESS',
        resource: req.originalUrl,
        status: 'DENIED',
        detail: `Required roles: ${roles.join(', ')}`
      });
      return res.status(403).json({ error: `Forbidden: Requires role ${roles.join(' or ')}` });
    }
    next();
  };
}

function canAccessStudentResource(req: AuthenticatedRequest, targetStudentId: string): boolean {
  if (!req.auth) return false;
  if (req.auth.role === 'student') {
    return req.auth.userId === targetStudentId;
  }
  if (req.auth.role === 'mentor') {
    return (req.auth.assignedStudentIds || []).includes(targetStudentId);
  }
  if (req.auth.role === 'placement_officer') {
    // Placement officer can view students in their college
    const passport = getPassport(targetStudentId);
    return !passport || passport.college.toLowerCase().includes('mit') === (req.auth.collegeId === 'mit-pune-engineering');
  }
  return false; // Platform admin does not access private student content unnecessarily
}

app.use(attachAuth);



app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'INTERVIEW OS Core Engine',
    version: '2.1.0',
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// MODULE 1: Authentication & Multi-Role RBAC
// ==========================================
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const session = authenticateUser(email, password);
    recordAuditEvent({
      actorId: session.user.id,
      actorEmail: session.user.email,
      actorRole: session.user.role,
      action: 'LOGIN',
      resource: '/api/auth/login',
      status: 'ALLOWED'
    });
    res.json({ success: true, data: session });
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, role, collegeName, department, graduationYear } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    const session = registerUser({
      name,
      email,
      password,
      role: role || 'student',
      collegeName,
      department,
      graduationYear
    });
    res.status(201).json({ success: true, data: session });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const user = getUserById(req.auth!.userId, req.auth!.role);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ success: true, data: user });
});

app.post('/api/auth/switch-role', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const { targetRole } = req.body;
    if (!targetRole) {
      return res.status(400).json({ error: 'targetRole is required' });
    }
    const updatedSession = switchUserWorkspaceRole(req.auth!.userId, targetRole);
    recordAuditEvent({
      actorId: req.auth!.userId,
      actorEmail: req.auth!.email,
      actorRole: targetRole,
      action: 'SWITCH_WORKSPACE',
      resource: '/api/auth/switch-role',
      status: 'ALLOWED',
      detail: `Switched workspace to ${targetRole}`
    });
    res.json({ success: true, data: updatedSession });
  } catch (err: any) {
    recordAuditEvent({
      actorId: req.auth!.userId,
      actorEmail: req.auth!.email,
      actorRole: req.auth!.role,
      action: 'SWITCH_WORKSPACE',
      resource: '/api/auth/switch-role',
      status: 'DENIED',
      detail: err.message
    });
    res.status(403).json({ error: err.message });
  }
});

// ==========================================
// MODULE 2: Student Placement Passport
// ==========================================
app.get('/api/passport/:studentId', requireAuth, (req: AuthenticatedRequest, res) => {
  if (!canAccessStudentResource(req, req.params.studentId)) {
    return res.status(403).json({ error: 'Forbidden: IDOR protection blocked access to student passport' });
  }
  const passport = getPassport(req.params.studentId);
  res.json({ success: true, data: passport });
});

app.put('/api/passport/:studentId', requireAuth, (req: AuthenticatedRequest, res) => {
  if (!canAccessStudentResource(req, req.params.studentId)) {
    return res.status(403).json({ error: 'Forbidden: Cannot modify another student passport' });
  }
  const updated = updatePassport(req.params.studentId, req.body);
  res.json({ success: true, data: updated });
});

app.post('/api/passport/:studentId/resume', requireAuth, upload.single('resume'), async (req: AuthenticatedRequest, res) => {
  try {
    if (!canAccessStudentResource(req, req.params.studentId)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    if (req.file) {
      const updated = await processResumeToPassport(req.params.studentId, req.file.buffer, req.file.originalname);
      return res.json({ success: true, data: updated });
    } else if (req.body.resumeText) {
      const updated = await processResumeToPassport(req.params.studentId, Buffer.from(req.body.resumeText, 'utf-8'), 'pasted_resume.txt');
      return res.json({ success: true, data: updated });
    } else {
      return res.status(400).json({ error: 'Resume file or text is required' });
    }
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to process resume into passport: ' + err.message });
  }
});

app.post('/api/resume/parse', requireAuth, upload.single('resume'), async (req, res) => {
  try {
    if (req.file) {
      const parsed = await parseResumeBuffer(req.file.buffer, req.file.originalname);
      return res.json({ success: true, data: parsed });
    } else if (req.body.resumeText) {
      const parsed = parseResumeText(req.body.resumeText);
      return res.json({ success: true, data: parsed });
    } else {
      return res.status(400).json({ error: 'Please upload a PDF/DOCX resume or provide resume text' });
    }
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to parse resume: ' + err.message });
  }
});

// ==========================================
// MODULE 3: Student AI Voice Interview & Sandbox
// ==========================================
app.get('/api/dsa/problems', requireAuth, (req, res) => {
  res.json({ success: true, data: DSA_PROBLEMS });
});

app.post('/api/dsa/run', requireAuth, async (req, res) => {
  try {
    const { language, code, testCases } = req.body;
    if (!code || !language) {
      return res.status(400).json({ error: 'Language and code are required' });
    }
    const results = await executeCodeSandbox(language, code, testCases || []);
    res.json({ success: true, data: results });
  } catch (err: any) {
    res.status(500).json({ error: 'Code execution error: ' + err.message });
  }
});

app.post('/api/interview/start', requireAuth, requireRole(['student', 'mentor', 'placement_officer']), (req: AuthenticatedRequest, res) => {
  try {
    const { studentName, config } = req.body;
    incrementAiMetrics(450);
    const session = createInterviewSession({
      studentId: req.auth!.userId,
      studentName: studentName || req.auth!.email.split('@')[0],
      collegeId: req.auth!.collegeId,
      config: config || {
        targetCompany: 'Google',
        jobRole: 'Software Engineer',
        interviewType: 'MIXED_PLACEMENT',
        difficulty: 'Medium',
        durationMinutes: 30,
        language: 'English',
        questionCount: 3,
        topics: ['Algorithms', 'System Design', 'Behavioral']
      }
    });
    res.json({ success: true, data: session });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create interview session: ' + err.message });
  }
});

app.get('/api/interview/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const session = getSession(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  if (!canAccessStudentResource(req, session.studentId)) {
    return res.status(403).json({ error: 'Forbidden: IDOR protection blocked access' });
  }
  res.json({ success: true, data: session });
});

app.post('/api/interview/:id/voice-turn', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const session = getSession(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (!canAccessStudentResource(req, session.studentId)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const { userSpeechText } = req.body;
    if (!userSpeechText) {
      return res.status(400).json({ error: 'Speech text is required' });
    }
    incrementAiMetrics(320);
    const result = await processUserVoiceTurn(req.params.id, userSpeechText);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ error: 'Voice processing error: ' + err.message });
  }
});

app.post('/api/interview/:id/finish', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const existing = getSession(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Session not found' });
    if (!canAccessStudentResource(req, existing.studentId)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { codeSubmission } = req.body;
    incrementAiMetrics(890);
    const session = await finishInterview(req.params.id, codeSubmission);

    if (session.scorecard) {
      registerStudentInterviewResult({
        name: session.studentName,
        collegeId: session.collegeId,
        targetCompany: session.config.targetCompany,
        targetRole: session.config.jobRole,
        score: session.scorecard.overallScore,
        dsaScore: session.scorecard.rubricBreakdown.dsaAlgorithmicEfficiency.score,
        hrScore: session.scorecard.rubricBreakdown.hrCompetence.score,
        clarityScore: session.scorecard.clarityScore
      });
    }

    res.json({ success: true, data: session });
  } catch (err: any) {
    res.status(500).json({ error: 'Finish interview error: ' + err.message });
  }
});

// ==========================================
// MODULE 4: College Placement Officer Suite
// ==========================================
app.get('/api/placement/analytics', requireAuth, requireRole(['placement_officer']), (req: AuthenticatedRequest, res) => {
  try {
    const requestedCollegeId = (req.query.collegeId as string) || req.auth!.collegeId;
    if (requestedCollegeId !== req.auth!.collegeId) {
      return res.status(403).json({ error: 'Forbidden: Placement officers cannot access another college workspace' });
    }
    const analytics = getCollegeAnalytics(req.auth!.collegeId);
    res.json({ success: true, data: analytics });
  } catch (err: any) {
    res.status(500).json({ error: 'Placement analytics error: ' + err.message });
  }
});

app.post('/api/placement/import-csv', requireAuth, requireRole(['placement_officer']), (req: AuthenticatedRequest, res) => {
  try {
    const { csvText } = req.body;
    if (!csvText) return res.status(400).json({ error: 'csvText is required' });
    const result = importStudentsFromCSV(csvText, req.auth!.collegeId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/placement/programs', requireAuth, requireRole(['placement_officer']), (req: AuthenticatedRequest, res) => {
  try {
    const program = createBatchProgram({
      collegeId: req.auth!.collegeId,
      ...req.body
    });
    res.status(201).json({ success: true, data: program });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/placement/rubrics', requireAuth, requireRole(['placement_officer', 'mentor']), (req: AuthenticatedRequest, res) => {
  try {
    const rubric = createCustomRubric({
      collegeId: req.auth!.collegeId,
      ...req.body
    });
    res.status(201).json({ success: true, data: rubric });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/placement/export-csv', requireAuth, requireRole(['placement_officer']), (req: AuthenticatedRequest, res) => {
  try {
    const requestedCollegeId = (req.query.collegeId as string) || req.auth!.collegeId;
    if (requestedCollegeId !== req.auth!.collegeId) {
      return res.status(403).json({ error: 'Forbidden: Cross-college export denied' });
    }
    const csvData = exportBatchCSV(req.auth!.collegeId);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="interview_os_batch_readiness.csv"');
    res.send(csvData);
  } catch (err: any) {
    res.status(500).json({ error: 'CSV export error: ' + err.message });
  }
});

// ==========================================
// MODULE 5: Mentor & Faculty Evaluation
// ==========================================
app.get('/api/mentor/students', requireAuth, requireRole(['mentor']), (req: AuthenticatedRequest, res) => {
  const analytics = getCollegeAnalytics(req.auth!.collegeId);
  const assignedIds = req.auth!.assignedStudentIds || [];
  const assignedStudents = analytics.students.filter(s => assignedIds.includes(s.id));
  res.json({ success: true, data: assignedStudents });
});

app.get('/api/mentor/evaluations', requireAuth, requireRole(['mentor']), (req: AuthenticatedRequest, res) => {
  res.json({ success: true, data: getMentorEvaluations() });
});

app.post('/api/mentor/evaluations', requireAuth, requireRole(['mentor']), (req: AuthenticatedRequest, res) => {
  try {
    const created = submitMentorEvaluation({
      ...req.body,
      mentorId: req.auth!.userId
    });
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// MODULE 6: Platform Administrator Suite
// ==========================================
app.get('/api/admin/overview', requireAuth, requireRole(['admin']), (req: AuthenticatedRequest, res) => {
  res.json({ success: true, data: getAdminPlatformOverview() });
});

app.get('/api/opensource/providers', requireAuth, requireRole(['admin']), (req, res) => {
  res.json({ success: true, data: getAIProviders() });
});

// ==========================================
// MODULE 7: Persistent Role-Scoped Settings
// ==========================================
app.get('/api/settings', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const data = getRoleScopedSettings(req.auth!.userId, req.auth!.role);
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/settings', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const { userId, role, collegeId } = req.auth!;
    if (role === 'student') {
      const updated = updateStudentSettings(userId, req.body);
      return res.json({ success: true, data: { role, ...updated } });
    }
    if (role === 'placement_officer') {
      const user = getUserById(userId, role);
      const settings = updatePlacementOfficerSettings(collegeId, user?.collegeName || 'College', req.body);
      return res.json({ success: true, data: { role, profile: user, settings } });
    }
    if (role === 'mentor') {
      const updated = updateMentorSettings(userId, req.body);
      return res.json({ success: true, data: { role, ...updated } });
    }
    if (role === 'admin') {
      const settings = updateAdminSettings(req.body);
      const user = getUserById(userId, role);
      return res.json({ success: true, data: { role, profile: user, settings } });
    }
    res.status(403).json({ error: 'Unsupported role' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/settings/password', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new passwords are required' });
    }
    changeUserPassword(req.auth!.userId, currentPassword, newPassword);
    res.json({ success: true, message: 'Password updated securely' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/settings/sessions', requireAuth, (req: AuthenticatedRequest, res) => {
  const sessions = getActiveSessionsForUser(req.auth!.userId);
  res.json({ success: true, data: sessions });
});

app.post('/api/settings/sessions/revoke-others', requireAuth, (req: AuthenticatedRequest, res) => {
  const currentToken = (req.headers.authorization || '').replace('Bearer ', '');
  const revoked = revokeOtherSessions(req.auth!.userId, currentToken);
  res.json({ success: true, data: { revokedCount: revoked } });
});

app.post('/api/admin/settings/provider-key', requireAuth, requireRole(['admin']), (req: AuthenticatedRequest, res) => {
  try {
    const { provider, apiKey } = req.body;
    if (!['gemini', 'openai', 'anthropic'].includes(provider)) {
      return res.status(400).json({ error: 'Invalid provider' });
    }
    const settings = updateProviderSecret(provider, apiKey);
    recordAuditEvent({
      actorId: req.auth!.userId,
      actorEmail: req.auth!.email,
      actorRole: req.auth!.role,
      action: 'UPDATE_PROVIDER_SECRET',
      resource: `/api/admin/settings/provider-key/${provider}`,
      status: 'ALLOWED',
      detail: `Updated encrypted key for ${provider}`
    });
    res.json({ success: true, data: settings });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 INTERVIEW OS Backend running on http://localhost:${PORT}`);
  });
}
