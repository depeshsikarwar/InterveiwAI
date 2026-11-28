import { InterviewSession, QuestionAnswerCorrection } from '../models/types.js';

interface ConceptRule {
  label: string;
  keywords: string[];
  naturalAddition: string;
}

interface DomainKnowledge {
  matchQuestion: RegExp;
  domainKeywords: string[];
  concepts: ConceptRule[];
  misconceptions: Array<{ pattern: RegExp; explanation: string; correction: string }>;
  modelAnswer: string;
}

const DOMAIN_RULES: DomainKnowledge[] = [
  {
    matchQuestion: /dbms|database|b\+?\s*tree|sql|indexing/i,
    domainKeywords: ['dbms', 'database', 'data', 'table', 'sql', 'index', 'b+', 'tree', 'query', 'store', 'retrieve', 'insert', 'delete', 'update', 'acid', 'disk', 'postgres', 'mysql'],
    concepts: [
      { label: 'Full form (Database Management System)', keywords: ['database management system'], naturalAddition: 'DBMS stands for Database Management System.' },
      { label: 'Data retrieval', keywords: ['retrieve', 'retrieval', 'fetch', 'query', 'read', 'select'], naturalAddition: 'Along with inserting, updating, and deleting, it lets us retrieve data efficiently.' },
      { label: 'Data security & integrity', keywords: ['security', 'integrity', 'acid', 'constraint', 'auth'], naturalAddition: 'It also provides data security, data integrity, and helps reduce data redundancy.' },
      { label: 'Concrete examples (e.g., MySQL, PostgreSQL)', keywords: ['mysql', 'postgres', 'postgresql', 'mongodb', 'oracle', 'sqlite'], naturalAddition: 'Common examples include MySQL and PostgreSQL.' }
    ],
    misconceptions: [
      { pattern: /hash\s+index.*range/i, explanation: 'Stated that Hash indexes are good for range queries.', correction: 'Hash indexes only support equality (=) lookups efficiently; B+ Trees are used for range queries.' },
      { pattern: /only\s+(stores?|for\s+storing)\s+data/i, explanation: 'Described a database as only a storage tool.', correction: 'A DBMS does more than store data—it manages concurrency, recovery, integrity, and fast retrieval.' }
    ],
    modelAnswer: 'DBMS stands for Database Management System. It is software used to store, manage, and retrieve data efficiently. We can perform operations like inserting, updating, deleting, and retrieving data. It also ensures data security, data integrity, and reduced data redundancy. Examples include MySQL and PostgreSQL.'
  },
  {
    matchQuestion: /process|thread|operating system|context switch|tlb|kernel/i,
    domainKeywords: ['process', 'thread', 'cpu', 'memory', 'os', 'operating', 'kernel', 'switch', 'tlb', 'cache', 'address', 'space', 'shared', 'concurrency'],
    concepts: [
      { label: 'Separate vs shared address space', keywords: ['address space', 'memory space', 'shared memory', 'heap'], naturalAddition: 'A process has its own isolated memory address space, whereas threads within the same process share memory.' },
      { label: 'TLB & cache invalidation overhead', keywords: ['tlb', 'cache', 'page table', 'flush'], naturalAddition: 'Switching processes is heavier because the OS must switch page tables and flush the TLB, whereas thread switching avoids that.' },
      { label: 'CPU register & stack saving', keywords: ['register', 'stack', 'program counter', 'pcb', 'tcb'], naturalAddition: 'Both require saving CPU registers and the program counter during a context switch.' }
    ],
    misconceptions: [
      { pattern: /threads?\s+(have|has)\s+separate\s+memory/i, explanation: 'Claimed threads have completely separate memory spaces.', correction: 'Threads share the process heap and code segment, while keeping only their own stack and registers.' }
    ],
    modelAnswer: 'A process is an independent program with its own isolated memory address space, while threads are smaller execution units inside a process that share the same memory. Process context switching is slower because the OS has to switch page tables and flush the TLB cache, whereas thread context switching only saves registers and the thread stack.'
  },
  {
    matchQuestion: /tcp|udp|http|network|handshake|quic/i,
    domainKeywords: ['tcp', 'udp', 'http', 'https', 'handshake', 'syn', 'ack', 'packet', 'latency', 'multiplex', 'quic', 'connection', 'protocol', 'network'],
    concepts: [
      { label: 'TCP 3-way handshake (SYN, SYN-ACK, ACK)', keywords: ['syn', 'ack', '3-way', 'three-way'], naturalAddition: 'TCP establishes a reliable connection using a 3-way handshake: SYN, SYN-ACK, and ACK.' },
      { label: 'Head-of-line blocking', keywords: ['head-of-line', 'hol', 'blocking', 'multiplex'], naturalAddition: 'HTTP/2 reduces application-level head-of-line blocking with multiplexing, and HTTP/3 uses QUIC over UDP to remove TCP-level blocking too.' },
      { label: '4-way termination (FIN, ACK)', keywords: ['fin', 'termination', 'close', '4-way'], naturalAddition: 'Closing a TCP connection uses a 4-way FIN/ACK handshake.' }
    ],
    misconceptions: [
      { pattern: /tcp\s+is\s+connectionless/i, explanation: 'Incorrectly described TCP as connectionless.', correction: 'TCP is connection-oriented and guarantees ordered delivery; UDP is connectionless.' }
    ],
    modelAnswer: 'TCP uses a 3-way handshake (SYN, SYN-ACK, ACK) to establish a reliable connection and a 4-way FIN/ACK sequence to close it. HTTP/2 improves speed by multiplexing multiple requests over one TCP connection, while HTTP/3 runs on QUIC over UDP so a single lost packet does not block other streams.'
  },
  {
    matchQuestion: /two sum|dsa|algorithm|coding|array|complexity|hash\s*map|stack|profit/i,
    domainKeywords: ['array', 'hash', 'map', 'dictionary', 'set', 'loop', 'o(n)', 'o(1)', 'o(n^2)', 'time', 'space', 'complexity', 'index', 'indices', 'stack', 'pointer', 'iterate', 'complement', 'target'],
    concepts: [
      { label: 'Optimal Time Complexity (e.g. O(N))', keywords: ['o(n)', 'linear', 'single pass'], naturalAddition: 'This brings the time complexity down to O(N) instead of O(N^2).' },
      { label: 'Space Complexity trade-off', keywords: ['space', 'memory', 'o(n)', 'o(1)'], naturalAddition: 'The trade-off is O(N) extra space for the hash map, or O(1) space if solved in-place.' },
      { label: 'Edge case handling', keywords: ['edge', 'empty', 'duplicate', 'negative', 'null'], naturalAddition: 'We should also check edge cases like empty inputs, duplicate values, and negative numbers.' }
    ],
    misconceptions: [
      { pattern: /nested\s+loop.*o\(n\)/i, explanation: 'Confused nested loops with O(N) time complexity.', correction: 'Two nested loops result in O(N^2) time complexity; a Hash Map is needed for O(N).' }
    ],
    modelAnswer: 'I would start by explaining the brute-force O(N^2) approach using nested loops, and then optimize it to O(N) time using a Hash Map to store seen values for O(1) lookups. This uses O(N) extra space and handles edge cases like duplicates and negative numbers cleanly.'
  },
  {
    matchQuestion: /system design|scale|url shortener|cache|redis|100x|traffic|bottleneck/i,
    domainKeywords: ['scale', 'scaling', 'cache', 'redis', 'database', 'load', 'balancer', 'shard', 'replica', 'qps', 'latency', 'cdn', 'queue', 'base62', 'bottleneck', 'pool', 'connection'],
    concepts: [
      { label: 'Caching layer (e.g. Redis)', keywords: ['cache', 'redis', 'memcached', 'lru'], naturalAddition: 'Adding a Redis caching layer reduces database read load and keeps response times fast.' },
      { label: 'Database scaling (Read replicas / Indexing / Sharding)', keywords: ['replica', 'shard', 'index', 'partition', 'pool'], naturalAddition: 'On the database side, we can add read replicas, proper indexing, and connection pooling.' },
      { label: 'Load balancing & horizontal scaling', keywords: ['load balancer', 'horizontal', 'stateless', 'cdn'], naturalAddition: 'Putting stateless app servers behind a load balancer allows us to scale horizontally.' }
    ],
    misconceptions: [],
    modelAnswer: 'To handle high scale, I would keep the application servers stateless behind a load balancer so they can scale horizontally. For read-heavy traffic, I would add a Redis cache with an LRU eviction policy, and scale the database using read replicas, indexing, and connection pooling.'
  },
  {
    matchQuestion: /introduce|yourself|why.*join|conflict|team|failure|deadline|ambigu|ownership|hr|star|project|architecture|bug/i,
    domainKeywords: ['i', 'my', 'we', 'team', 'project', 'built', 'worked', 'situation', 'task', 'action', 'result', 'learned', 'fixed', 'bug', 'react', 'node', 'python', 'java', 'api', 'database', 'latency', 'reduced', 'improved', 'college', 'intern', 'company', 'role', 'engineer'],
    concepts: [
      { label: 'Clear Situation & Context', keywords: ['situation', 'context', 'when', 'project', 'team', 'problem', 'challenge', 'bottleneck'], naturalAddition: 'I would briefly set the context first by stating what the exact situation or problem was.' },
      { label: 'Personal Action Taken', keywords: ['action', 'i ', 'built', 'implemented', 'designed', 'fixed', 'resolved', 'documented', 'chose', 'used'], naturalAddition: 'Make sure to highlight the specific action you personally took.' },
      { label: 'Measurable Result / Outcome', keywords: ['result', 'reduced', 'improved', 'increased', '%', 'percent', 'faster', 'delivered', 'unblocked', 'learned'], naturalAddition: 'Finally, close with the measurable result—such as how much latency dropped or how the team met the deadline.' }
    ],
    misconceptions: [],
    modelAnswer: 'In my project, we ran into a bottleneck where API responses were slowing down under load. My responsibility was to diagnose and fix it. I profiled the queries, added a Redis caching layer, and as a result, we cut response latency by 35% and delivered on time.'
  }
];

const OFF_TOPIC_MARKERS = [
  'i like pizza', 'cricket', 'football', 'movie', 'weather is nice', 'i dont know', "i don't know",
  'no idea', 'skip this', 'asdf', 'qwerty', 'hello world test', 'banana', 'watching tv'
];

function cleanStudentVoice(text: string): string {
  let cleaned = text
    .replace(/\b(um+|uh+|like,|you know,|basically,|actually,|sort of|kind of)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!cleaned) return '';
  cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  if (!/[.!?]$/.test(cleaned)) cleaned += '.';
  return cleaned;
}

function findMatchingDomain(question: string): DomainKnowledge {
  for (const rule of DOMAIN_RULES) {
    if (rule.matchQuestion.test(question)) {
      return rule;
    }
  }
  return DOMAIN_RULES[DOMAIN_RULES.length - 1];
}

export function correctStudentAnswer(params: {
  questionId: string;
  question: string;
  stage: string;
  studentOriginalAnswer: string;
  expectedPoints?: string[];
}): QuestionAnswerCorrection {
  const { questionId, question, stage, studentOriginalAnswer, expectedPoints = [] } = params;
  const raw = (studentOriginalAnswer || '').trim();
  const lower = raw.toLowerCase();
  const domain = findMatchingDomain(question);

  // 1. Relevance Check
  const wordCount = raw.split(/\s+/).filter(Boolean).length;
  const hasOffTopicPhrase = OFF_TOPIC_MARKERS.some(m => lower.includes(m));
  const domainHitCount = domain.domainKeywords.filter(kw => lower.includes(kw)).length;

  // Unrelated if explicitly off-topic, too short/gibberish, or zero domain overlap on a technical question
  const isTechnicalQ = !/introduce|yourself|why.*join|team|conflict|failure/i.test(question);
  const isUnrelated =
    wordCount < 3 ||
    hasOffTopicPhrase ||
    (isTechnicalQ && domainHitCount === 0 && wordCount < 25);

  if (isUnrelated) {
    return {
      questionId,
      question,
      stage,
      studentOriginalAnswer: raw || '(No response provided)',
      isRelevant: false,
      relevanceExplanation:
        'Your response did not address the interview question asked. In a real interview, unrelated or empty answers receive zero credit.',
      marksAwarded: 0,
      maxMarks: 10,
      correctPoints: [],
      incorrectPoints: ['The response was unrelated to the question or did not contain a relevant answer.'],
      missingConcepts: expectedPoints.length > 0 ? expectedPoints : domain.concepts.map(c => c.label),
      separateModelAnswer: domain.modelAnswer,
      whyBetterExplanation:
        'This separate model answer directly addresses the core question in simple, natural language with the key concepts interviewers expect.'
    };
  }

  // 2. Identify technically correct statements & covered concepts
  const correctPoints: string[] = [];
  const missingConcepts: string[] = [];
  const additions: string[] = [];

  for (const concept of domain.concepts) {
    const matched = concept.keywords.some(kw => lower.includes(kw));
    if (matched) {
      correctPoints.push(`Covered ${concept.label}.`);
    } else {
      missingConcepts.push(concept.label);
      additions.push(concept.naturalAddition);
    }
  }

  if (correctPoints.length === 0) {
    correctPoints.push('Addressed the general topic of the question.');
  }

  // 3. Identify incorrect statements / misconceptions & grammar issues
  const incorrectPoints: string[] = [];
  for (const misc of domain.misconceptions) {
    if (misc.pattern.test(raw)) {
      incorrectPoints.push(`${misc.explanation} (${misc.correction})`);
    }
  }

  const fillerMatches = raw.match(/\b(um+|uh+|you know|basically|actually)\b/gi);
  if (fillerMatches && fillerMatches.length >= 2) {
    incorrectPoints.push(`Used ${fillerMatches.length} filler words (${fillerMatches.slice(0, 3).join(', ')}) which weakens clarity.`);
  }

  // 4. Build Student-Natural Improved Answer (Preserving Student Voice)
  const cleanedBase = cleanStudentVoice(raw);
  // Keep additions concise (max 2-3 natural sentences so it remains easy to speak)
  const naturalAdditions = additions.slice(0, 3).join(' ');
  const suggestedImprovedAnswer = naturalAdditions
    ? `${cleanedBase} ${naturalAdditions}`
    : cleanedBase;

  // 5. Score out of 10
  const totalConcepts = domain.concepts.length || 1;
  const coveredCount = totalConcepts - missingConcepts.length;
  let marks = Math.round(4 + (coveredCount / totalConcepts) * 6);
  marks -= incorrectPoints.length * 1;
  marks = Math.max(2, Math.min(10, marks));

  // 6. Short explanation of why the improved version is better
  const whyParts: string[] = [];
  if (missingConcepts.length > 0) {
    whyParts.push(`adds ${missingConcepts.slice(0, 2).join(' and ')}`);
  }
  if (incorrectPoints.length > 0) {
    whyParts.push('fixes clarity/technical accuracy');
  }
  const whyBetterExplanation =
    whyParts.length > 0
      ? `It keeps your natural speaking structure while it ${whyParts.join(' and ')} so your answer sounds complete and interview-ready.`
      : 'Your original answer already covered the core concepts clearly; the suggested version simply polishes phrasing for smooth delivery.';

  return {
    questionId,
    question,
    stage,
    studentOriginalAnswer: raw,
    isRelevant: true,
    marksAwarded: marks,
    maxMarks: 10,
    correctPoints,
    incorrectPoints,
    missingConcepts,
    suggestedImprovedAnswer,
    whyBetterExplanation
  };
}

export function analyzeAllQuestionAnswers(session: InterviewSession): QuestionAnswerCorrection[] {
  const userMessages = session.transcript.filter(m => m.speaker === 'user');
  const corrections: QuestionAnswerCorrection[] = [];

  for (let i = 0; i < session.questions.length; i++) {
    const q = session.questions[i];
    const userMsg = userMessages[i];
    if (!userMsg) continue;

    corrections.push(
      correctStudentAnswer({
        questionId: q.id,
        question: q.prompt,
        stage: q.stage,
        studentOriginalAnswer: userMsg.text,
        expectedPoints: q.expectedPoints
      })
    );
  }

  return corrections;
}
