import crypto from 'node:crypto';
import { UserRecord, UserProfile, UserRole, AuthSession } from '../models/types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'interview-os-production-secret-key-salt-98234';

const usersDb = new Map<string, UserRecord>();
const sessionsDb = new Map<string, AuthSession>();

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  student: [
    'student:overview',
    'student:interview',
    'student:coding',
    'student:practice',
    'student:company_prep',
    'student:skills',
    'student:roadmap',
    'student:history',
    'student:passport',
    'student:notifications',
    'student:settings'
  ],
  placement_officer: [
    'college:overview',
    'college:students',
    'college:departments',
    'college:batches',
    'college:assessments',
    'college:drives',
    'college:analytics',
    'college:reports',
    'college:question_bank',
    'college:faculty',
    'college:notifications',
    'college:settings'
  ],
  mentor: [
    'mentor:overview',
    'mentor:students',
    'mentor:assessments',
    'mentor:review_answers',
    'mentor:question_bank',
    'mentor:rubrics',
    'mentor:feedback',
    'mentor:reports',
    'mentor:notifications',
    'mentor:settings'
  ],
  admin: [
    'admin:overview',
    'admin:users',
    'admin:colleges',
    'admin:organizations',
    'admin:ai_providers',
    'admin:models',
    'admin:integrations',
    'admin:usage',
    'admin:health',
    'admin:audit_logs',
    'admin:security',
    'admin:settings'
  ]
};

export function getPermissionsForRole(role: UserRole): string[] {
  return ROLE_PERMISSIONS[role] || [];
}

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const chosenSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, chosenSalt, 100000, 64, 'sha512').toString('hex');
  return { hash, salt: chosenSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const derived = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derived, 'hex'));
}

export function generateToken(user: UserProfile): string {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    roles: user.roles,
    collegeId: user.collegeId,
    assignedStudentIds: user.assignedStudentIds || [],
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  return `${data}.${signature}`;
}

export function verifyToken(token: string): {
  userId: string;
  email: string;
  role: UserRole;
  roles: UserRole[];
  collegeId: string;
  assignedStudentIds: string[];
} | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [data, signature] = parts;
    const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
    if (signature !== expectedSig) return null;

    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'));
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function toProfile(user: UserRecord, activeRole?: UserRole): UserProfile {
  const effectiveRole = activeRole && user.roles.includes(activeRole) ? activeRole : user.role;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: effectiveRole,
    roles: user.roles,
    permissions: getPermissionsForRole(effectiveRole),
    collegeId: user.collegeId,
    collegeName: user.collegeName,
    department: user.department,
    graduationYear: user.graduationYear,
    assignedStudentIds: user.assignedStudentIds,
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt
  };
}

function seedUsers() {
  const initialAccounts: Array<{
    id: string;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    roles: UserRole[];
    collegeId: string;
    collegeName: string;
    department?: string;
    graduationYear?: number;
    assignedStudentIds?: string[];
  }> = [
    {
      id: 'usr_student_1',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@mitwpu.edu.in',
      password: 'Student@123',
      role: 'student',
      roles: ['student'],
      collegeId: 'mit-pune-engineering',
      collegeName: 'MIT World Peace University',
      department: 'Computer Science & Engineering',
      graduationYear: 2026
    },
    {
      id: 'usr_student_2',
      name: 'Ananya Deshmukh',
      email: 'ananya.d@mitwpu.edu.in',
      password: 'Student@123',
      role: 'student',
      roles: ['student'],
      collegeId: 'mit-pune-engineering',
      collegeName: 'MIT World Peace University',
      department: 'Computer Science & Engineering',
      graduationYear: 2026
    },
    {
      id: 'usr_tpo_1',
      name: 'Dr. Rajesh Deshmukh',
      email: 'tpo.head@mitwpu.edu.in',
      password: 'Placement@123',
      role: 'placement_officer',
      roles: ['placement_officer'],
      collegeId: 'mit-pune-engineering',
      collegeName: 'MIT World Peace University',
      department: 'Central Placement Directorate'
    },
    {
      id: 'usr_tpo_iitb',
      name: 'Dr. Kavita Rao',
      email: 'tpo.iitb@iitb.ac.in',
      password: 'Placement@123',
      role: 'placement_officer',
      roles: ['placement_officer'],
      collegeId: 'iit-bombay',
      collegeName: 'IIT Bombay Placement Cell',
      department: 'Placement Office'
    },
    {
      id: 'usr_mentor_1',
      name: 'Prof. Sunita Kulkarni',
      email: 'prof.deshmukh@mitwpu.edu.in',
      password: 'Mentor@123',
      role: 'mentor',
      // Multi-role user: Faculty Mentor AND Placement Officer!
      roles: ['mentor', 'placement_officer'],
      collegeId: 'mit-pune-engineering',
      collegeName: 'MIT World Peace University',
      department: 'Computer Science Faculty',
      assignedStudentIds: ['usr_student_1', 'std-101', 'std-102', 'std-103']
    },
    {
      id: 'usr_admin_1',
      name: 'INTERVIEW OS Platform Admin',
      email: 'admin@interviewos.org',
      password: 'Admin@123',
      role: 'admin',
      roles: ['admin'],
      collegeId: 'global-workspace',
      collegeName: 'INTERVIEW OS Open-Source Foundation'
    }
  ];

  for (const acc of initialAccounts) {
    const { hash, salt } = hashPassword(acc.password);
    const user: UserRecord = {
      id: acc.id,
      name: acc.name,
      email: acc.email.toLowerCase(),
      role: acc.role,
      roles: acc.roles,
      permissions: getPermissionsForRole(acc.role),
      collegeId: acc.collegeId,
      collegeName: acc.collegeName,
      department: acc.department,
      graduationYear: acc.graduationYear,
      assignedStudentIds: acc.assignedStudentIds,
      isEmailVerified: true,
      createdAt: new Date('2026-08-01').toISOString(),
      passwordHash: hash,
      salt
    };
    usersDb.set(acc.email.toLowerCase(), user);
  }
}

seedUsers();

export function authenticateUser(email: string, password: string): AuthSession {
  const user = usersDb.get(email.toLowerCase().trim());
  if (!user) {
    throw new Error('Invalid email or password credentials');
  }

  const isValid = verifyPassword(password, user.passwordHash, user.salt);
  if (!isValid) {
    throw new Error('Invalid email or password credentials');
  }

  const profile = toProfile(user, user.role);
  const token = generateToken(profile);
  const session: AuthSession = {
    token,
    user: profile,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  };

  sessionsDb.set(token, session);
  return session;
}

export function switchUserWorkspaceRole(userId: string, targetRole: UserRole): AuthSession {
  for (const user of usersDb.values()) {
    if (user.id === userId) {
      if (!user.roles.includes(targetRole)) {
        throw new Error(`Forbidden: Role '${targetRole}' is not authorized for this account.`);
      }
      user.role = targetRole;
      const profile = toProfile(user, targetRole);
      const token = generateToken(profile);
      const session: AuthSession = {
        token,
        user: profile,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };
      sessionsDb.set(token, session);
      return session;
    }
  }
  throw new Error('User not found');
}

export function registerUser(params: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  collegeId?: string;
  collegeName?: string;
  department?: string;
  graduationYear?: number;
}): AuthSession {
  const emailLower = params.email.toLowerCase().trim();
  if (usersDb.has(emailLower)) {
    throw new Error('Account with this email address already exists');
  }

  if (params.password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  // Never allow self-registration as platform admin
  const safeRole: UserRole = params.role === 'admin' ? 'student' : (params.role || 'student');

  const { hash, salt } = hashPassword(params.password);
  const userId = `usr_${safeRole}_${Date.now().toString(36)}`;
  const user: UserRecord = {
    id: userId,
    name: params.name.trim(),
    email: emailLower,
    role: safeRole,
    roles: [safeRole],
    permissions: getPermissionsForRole(safeRole),
    collegeId: params.collegeId || 'mit-pune-engineering',
    collegeName: params.collegeName || 'MIT World Peace University',
    department: params.department || 'Computer Science & Engineering',
    graduationYear: params.graduationYear || 2026,
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
    passwordHash: hash,
    salt
  };

  usersDb.set(emailLower, user);
  return authenticateUser(emailLower, params.password);
}

export function getUserById(userId: string, activeRole?: UserRole): UserProfile | null {
  for (const user of usersDb.values()) {
    if (user.id === userId) {
      return toProfile(user, activeRole);
    }
  }
  return null;
}

export function getAllUsersSafe(): UserProfile[] {
  return Array.from(usersDb.values()).map(u => toProfile(u));
}

export function updateUserProfile(userId: string, updates: Partial<UserProfile>): UserProfile {
  for (const user of usersDb.values()) {
    if (user.id === userId) {
      if (updates.name) user.name = updates.name;
      if (updates.department) user.department = updates.department;
      if (updates.graduationYear) user.graduationYear = updates.graduationYear;
      return toProfile(user);
    }
  }
  throw new Error('User not found');
}

export function changeUserPassword(userId: string, currentPassword: string, newPassword: string): void {
  if (!newPassword || newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters');
  }
  for (const user of usersDb.values()) {
    if (user.id === userId) {
      if (!verifyPassword(currentPassword, user.passwordHash, user.salt)) {
        throw new Error('Current password is incorrect');
      }
      const { hash, salt } = hashPassword(newPassword);
      user.passwordHash = hash;
      user.salt = salt;
      return;
    }
  }
  throw new Error('User not found');
}

export function getActiveSessionsForUser(userId: string): Array<{ tokenPreview: string; role: UserRole; expiresAt: string }> {
  const list: Array<{ tokenPreview: string; role: UserRole; expiresAt: string }> = [];
  for (const [tok, sess] of sessionsDb.entries()) {
    if (sess.user.id === userId) {
      list.push({
        tokenPreview: tok.slice(0, 12) + '...',
        role: sess.user.role,
        expiresAt: sess.expiresAt
      });
    }
  }
  return list;
}

export function revokeOtherSessions(userId: string, currentToken: string): number {
  let removed = 0;
  for (const [tok, sess] of sessionsDb.entries()) {
    if (sess.user.id === userId && tok !== currentToken) {
      sessionsDb.delete(tok);
      removed += 1;
    }
  }
  return removed;
}
