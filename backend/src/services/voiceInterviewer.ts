import {
  InterviewSession,
  ChatMessage,
  InterviewConfig
} from '../models/types.js';
import { DSA_PROBLEMS } from '../data/seedData.js';
import { evaluateInterviewSession } from './llmEvaluator.js';
import { executeCodeSandbox } from './codeSandbox.js';
import { getPassport } from './passportService.js';

const activeSessions = new Map<string, InterviewSession>();

function generateQuestionsForConfig(config: InterviewConfig, studentName: string, passport?: any): Array<{ id: string; prompt: string; stage: string; expectedPoints: string[] }> {
  const company = config.targetCompany || 'Tier-1 Tech';
  const role = config.jobRole || 'Software Engineer';
  const questions: Array<{ id: string; prompt: string; stage: string; expectedPoints: string[] }> = [];

  const featuredProject = passport?.projects?.[0]?.title || 'your recent full-stack system project';
  const techStack = passport?.projects?.[0]?.technologies?.slice(0, 3).join(', ') || 'React, Node.js, databases';

  switch (config.interviewType) {
    case 'HR':
      questions.push({
        id: 'q1',
        prompt: `Hello ${studentName}! Welcome to your HR and Culture-Fit interview for ${company}. To begin, introduce yourself, highlight your professional background, and tell me why you want to join ${company} for the ${role} role.`,
        stage: 'Introduction & Cultural Alignment',
        expectedPoints: ['Structured background summary', 'Company research and mission alignment', 'Genuine career motivation']
      });
      questions.push({
        id: 'q2',
        prompt: `At ${company}, cross-functional collaboration and tight project deadlines are standard. Tell me about a time you worked with a difficult team member or faced conflicting technical opinions. How did you resolve it?`,
        stage: 'Conflict Resolution & Teamwork',
        expectedPoints: ['STAR structure', 'Empathy and active listening', 'Objective data-driven resolution']
      });
      questions.push({
        id: 'q3',
        prompt: `Where do you see yourself technically and professionally in the next 3 to 5 years, and how does starting as a ${role} at ${company} align with that vision?`,
        stage: 'Career Vision & Growth',
        expectedPoints: ['Clear self-awareness', 'Continuous learning mindset', 'Mutual value proposition']
      });
      break;

    case 'RESUME_BASED':
      questions.push({
        id: 'q1',
        prompt: `Looking closely at your resume, I see "${featuredProject}". Can you explain the end-to-end architecture of this project, why you selected ${techStack}, and what alternative architectures you ruled out?`,
        stage: 'Architecture Defense',
        expectedPoints: ['End-to-end flow description', 'Tech stack justification', 'Trade-off awareness']
      });
      questions.push({
        id: 'q2',
        prompt: `In that same project, what was the single hardest bug, race condition, or performance bottleneck you personally diagnosed and fixed? Walk me through your debugging methodology.`,
        stage: 'Debugging & Problem Solving',
        expectedPoints: ['Root-cause analysis', 'Systematic debugging tools/logs', 'Quantifiable performance metric']
      });
      questions.push({
        id: 'q3',
        prompt: `If the daily active users for "${featuredProject}" grew by 100x next week, what tier of your architecture would fail first, and how would you redesign it?`,
        stage: 'Scalability & System Redesign',
        expectedPoints: ['Database indexing/caching', 'Horizontal scaling & connection pools', 'Asynchronous processing']
      });
      break;

    case 'TECHNICAL':
      questions.push({
        id: 'q1',
        prompt: `Let's test core computer science fundamentals for ${role}. Explain the difference between process and thread context switching at the operating system kernel level. What overhead does each introduce to CPU caches and TLB?`,
        stage: 'Operating Systems & Concurrency',
        expectedPoints: ['Address space isolation', 'Page table / TLB invalidation', 'Cache locality and overhead']
      });
      questions.push({
        id: 'q2',
        prompt: `In database management systems, explain how B+ Tree indexing works in relational databases like PostgreSQL. Why are B+ Trees preferred over Hash indexes or Binary Search Trees for disk storage?`,
        stage: 'Database Systems & Indexing',
        expectedPoints: ['Disk I/O block size alignment', 'Range query efficiency via leaf linked lists', 'Balanced tree depth O(log N)']
      });
      questions.push({
        id: 'q3',
        prompt: `Describe the TCP 3-way handshake and 4-way termination. How does HTTP/2 multiplexing and HTTP/3 QUIC (UDP) improve latency compared to classic HTTP/1.1 pipeline head-of-line blocking?`,
        stage: 'Computer Networks & Protocols',
        expectedPoints: ['SYN / SYN-ACK / ACK sequence', 'Head-of-line blocking explanation', 'QUIC 0-RTT connection establishment']
      });
      break;

    case 'DSA':
      questions.push({
        id: 'q1',
        prompt: `Welcome to the live coding and algorithmic problem-solving round. I have loaded a coding challenge into your editor. First, walk me through your initial algorithmic intuition out loud before typing any code.`,
        stage: 'Algorithmic Intuition',
        expectedPoints: ['Brute force vs optimal approach', 'Hash Map or Pointer technique', 'Target Time and Space complexity']
      });
      questions.push({
        id: 'q2',
        prompt: `Great intuition. Now implement the solution in your code editor, verify your logic against edge cases (like duplicate values, negative numbers, empty arrays), and execute the test suite in the sandbox.`,
        stage: 'Implementation & Verification',
        expectedPoints: ['Clean variable naming', 'Edge case guards', 'All test cases passing']
      });
      break;

    case 'SYSTEM_DESIGN':
      questions.push({
        id: 'q1',
        prompt: `Today we are designing a high-scale Distributed URL Shortener (similar to TinyURL or bit.ly) for ${company}. Let's start with functional and non-functional requirements. How would you calculate write vs read QPS and storage requirements for 100 million active URLs?`,
        stage: 'Requirements & Scale Estimation',
        expectedPoints: ['Read-to-write ratio (e.g. 10:1 or 100:1)', 'Storage capacity planning', 'Latency constraints (<50ms reads)']
      });
      questions.push({
        id: 'q2',
        prompt: `How would you design the unique ID generation and short hash algorithm? Discuss Base62 encoding vs MD5/SHA256 truncation vs a distributed ticket service like Snowflake.`,
        stage: 'Distributed ID Generation',
        expectedPoints: ['Base62 encoding of 64-bit ID', 'Collision handling', 'Distributed coordinator / Snowflake worker IDs']
      });
      questions.push({
        id: 'q3',
        prompt: `Walk me through your database schema, caching strategy (Redis/Memcached LRU), and how you prevent cache stampedes for viral URLs.`,
        stage: 'Data Tier & Caching Resilience',
        expectedPoints: ['NoSQL key-value or RDBMS with B-Tree', 'Redis cluster with eviction policy', 'Probabilistic early expiration']
      });
      break;

    case 'BEHAVIOURAL':
      questions.push({
        id: 'q1',
        prompt: `Tell me about a specific time when you were faced with an ambiguous technical problem where requirements were unclear or changing rapidly. How did you take initiative?`,
        stage: 'Handling Ambiguity (STAR)',
        expectedPoints: ['Situation setup', 'Proactive task identification', 'Quantifiable positive impact']
      });
      questions.push({
        id: 'q2',
        prompt: `Give me an example of a project where you failed or missed an important deadline. What led to the failure, what did you learn, and how have you changed your workflow since?`,
        stage: 'Failure Ownership & Growth Mindset',
        expectedPoints: ['Radical personal ownership', 'Root cause postmortem', 'Preventative process adopted']
      });
      break;

    case 'COMPANY_SPECIFIC':
      if (company.toLowerCase().includes('amazon')) {
        questions.push({
          id: 'q1',
          prompt: `Welcome to Amazon Technical Preparation. One of Amazon's core Leadership Principles is "Customer Obsession". Tell me about a technical decision you made where you advocated for the end customer even when it meant harder engineering work for your team.`,
          stage: 'Customer Obsession (LP)',
          expectedPoints: ['Customer pain point identified', 'Alternative easier path rejected', 'Long-term customer trust earned']
        });
        questions.push({
          id: 'q2',
          prompt: `Another key principle is "Ownership" and "Dive Deep". Tell me about a time you discovered a critical bug in a piece of code that wasn't your direct responsibility, but you stepped up to fix it.`,
          stage: 'Ownership & Dive Deep',
          expectedPoints: ['Never said "not my job"', 'Root cause investigation', 'Long term system fix']
        });
      } else if (company.toLowerCase().includes('google')) {
        questions.push({
          id: 'q1',
          prompt: `Welcome to Google Engineering Practice. Google values "General Cognitive Ability (GCA)" and scalable system thinking. How would you design a distributed cache invalidation protocol across 5 globally replicated Google data centers?`,
          stage: 'Google GCA & Scale',
          expectedPoints: ['Consistency vs Availability (CAP)', 'Eventual consistency with raft/paxos', 'Cache TTL and versioning']
        });
        questions.push({
          id: 'q2',
          prompt: `Tell me about a time you demonstrated "Googleyness" - navigating ambiguity, doing the right thing for peers, and bringing innovative technical leadership.`,
          stage: 'Googleyness & Leadership',
          expectedPoints: ['Inclusive collaboration', 'High ethical standard', 'Intellectual humility']
        });
      } else {
        questions.push({
          id: 'q1',
          prompt: `Welcome to your customized ${company} technical interview. For the ${role} role, what technical competencies do you believe separate an average candidate from a top-tier performer at ${company}?`,
          stage: 'Company Role Awareness',
          expectedPoints: ['Company tech stack alignment', 'Engineering standards', 'System reliability focus']
        });
        questions.push({
          id: 'q2',
          prompt: `Let's discuss how you would deliver production software in ${company}'s domain. How do you approach automated testing, continuous integration, and zero-downtime deployment?`,
          stage: 'Engineering Excellence',
          expectedPoints: ['Unit/Integration/E2E test pyramid', 'CI/CD pipelines', 'Blue-green or canary deployments']
        });
      }
      break;

    case 'PROJECT_DISCUSSION':
      questions.push({
        id: 'q1',
        prompt: `Let's focus entirely on project engineering. Choose your most proud open-source or academic project. Walk me through the problem it solves, the user personas, and the core data models.`,
        stage: 'Problem & Domain Modeling',
        expectedPoints: ['Clear problem statement', 'Entity-relationship model', 'User value delivered']
      });
      questions.push({
        id: 'q2',
        prompt: `What were the security considerations in this project? How did you protect against SQL injection, cross-site scripting (XSS), rate abuse, and unauthorized API data access (IDOR)?`,
        stage: 'Security & Auth Controls',
        expectedPoints: ['Parameterized queries', 'JWT/Session validation', 'Input sanitization & RBAC checks']
      });
      break;

    case 'MIXED_PLACEMENT':
    default:
      questions.push({
        id: 'q1',
        prompt: `Hello ${studentName}! Welcome to your comprehensive campus placement mock interview for ${company} (${role}). We'll cover HR competency, resume deep-dive, and live coding. Let's begin: Introduce yourself and share what drew you to software engineering at ${company}.`,
        stage: 'HR & Cultural Alignment',
        expectedPoints: ['Structured self-introduction', 'Clear interest in company', 'Professional poise']
      });
      questions.push({
        id: 'q2',
        prompt: `Now looking at your technical background, tell me about "${featuredProject}". Why did you pick ${techStack}, and what was the most complex technical hurdle you overcame?`,
        stage: 'Resume & Architecture Deep-Dive',
        expectedPoints: ['Architecture clarity', 'Justified library choices', 'Systematic debugging']
      });
      questions.push({
        id: 'q3',
        prompt: `Now let's move into our live coding sandbox. I have loaded an algorithmic problem in your code editor. Walk me through your approach out loud before coding.`,
        stage: 'Live DSA Coding & Big-O',
        expectedPoints: ['Algorithmic intuition', 'Time O(N) / Space O(N)', 'Passing all sandbox test cases']
      });
      break;
  }

  return questions;
}

export function createInterviewSession(params: {
  studentId?: string;
  studentName?: string;
  collegeId?: string;
  collegeName?: string;
  config: InterviewConfig;
}): InterviewSession {
  const sessionId = 'session_' + Math.random().toString(36).substring(2, 9);
  const studentId = params.studentId || 'usr_student_1';
  const passport = getPassport(studentId);
  const studentName = params.studentName || passport?.fullName || 'Candidate';

  const questions = generateQuestionsForConfig(params.config, studentName, passport);

  const companyLower = params.config.targetCompany.toLowerCase();
  const matchedProblem = DSA_PROBLEMS.find(p =>
    p.companyTags.some(t => t.toLowerCase().includes(companyLower))
  ) || DSA_PROBLEMS[0];

  const firstQuestion = questions[0];
  const initialMessage: ChatMessage = {
    id: 'msg_1',
    speaker: 'ai',
    text: firstQuestion.prompt,
    timestamp: new Date().toISOString(),
    stage: firstQuestion.stage
  };

  const session: InterviewSession = {
    id: sessionId,
    studentId,
    studentName,
    collegeId: params.collegeId || 'mit-pune-engineering',
    collegeName: params.collegeName || 'MIT World Peace University',
    config: params.config,
    currentStage: firstQuestion.stage,
    currentQuestionIndex: 0,
    questions,
    transcript: [initialMessage],
    selectedDsaProblem: matchedProblem,
    currentCode: {
      language: 'javascript',
      code: matchedProblem.starterCode.javascript || ''
    },
    startedAt: new Date().toISOString()
  };

  activeSessions.set(sessionId, session);
  return session;
}

export function getSession(sessionId: string): InterviewSession | undefined {
  return activeSessions.get(sessionId);
}

export async function processUserVoiceTurn(
  sessionId: string,
  userSpeechText: string
): Promise<{ session: InterviewSession; aiReply: string; nextStage?: string }> {
  const session = activeSessions.get(sessionId);
  if (!session) {
    throw new Error('Interview session not found');
  }

  const userTurn: ChatMessage = {
    id: 'msg_' + Math.random().toString(36).substring(2, 9),
    speaker: 'user',
    text: userSpeechText,
    timestamp: new Date().toISOString(),
    stage: session.currentStage
  };
  session.transcript.push(userTurn);

  let aiReply = '';
  const nextIndex = session.currentQuestionIndex + 1;

  if (nextIndex < session.questions.length) {
    session.currentQuestionIndex = nextIndex;
    const nextQ = session.questions[nextIndex];
    session.currentStage = nextQ.stage;
    aiReply = `Thank you for sharing that detailed explanation. Moving to our next topic: ${nextQ.prompt}`;
  } else {
    if (session.config.interviewType === 'DSA' || session.config.interviewType === 'MIXED_PLACEMENT') {
      const textLower = userSpeechText.toLowerCase();
      if (textLower.includes('hint') || textLower.includes('help')) {
        aiReply = `Here is a hint: Check if storing previously seen elements in a Hash Map or Frequency Array lets you achieve an optimal O(1) lookup time.`;
      } else {
        session.currentStage = 'Live Code Sandbox Verification';
        aiReply = `Excellent verbal walk-through! Please finish writing your solution in the code editor, click "Run Tests" to execute against the sandbox test cases, and click "Submit Final Solution" when ready for evaluation.`;
      }
    } else {
      session.currentStage = 'Final Evaluation';
      aiReply = `Thank you, ${session.studentName}! That completes all discussion questions for this session. Please click "Complete Interview" to generate your comprehensive faculty-calibrated scorecard and evidence breakdown.`;
    }
  }

  const aiTurn: ChatMessage = {
    id: 'msg_' + Math.random().toString(36).substring(2, 9),
    speaker: 'ai',
    text: aiReply,
    timestamp: new Date().toISOString(),
    stage: session.currentStage
  };
  session.transcript.push(aiTurn);

  return { session, aiReply, nextStage: session.currentStage };
}

export async function finishInterview(
  sessionId: string,
  codeSubmission?: { language: string; code: string }
): Promise<InterviewSession> {
  const session = activeSessions.get(sessionId);
  if (!session) {
    throw new Error('Interview session not found');
  }

  if (codeSubmission && session.selectedDsaProblem) {
    session.currentCode = codeSubmission;
    session.codeExecution = await executeCodeSandbox(
      codeSubmission.language,
      codeSubmission.code,
      session.selectedDsaProblem.testCases
    );
  }

  session.currentStage = 'COMPLETED';
  session.completedAt = new Date().toISOString();
  session.scorecard = await evaluateInterviewSession(session);

  return session;
}
