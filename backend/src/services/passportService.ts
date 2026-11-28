import {
  PlacementPassport,
  PassportSkill,
  PassportProject,
  PassportInternship
} from '../models/types.js';
import { parseResumeBuffer } from './resumeParser.js';

const passportsDb = new Map<string, PlacementPassport>();

const initialPassport: PlacementPassport = {
  id: 'pass_aarav_sharma',
  studentId: 'usr_student_1',
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@mitwpu.edu.in',
  college: 'MIT World Peace University',
  department: 'Computer Science & Engineering',
  degree: 'B.Tech in Computer Science',
  graduationYear: 2026,
  cgpa: 9.12,
  skills: [
    { name: 'C++', category: 'Languages', isVerified: true, source: 'assessment', score: 95 },
    { name: 'Python', category: 'Languages', isVerified: true, source: 'assessment', score: 90 },
    { name: 'JavaScript', category: 'Languages', isVerified: true, source: 'assessment', score: 88 },
    { name: 'TypeScript', category: 'Languages', isVerified: false, source: 'resume' },
    { name: 'React', category: 'Frameworks', isVerified: true, source: 'assessment', score: 86 },
    { name: 'Node.js', category: 'Frameworks', isVerified: true, source: 'assessment', score: 85 },
    { name: 'Express', category: 'Frameworks', isVerified: false, source: 'resume' },
    { name: 'PostgreSQL', category: 'Databases', isVerified: false, source: 'resume' },
    { name: 'MongoDB', category: 'Databases', isVerified: false, source: 'resume' },
    { name: 'Redis', category: 'Databases', isVerified: false, source: 'self_reported' },
    { name: 'Docker', category: 'Cloud', isVerified: false, source: 'resume' },
    { name: 'Data Structures & Algorithms', category: 'Core CS', isVerified: true, source: 'assessment', score: 94 },
    { name: 'Operating Systems', category: 'Core CS', isVerified: false, source: 'resume' },
    { name: 'System Design', category: 'Core CS', isVerified: false, source: 'self_reported' },
    { name: 'Technical Articulation', category: 'Soft Skills', isVerified: true, source: 'assessment', score: 91 }
  ],
  projects: [
    {
      id: 'proj_1',
      title: 'Distributed Real-Time Collaborative Canvas',
      description: 'Engineered an interactive vector canvas supporting 50+ concurrent users with sub-45ms state sync using WebSockets and operational transform algorithms.',
      technologies: ['React', 'Node.js', 'WebSockets', 'Redis'],
      githubUrl: 'https://github.com/aaravs/distributed-canvas',
      liveUrl: 'https://canvas-demo.mitwpu.edu',
      verifiedEvidence: 'Verified in Round 2 interview defense: Demonstrated knowledge of Redis pub/sub and concurrency conflict resolution.',
      isVerified: true
    },
    {
      id: 'proj_2',
      title: 'High-Throughput Algorithmic Trading Simulator',
      description: 'Designed an in-memory order matching engine processing 2,500 synthetic limit orders per second with mark-to-market position calculations.',
      technologies: ['Python', 'FastAPI', 'PostgreSQL', 'NumPy'],
      githubUrl: 'https://github.com/aaravs/order-matching-engine',
      isVerified: false
    }
  ],
  internships: [
    {
      id: 'int_1',
      company: 'TechVentures Labs',
      role: 'Software Engineering Intern',
      duration: 'June 2025 - August 2025 (3 mos)',
      summary: 'Optimized database indexing on PostgreSQL queries, cutting average API response latency by 34%. Built automated CI/CD pipeline triggers with GitHub Actions.',
      isVerified: true
    }
  ],
  certifications: [
    { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2025' },
    { name: 'Meta Front-End Developer Professional Certificate', issuer: 'Coursera / Meta', year: '2024' }
  ],
  links: {
    github: 'https://github.com/aaravs',
    linkedin: 'https://linkedin.com/in/aarav-sharma-cs',
    portfolio: 'https://aaravsharma.dev'
  },
  preferences: {
    targetCompanies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'],
    preferredRoles: ['Software Engineer', 'SDE-1 (Full Stack)', 'Backend Systems Engineer'],
    preferredLanguage: 'English',
    relocationPreference: 'Bangalore, Pune, Hyderabad, Remote'
  },
  readinessScore: 89,
  generatedInterviewQuestions: [
    'In your "Distributed Real-Time Collaborative Canvas", how did you handle network partition scenarios when two clients modified the exact same canvas coordinates simultaneously?',
    'Why did you choose Redis Pub/Sub instead of Kafka or RabbitMQ for distributing drawing event payloads across instances?',
    'At TechVentures Labs, you reduced PostgreSQL latency by 34%. Which specific query explain-plans did you analyze, and what indexes did you add?'
  ],
  updatedAt: new Date().toISOString()
};

passportsDb.set('usr_student_1', initialPassport);

export function getPassport(studentId: string): PlacementPassport {
  let passport = passportsDb.get(studentId);
  if (!passport) {
    passport = {
      id: 'pass_' + studentId,
      studentId,
      fullName: 'Student Candidate',
      email: `${studentId}@college.edu`,
      college: 'MIT World Peace University',
      department: 'Computer Science & Engineering',
      degree: 'B.Tech in Computer Science',
      graduationYear: 2026,
      cgpa: 8.5,
      skills: [
        { name: 'Python', category: 'Languages', isVerified: false, source: 'self_reported' },
        { name: 'JavaScript', category: 'Languages', isVerified: false, source: 'self_reported' },
        { name: 'React', category: 'Frameworks', isVerified: false, source: 'self_reported' },
        { name: 'Node.js', category: 'Frameworks', isVerified: false, source: 'self_reported' }
      ],
      projects: [],
      internships: [],
      certifications: [],
      links: {},
      preferences: {
        targetCompanies: ['Google', 'Amazon', 'TCS Digital'],
        preferredRoles: ['Software Engineer'],
        preferredLanguage: 'English',
        relocationPreference: 'Flexible'
      },
      readinessScore: 72,
      generatedInterviewQuestions: [],
      updatedAt: new Date().toISOString()
    };
    passportsDb.set(studentId, passport);
  }
  return passport;
}

export function updatePassport(studentId: string, updates: Partial<PlacementPassport>): PlacementPassport {
  const existing = getPassport(studentId);
  const updated: PlacementPassport = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString()
  };
  passportsDb.set(studentId, updated);
  return updated;
}

export function generateResumeQuestions(projects: PassportProject[], internships: PassportInternship[]): string[] {
  const questions: string[] = [];

  for (const proj of projects) {
    questions.push(
      `In your project "${proj.title}", what were the major architectural bottlenecks you encountered with ${proj.technologies.slice(0, 2).join(' and ')}, and how would this design hold up under 10x traffic?`
    );
  }

  for (const int of internships) {
    questions.push(
      `During your internship at ${int.company} as a ${int.role}, what was the most difficult engineering roadblock you faced, and how did you measure your impact?`
    );
  }

  if (questions.length === 0) {
    questions.push(
      'Walk me through the most technically complex software system you have built from scratch, and justify your tech stack selection.'
    );
  }

  return questions;
}

export async function processResumeToPassport(
  studentId: string,
  buffer: Buffer,
  filename?: string
): Promise<PlacementPassport> {
  const extracted = await parseResumeBuffer(buffer, filename);
  const passport = getPassport(studentId);

  const newSkills: PassportSkill[] = [];
  extracted.skills.languages.forEach(l => newSkills.push({ name: l, category: 'Languages', isVerified: false, source: 'resume' }));
  extracted.skills.frameworks.forEach(f => newSkills.push({ name: f, category: 'Frameworks', isVerified: false, source: 'resume' }));
  extracted.skills.databases.forEach(d => newSkills.push({ name: d, category: 'Databases', isVerified: false, source: 'resume' }));
  extracted.skills.tools.forEach(t => newSkills.push({ name: t, category: 'Cloud', isVerified: false, source: 'resume' }));

  const newProjects: PassportProject[] = extracted.projects.map((p, idx) => ({
    id: 'proj_' + (idx + 1),
    title: p.title,
    description: p.description,
    technologies: p.technologies,
    isVerified: false
  }));

  const generatedQuestions = generateResumeQuestions(newProjects, passport.internships);

  const updated: PlacementPassport = {
    ...passport,
    fullName: extracted.name || passport.fullName,
    email: extracted.email || passport.email,
    skills: newSkills.length > 0 ? newSkills : passport.skills,
    projects: newProjects.length > 0 ? newProjects : passport.projects,
    generatedInterviewQuestions: generatedQuestions,
    updatedAt: new Date().toISOString()
  };

  passportsDb.set(studentId, updated);
  return updated;
}

