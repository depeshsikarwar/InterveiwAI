export type UserRole = 'student' | 'placement_officer' | 'mentor' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roles: UserRole[];
  permissions: string[];
  collegeId: string;
  collegeName: string;
  department?: string;
  graduationYear?: number;
  assignedStudentIds?: string[];
  avatarUrl?: string;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
  expiresAt: string;
}

export type SkillCategory = 'Languages' | 'Frameworks' | 'Databases' | 'Cloud' | 'Core CS' | 'Soft Skills';

export interface PassportSkill {
  name: string;
  category: SkillCategory;
  isVerified: boolean;
  source: 'resume' | 'assessment' | 'self_reported';
  score?: number;
}

export interface PassportProject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  verifiedEvidence?: string;
  isVerified: boolean;
}

export interface PassportInternship {
  id: string;
  company: string;
  role: string;
  duration: string;
  summary: string;
  isVerified: boolean;
}

export interface PlacementPassport {
  id: string;
  studentId: string;
  fullName: string;
  email: string;
  college: string;
  department: string;
  degree: string;
  graduationYear: number;
  cgpa: number;
  skills: PassportSkill[];
  projects: PassportProject[];
  internships: PassportInternship[];
  certifications: Array<{ name: string; issuer: string; year: string }>;
  links: {
    github?: string;
    linkedin?: string;
    portfolio?: string;
  };
  preferences: {
    targetCompanies: string[];
    preferredRoles: string[];
    preferredLanguage: string;
    relocationPreference: string;
  };
  readinessScore: number;
  generatedInterviewQuestions: string[];
  updatedAt: string;
}

export type InterviewType =
  | 'HR'
  | 'RESUME_BASED'
  | 'TECHNICAL'
  | 'DSA'
  | 'PROJECT_DISCUSSION'
  | 'BEHAVIOURAL'
  | 'SYSTEM_DESIGN'
  | 'COMPANY_SPECIFIC'
  | 'MIXED_PLACEMENT';

export type InterviewDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface InterviewConfig {
  targetCompany: string;
  jobRole: string;
  interviewType: InterviewType;
  difficulty: InterviewDifficulty;
  durationMinutes: number;
  language: string;
  questionCount: number;
  topics: string[];
  customRubricId?: string;
}

export interface ChatMessage {
  id: string;
  speaker: 'ai' | 'user';
  text: string;
  timestamp: string;
  stage: string;
}

export interface TestCase {
  input: string;
  expected: string;
  isHidden?: boolean;
}

export interface DSAProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  companyTags: string[];
  description: string;
  examples: Array<{ input: string; output: string; explanation?: string }>;
  constraints: string[];
  starterCode: Record<string, string>;
  testCases: TestCase[];
}

export interface CodeExecutionResult {
  passed: boolean;
  testResults: Array<{
    testIndex: number;
    input: string;
    expected: string;
    actual: string;
    passed: boolean;
    error?: string;
  }>;
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
  memoryKb: number;
  stdout?: string;
  compileError?: string;
}

export interface RubricEvidence {
  directQuotes: Array<{ quote: string; analysis: string; impact: 'positive' | 'negative' }>;
  starCompliance: {
    situationFound: boolean;
    taskFound: boolean;
    actionFound: boolean;
    resultFound: boolean;
  };
  fillerWordMetrics: {
    totalCount: number;
    wordsPerMinute: number;
    fillerDensityPercent: number;
  };
  codeQuality?: {
    testCasesPassed: number;
    totalTestCases: number;
    complexityEstimated: string;
  };
}

export interface QuestionAnswerCorrection {
  questionId: string;
  question: string;
  stage: string;
  studentOriginalAnswer: string;
  isRelevant: boolean;
  relevanceExplanation?: string;
  marksAwarded: number;
  maxMarks: number;
  correctPoints: string[];
  incorrectPoints: string[];
  missingConcepts: string[];
  suggestedImprovedAnswer?: string;
  separateModelAnswer?: string;
  whyBetterExplanation: string;
}

export interface RubricScorecard {
  overallScore: number;
  contentScore: number;
  clarityScore: number;
  timeScore: number;
  facultyRatingMatchPercent: number;
  placementRecommendation: 'Strong Hire' | 'Hire' | 'Borderline / Needs Practice' | 'Not Ready';
  evidence: RubricEvidence;
  questionCorrections: QuestionAnswerCorrection[];
  rubricBreakdown: {
    hrCompetence: {
      score: number;
      starTechniqueFollowed: boolean;
      feedback: string;
    };
    resumeCredibility: {
      score: number;
      verifiedProjects: string[];
      feedback: string;
    };
    dsaAlgorithmicEfficiency: {
      score: number;
      timeComplexity: string;
      spaceComplexity: string;
      codeCleanliness: string;
      feedback: string;
    };
    verbalCommunication: {
      score: number;
      fillerWordCount: number;
      wordsPerMinute: number;
      feedback: string;
    };
  };
  strengths: string[];
  areasForImprovement: string[];
  tailoredActionPlan: Array<{
    day: number;
    focusArea: string;
    task: string;
  }>;
  resumeLineRecommendation: string;
}

export interface MentorEvaluation {
  id: string;
  sessionId: string;
  mentorId: string;
  mentorName: string;
  humanScore: number;
  aiConcordanceRating: 'Concur' | 'Minor Adjustment' | 'Override Required';
  facultyComments: string;
  actionablePlan: string;
  reviewedAt: string;
}

export interface InterviewSession {
  id: string;
  studentId: string;
  studentName: string;
  collegeId: string;
  collegeName: string;
  config: InterviewConfig;
  currentStage: string;
  currentQuestionIndex: number;
  questions: Array<{
    id: string;
    prompt: string;
    stage: string;
    expectedPoints: string[];
  }>;
  transcript: ChatMessage[];
  selectedDsaProblem?: DSAProblem;
  currentCode?: {
    language: string;
    code: string;
  };
  codeExecution?: CodeExecutionResult;
  systemDesignNotes?: string;
  startedAt: string;
  completedAt?: string;
  scorecard?: RubricScorecard;
  mentorReview?: MentorEvaluation;
}

export interface AIProviderInfo {
  id: string;
  name: string;
  type: 'gemini' | 'openai' | 'anthropic' | 'ollama' | 'deterministic-core';
  status: 'active' | 'available' | 'requires-key';
  description: string;
  latencyAvgMs: number;
}
