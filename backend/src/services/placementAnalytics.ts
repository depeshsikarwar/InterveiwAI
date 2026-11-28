import { SEED_STUDENTS } from '../data/seedData.js';
import {
  StudentRecord,
  CollegeWorkspace,
  BatchProgram,
  CustomRubric,
  BatchSkillGap,
  MentorEvaluation,
  AIProviderInfo
} from '../models/types.js';

let studentDatabase: StudentRecord[] = [...SEED_STUDENTS];

let collegeWorkspace: CollegeWorkspace = {
  id: 'mit-pune-engineering',
  name: 'MIT World Peace University (Placement Cell)',
  code: 'MITWPU-2026',
  licenseType: 'Institutional Unlimited',
  totalLicensedSeats: 1200,
  activeStudents: 842,
  completedSessions: 3120,
  batchReadinessPercent: 78.4,
  departments: ['Computer Science & Engineering', 'Information Technology', 'Electronics & Telecommunication', 'AI & Data Science'],
  batches: ['Batch 2026', 'Batch 2027', 'Batch 2028'],
  renewalDate: '2027-08-31'
};

let batchPrograms: BatchProgram[] = [
  {
    id: 'prog_1',
    collegeId: 'mit-pune-engineering',
    title: 'Day-1 Product Company Readiness Sprint',
    batch: 'Batch 2026',
    department: 'Computer Science & Engineering',
    assignedAssessments: 4,
    studentCount: 320,
    averageScore: 81,
    readinessRate: 76,
    status: 'Active'
  },
  {
    id: 'prog_2',
    collegeId: 'mit-pune-engineering',
    title: 'TCS Digital & Infosys SP Campus Prep',
    batch: 'Batch 2026',
    department: 'All Engineering Branches',
    assignedAssessments: 3,
    studentCount: 522,
    averageScore: 73,
    readinessRate: 82,
    status: 'Active'
  },
  {
    id: 'prog_3',
    collegeId: 'mit-pune-engineering',
    title: 'Pre-Placement Internship Mock Bootcamp',
    batch: 'Batch 2027',
    department: 'Information Technology',
    assignedAssessments: 2,
    studentCount: 180,
    averageScore: 68,
    readinessRate: 61,
    status: 'Upcoming'
  }
];

let customRubrics: CustomRubric[] = [
  {
    id: 'rubric_standard',
    collegeId: 'mit-pune-engineering',
    title: 'Standard Campus SDE-1 Rubric',
    weights: { content: 45, clarity: 30, time: 25, dsa: 50, systemDesign: 20 }
  },
  {
    id: 'rubric_tier1',
    collegeId: 'mit-pune-engineering',
    title: 'Tier-1 Product (Google/Amazon) Strict Rubric',
    weights: { content: 55, clarity: 25, time: 20, dsa: 65, systemDesign: 35 }
  }
];

let mentorEvaluations: MentorEvaluation[] = [
  {
    id: 'eval_101',
    sessionId: 'demo_session_aarav',
    mentorId: 'usr_mentor_1',
    mentorName: 'Prof. Sunita Kulkarni',
    humanScore: 91,
    aiConcordanceRating: 'Concur',
    facultyComments: 'Aarav explained Redis pub/sub trade-offs with rare clarity for an undergrad. Strong O(N) DSA execution.',
    actionablePlan: 'Focus on distributed locking (Redlock) and CAP theorem edge cases before Google final rounds.',
    reviewedAt: '2026-11-26T10:30:00.000Z'
  },
  {
    id: 'eval_102',
    sessionId: 'demo_session_rohan',
    mentorId: 'usr_mentor_1',
    mentorName: 'Prof. Sunita Kulkarni',
    humanScore: 75,
    aiConcordanceRating: 'Minor Adjustment',
    facultyComments: 'Good frontend fundamentals, but verbalized too many filler words under pressure and missed edge case on empty array.',
    actionablePlan: 'Complete 3 timed Voice DSA sessions with explicit edge-case verbal checklist.',
    reviewedAt: '2026-11-25T15:45:00.000Z'
  }
];

const aiProviders: AIProviderInfo[] = [
  {
    id: 'provider_gemini',
    name: 'Google Gemini 2.5 Flash / Pro',
    type: 'gemini',
    status: process.env.GEMINI_API_KEY ? 'active' : 'available',
    description: 'High-speed multimodal voice & rubric evaluation with structured JSON evidence extraction.',
    latencyAvgMs: 420
  },
  {
    id: 'provider_openai',
    name: 'OpenAI GPT-4o Realtime',
    type: 'openai',
    status: process.env.OPENAI_API_KEY ? 'active' : 'available',
    description: 'Low-latency conversational interviewer and behavioral STAR evaluator.',
    latencyAvgMs: 510
  },
  {
    id: 'provider_ollama',
    name: 'Ollama Local LLM (Llama 3.1 8B / Qwen 2.5 Coder)',
    type: 'ollama',
    status: 'available',
    description: '100% air-gapped on-premise campus deployment for zero external API cost.',
    latencyAvgMs: 680
  },
  {
    id: 'provider_deterministic',
    name: 'INTERVIEW OS Deterministic Rubric Engine',
    type: 'deterministic-core',
    status: 'active',
    description: 'Zero-dependency built-in rubric scorer, STAR analyzer, filler-word counter & Judge0 runner.',
    latencyAvgMs: 18
  }
];

export function getCollegeAnalytics(collegeId = 'mit-pune-engineering') {
  const students = studentDatabase.filter(s => s.collegeId === collegeId);
  const total = students.length || 1;

  const tier1Count = students.filter(s => s.readinessTier === 'Tier 1 Ready').length;
  const tier2Count = students.filter(s => s.readinessTier === 'Tier 2 Ready').length;
  const massRecruiterCount = students.filter(s => s.readinessTier === 'Mass Recruiter Ready').length;
  const atRiskCount = students.filter(s => s.readinessTier === 'At Risk').length;

  const avgScore = Math.round(students.reduce((acc, s) => acc + s.averageScore, 0) / total);
  const avgDsa = Math.round(students.reduce((acc, s) => acc + s.dsaScore, 0) / total);
  const avgHr = Math.round(students.reduce((acc, s) => acc + s.hrScore, 0) / total);
  const avgClarity = Math.round(students.reduce((acc, s) => acc + s.clarityScore, 0) / total);

  const readyStudentsCount = students.filter(s => s.averageScore >= 70).length;
  const batchReadinessPercent = Number(((readyStudentsCount / total) * 100).toFixed(1));

  const companyBenchmarks = [
    {
      company: 'Google',
      cutoffScore: 85,
      qualifiedStudents: students.filter(s => s.latestScore >= 85).length,
      roles: ['Software Engineer', 'Associate Cloud Engineer']
    },
    {
      company: 'Amazon',
      cutoffScore: 80,
      qualifiedStudents: students.filter(s => s.latestScore >= 80).length,
      roles: ['SDE-1', 'Support Engineer']
    },
    {
      company: 'Microsoft',
      cutoffScore: 78,
      qualifiedStudents: students.filter(s => s.latestScore >= 78).length,
      roles: ['Software Engineer', 'Program Manager']
    },
    {
      company: 'Goldman Sachs',
      cutoffScore: 75,
      qualifiedStudents: students.filter(s => s.latestScore >= 75).length,
      roles: ['Analyst - Engineering']
    },
    {
      company: 'TCS Digital / Infosys SP',
      cutoffScore: 65,
      qualifiedStudents: students.filter(s => s.latestScore >= 65).length,
      roles: ['Specialist Programmer', 'Systems Engineer']
    }
  ];

  const skillGaps: BatchSkillGap[] = [
    {
      skill: 'Dynamic Programming & Trees',
      category: 'DSA',
      batchAverage: 62,
      targetBenchmark: 78,
      atRiskCount: students.filter(s => s.dsaScore < 70).length,
      remedyAction: 'Assign 2-week Guided DSA Recursion & Graph Practice Track'
    },
    {
      skill: 'STAR Behavioral Structuring',
      category: 'Communication',
      batchAverage: 74,
      targetBenchmark: 82,
      atRiskCount: students.filter(s => s.hrScore < 72).length,
      remedyAction: 'Run mandatory HR Voice Mock with STAR Compliance Checker'
    },
    {
      skill: 'System Design & Scaling Trade-offs',
      category: 'Architecture',
      batchAverage: 59,
      targetBenchmark: 75,
      atRiskCount: Math.max(2, Math.floor(total * 0.45)),
      remedyAction: 'Schedule System Design Studio Workshop (Caching & Indexing)'
    }
  ];

  return {
    college: collegeWorkspace,
    summary: {
      totalEnrolled: collegeWorkspace.activeStudents,
      assessedStudents: total,
      batchReadinessPercent,
      avgScore,
      avgDsa,
      avgHr,
      avgClarity
    },
    cohortBreakdown: {
      tier1Ready: { count: tier1Count, percent: Math.round((tier1Count / total) * 100) },
      tier2Ready: { count: tier2Count, percent: Math.round((tier2Count / total) * 100) },
      massRecruiterReady: { count: massRecruiterCount, percent: Math.round((massRecruiterCount / total) * 100) },
      atRisk: { count: atRiskCount, percent: Math.round((atRiskCount / total) * 100) }
    },
    companyBenchmarks,
    skillGaps,
    programs: batchPrograms,
    rubrics: customRubrics,
    students
  };
}

export function importStudentsFromCSV(csvText: string, collegeId = 'mit-pune-engineering'): { importedCount: number; students: StudentRecord[] } {
  const lines = csvText.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return { importedCount: 0, students: [] };

  const added: StudentRecord[] = [];
  // Skip header if present
  const startIndex = lines[0].toLowerCase().includes('name') ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 2 || !cols[0]) continue;

    const name = cols[0];
    const email = cols[1] || `${name.toLowerCase().replace(/\s+/g, '.')}@mitwpu.edu.in`;
    const branch = cols[2] || 'Computer Science & Engineering';
    const batch = cols[3] || 'Batch 2026';
    const cgpa = parseFloat(cols[4]) || 8.0;

    const newStudent: StudentRecord = {
      id: `std_${Date.now().toString(36)}_${i}`,
      name,
      email,
      collegeId,
      batch,
      branch,
      cgpa,
      interviewsCompleted: 0,
      latestScore: 0,
      averageScore: 0,
      dsaScore: 0,
      hrScore: 0,
      clarityScore: 0,
      readinessTier: 'At Risk',
      targetCompany: 'TCS Digital',
      targetRole: 'Software Engineer',
      lastInterviewDate: 'Pending'
    };

    studentDatabase.unshift(newStudent);
    added.push(newStudent);
    collegeWorkspace.activeStudents += 1;
  }

  return { importedCount: added.length, students: added };
}

export function createBatchProgram(program: Omit<BatchProgram, 'id'>): BatchProgram {
  const newProg: BatchProgram = {
    ...program,
    id: 'prog_' + Date.now().toString(36)
  };
  batchPrograms.unshift(newProg);
  return newProg;
}

export function createCustomRubric(rubric: Omit<CustomRubric, 'id'>): CustomRubric {
  const newRubric: CustomRubric = {
    ...rubric,
    id: 'rubric_' + Date.now().toString(36)
  };
  customRubrics.unshift(newRubric);
  return newRubric;
}

export function getMentorEvaluations(): MentorEvaluation[] {
  return mentorEvaluations;
}

export function submitMentorEvaluation(evaluation: Omit<MentorEvaluation, 'id' | 'reviewedAt'>): MentorEvaluation {
  const created: MentorEvaluation = {
    ...evaluation,
    id: 'eval_' + Date.now().toString(36),
    reviewedAt: new Date().toISOString()
  };
  mentorEvaluations.unshift(created);
  return created;
}

export function getAIProviders(): AIProviderInfo[] {
  return aiProviders;
}

export function registerStudentInterviewResult(result: {
  name: string;
  collegeId?: string;
  targetCompany: string;
  targetRole: string;
  score: number;
  dsaScore: number;
  hrScore: number;
  clarityScore: number;
}) {
  const existingIndex = studentDatabase.findIndex(s => s.name.toLowerCase() === result.name.toLowerCase());

  let readinessTier: StudentRecord['readinessTier'] = 'Mass Recruiter Ready';
  if (result.score >= 84) readinessTier = 'Tier 1 Ready';
  else if (result.score >= 72) readinessTier = 'Tier 2 Ready';
  else if (result.score >= 60) readinessTier = 'Mass Recruiter Ready';
  else readinessTier = 'At Risk';

  if (existingIndex >= 0) {
    const s = studentDatabase[existingIndex];
    const newCount = s.interviewsCompleted + 1;
    const newAvg = Math.round(((s.averageScore * s.interviewsCompleted) + result.score) / newCount);
    studentDatabase[existingIndex] = {
      ...s,
      latestScore: result.score,
      averageScore: newAvg,
      dsaScore: result.dsaScore,
      hrScore: result.hrScore,
      clarityScore: result.clarityScore,
      readinessTier,
      interviewsCompleted: newCount,
      lastInterviewDate: new Date().toISOString().split('T')[0]
    };
  } else {
    studentDatabase.unshift({
      id: 'std-' + (studentDatabase.length + 101),
      name: result.name,
      collegeId: result.collegeId || 'mit-pune-engineering',
      batch: 'Batch 2026',
      branch: 'Computer Science & Engineering',
      cgpa: 8.5,
      email: `${result.name.toLowerCase().replace(/\s+/g, '.')}@mitwpu.edu.in`,
      interviewsCompleted: 1,
      latestScore: result.score,
      averageScore: result.score,
      dsaScore: result.dsaScore,
      hrScore: result.hrScore,
      clarityScore: result.clarityScore,
      readinessTier,
      targetCompany: result.targetCompany,
      targetRole: result.targetRole,
      lastInterviewDate: new Date().toISOString().split('T')[0]
    });
  }

  collegeWorkspace.completedSessions += 1;
}

export function exportBatchCSV(collegeId = 'mit-pune-engineering'): string {
  const data = getCollegeAnalytics(collegeId);
  const headers = ['ID', 'Student Name', 'Branch', 'Batch', 'CGPA', 'Interviews Taken', 'Latest Score', 'Avg Score', 'DSA Score', 'HR Score', 'Clarity Score', 'Readiness Tier', 'Target Company'];

  const rows = data.students.map(s => [
    s.id,
    `"${s.name}"`,
    `"${s.branch}"`,
    s.batch,
    s.cgpa,
    s.interviewsCompleted,
    s.latestScore,
    s.averageScore,
    s.dsaScore,
    s.hrScore,
    s.clarityScore,
    `"${s.readinessTier}"`,
    `"${s.targetCompany}"`
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}
