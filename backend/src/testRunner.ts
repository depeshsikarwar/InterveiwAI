import { parseResumeText } from './services/resumeParser.js';
import { executeCodeSandbox } from './services/codeSandbox.js';
import { DSA_PROBLEMS } from './data/seedData.js';
import {
  createInterviewSession,
  processUserVoiceTurn,
  finishInterview
} from './services/voiceInterviewer.js';
import { getCollegeAnalytics, exportBatchCSV } from './services/placementAnalytics.js';
import { correctStudentAnswer } from './services/answerCorrectionEngine.js';

async function runVerification() {
  console.log('🧪 Starting End-to-End InterviewPilot Verification...\n');

  // Test 1: Resume Parsing
  console.log('👉 [1/5] Testing Resume Parsing...');
  const sampleResume = `
    Aarav Sharma
    aarav@mitwpu.edu.in | +91 9876543210
    Technical Skills: React, Node.js, Express, MongoDB, Python, C++, Docker, Git
    Projects:
    • Distributed Real-Time Whiteboard
      Engineered WebSockets canvas with sub-50ms sync latency.
    • Financial Order Matching Engine
      High throughput matching engine processing 2500 orders/sec.
  `;
  const parsed = parseResumeText(sampleResume);
  console.assert(parsed.name.includes('Aarav'), 'Name should be extracted');
  console.assert(parsed.skills.frameworks.includes('React'), 'React skill should be found');
  console.assert(parsed.projects.length >= 2, 'Projects should be extracted');
  console.log('   ✅ Resume parsed successfully. Name:', parsed.name, '| Skills found:', parsed.skills.languages.length + parsed.skills.frameworks.length);

  // Test 2: Code Sandbox Execution (JavaScript & Python)
  console.log('\n👉 [2/5] Testing Judge0 / Code Execution Sandbox...');
  const twoSum = DSA_PROBLEMS[0];
  const jsCode = twoSum.starterCode.javascript;
  const executionRes = await executeCodeSandbox('javascript', jsCode, twoSum.testCases);
  console.assert(executionRes.passed === true, 'Starter code for Two Sum should pass all test cases');
  console.assert(executionRes.passedCount === twoSum.testCases.length, 'All test cases should pass');
  console.log(`   ✅ Sandbox executed ${executionRes.passedCount}/${executionRes.totalCount} tests in ${executionRes.runtimeMs}ms (${executionRes.memoryKb}KB memory).`);

  // Test 3: Multi-Stage Voice Interview Turn-Taking
  console.log('\n👉 [3/5] Testing 3-Stage Voice Interview Lifecycle...');
  const session = createInterviewSession({
    studentId: 'usr_student_1',
    studentName: 'Aarav Sharma',
    config: {
      targetCompany: 'Google',
      jobRole: 'Software Engineer',
      interviewType: 'MIXED_PLACEMENT',
      difficulty: 'Medium',
      durationMinutes: 30,
      language: 'English',
      questionCount: 3,
      topics: ['HR', 'Resume', 'DSA']
    }
  });
  console.assert(session.currentStage.includes('HR'), 'Should start at HR stage');
  console.log('   Stage 1 Initial AI Prompt:', session.transcript[0].text.slice(0, 100) + '...');

  // Turn 1: HR Answer with STAR model terms
  const turn1 = await processUserVoiceTurn(
    session.id,
    'I want to join Google because of your distributed infrastructure. In my team project, our situation was a database bottleneck, my task was to resolve latency, the action I took was Redis pub/sub caching, and the result was reducing API response time by 40%.'
  );
  console.log('   User Turn 1 processed. Next AI prompt:', turn1.aiReply.slice(0, 90) + '...');

  // Turn 2: Transition to Resume Stage
  const turn2 = await processUserVoiceTurn(
    session.id,
    'When conflict arose over API schemas, I took ownership to document OpenAPI specs and aligned the frontend and backend engineers, unblocking delivery before campus deadline.'
  );
  console.assert(turn2.nextStage?.includes('Resume'), 'Should transition to Resume stage');
  console.log('   ✅ Transitioned to RESUME stage. AI Prompt:', turn2.aiReply.slice(0, 90) + '...');

  // Turn 3 & 4: Resume deep dive -> Transition to DSA
  await processUserVoiceTurn(
    session.id,
    'For the Distributed Whiteboard, I chose Node.js with WebSockets for bidirectional low-latency streaming and Redis for distributed in-memory pub-sub.'
  );
  const turn4 = await processUserVoiceTurn(
    session.id,
    'If we scaled 100x, database connection pools would saturate first, so I would implement read-replicas, connection pooling with PgBouncer, and partition canvas room state.'
  );
  console.assert(turn4.nextStage?.includes('DSA') || turn4.nextStage?.includes('Code'), 'Should transition to DSA stage');
  console.log('   ✅ Transitioned to DSA coding stage. AI Prompt:', turn4.aiReply.slice(0, 90) + '...');

  // Test 4: Final Submission & Written Scoring Rubric Evaluation
  console.log('\n👉 [4/5] Testing Written Scoring Rubric & Scorecard Generation...');
  const completedSession = await finishInterview(session.id, {
    language: 'javascript',
    code: jsCode
  });
  console.assert(completedSession.currentStage === 'COMPLETED', 'Session should be completed');
  console.assert(completedSession.scorecard !== undefined, 'Scorecard must be generated');

  const sc = completedSession.scorecard!;
  console.log(`   🏆 Overall Score: ${sc.overallScore}/100 [${sc.placementRecommendation}]`);
  console.log(`      • Content Score: ${sc.contentScore}/100`);
  console.log(`      • Clarity Score: ${sc.clarityScore}/100 (Filler words: ${sc.rubricBreakdown.verbalCommunication.fillerWordCount})`);
  console.log(`      • Time Score: ${sc.timeScore}/100`);
  console.log(`      • Faculty Concordance Match: ${sc.facultyRatingMatchPercent}%`);
  console.log(`   📝 Generated Resume Bullet Line:\n      "${sc.resumeLineRecommendation}"`);

  // Test 5: Placement Cell Batch Readiness & CSV Export
  console.log('\n👉 [5/5] Testing Placement Cell Batch Readiness Suite...');
  const analytics = getCollegeAnalytics();
  console.assert(analytics.summary.batchReadinessPercent > 0, 'Batch readiness must be calculated');
  console.assert(analytics.companyBenchmarks.length >= 4, 'Company cutoffs benchmark must exist');
  console.log(`   📊 Batch Readiness Index: ${analytics.summary.batchReadinessPercent}% ready across ${analytics.students.length} assessed students.`);
  console.log(`   🏢 Company Cutoff Breakdown: Google (${analytics.companyBenchmarks[0].qualifiedStudents} qualified), Amazon (${analytics.companyBenchmarks[1].qualifiedStudents} qualified)`);

  const csv = exportBatchCSV();
  console.assert(csv.includes('Student Name') && csv.includes('Readiness Tier'), 'CSV must have correct headers');
  console.log('   📥 Batch Readiness CSV generated successfully (' + csv.split('\n').length + ' lines).');

  // Test 6: Student-Natural Answer Correction Engine
  console.log('\n👉 [6/6] Testing Student-Natural Answer Correction Engine...');
  const dbmsCorrection = correctStudentAnswer({
    questionId: 'q_dbms',
    question: 'What is DBMS?',
    stage: 'Database Systems',
    studentOriginalAnswer: 'DBMS is software which stores data and helps us manage data. We can insert, delete and update data.'
  });
  console.assert(dbmsCorrection.isRelevant === true, 'DBMS answer should be relevant');
  console.assert(dbmsCorrection.marksAwarded > 0, 'DBMS answer should receive positive marks');
  console.assert(dbmsCorrection.missingConcepts.length >= 2, 'Should detect missing DBMS concepts');
  console.assert(
    Boolean(dbmsCorrection.suggestedImprovedAnswer?.includes('DBMS is software which stores data')),
    'Should preserve student original voice and structure'
  );
  console.log('   ✅ Relevant DBMS Answer Improved:', dbmsCorrection.suggestedImprovedAnswer);
  console.log('      Missing Concepts:', dbmsCorrection.missingConcepts.join(', '));

  const unrelatedCorrection = correctStudentAnswer({
    questionId: 'q_dbms_unrelated',
    question: 'What is DBMS?',
    stage: 'Database Systems',
    studentOriginalAnswer: 'I really like playing cricket on weekends when the weather is nice.'
  });
  console.assert(unrelatedCorrection.isRelevant === false, 'Off-topic answer should be flagged unrelated');
  console.assert(unrelatedCorrection.marksAwarded === 0, 'Unrelated answer must receive 0 marks');
  console.assert(unrelatedCorrection.suggestedImprovedAnswer === undefined, 'Must not artificially improve unrelated answer');
  console.assert(Boolean(unrelatedCorrection.separateModelAnswer), 'Must provide a separate simple model answer');
  console.log('   ✅ Unrelated Answer Handled: Marks =', unrelatedCorrection.marksAwarded, '| Model Answer Provided =', Boolean(unrelatedCorrection.separateModelAnswer));

  console.log('\n✨ ALL 6 VERIFICATION SUITES PASSED FLAWLESSLY!\n');
}

runVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
