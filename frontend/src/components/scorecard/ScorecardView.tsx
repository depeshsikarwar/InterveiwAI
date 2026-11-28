import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Mic,
  Layers,
  Copy,
  Check,
  RefreshCw,
  GraduationCap,
  BookOpen,
  Calendar,
  Quote,
  Sparkles,
  XCircle
} from 'lucide-react';
import { InterviewSession } from '../../types';

interface ScorecardViewProps {
  session: InterviewSession;
  onRetake: () => void;
  onGoToPlacementPortal: () => void;
}

export const ScorecardView: React.FC<ScorecardViewProps> = ({
  session,
  onRetake,
  onGoToPlacementPortal
}) => {
  const [copied, setCopied] = React.useState(false);
  const scorecard = session.scorecard;

  useEffect(() => {
    if (scorecard && scorecard.overallScore >= 70) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }
  }, [scorecard]);

  if (!scorecard) return null;

  const copyResumeLine = () => {
    navigator.clipboard.writeText(scorecard.resumeLineRecommendation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Strong Hire':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30';
      case 'Hire':
        return 'text-indigo-400 bg-indigo-950/40 border-indigo-500/30';
      case 'Borderline / Needs Practice':
        return 'text-amber-400 bg-amber-950/40 border-amber-500/30';
      default:
        return 'text-rose-400 bg-rose-950/40 border-rose-500/30';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2">
              <Award className="w-4 h-4" />
              <span>Evidence-Backed Interview Evaluation</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Performance & Evidence Scorecard
            </h1>
            <p className="mt-1 text-slate-400 text-sm">
              Candidate: <strong className="text-slate-200">{session.studentName}</strong> •{' '}
              <strong className="text-slate-200">{session.config.targetCompany}</strong> ({session.config.jobRole})
            </p>
          </div>

          <div className="flex flex-col items-center bg-slate-950/80 p-5 rounded-2xl border border-slate-800 shadow-inner min-w-[180px]">
            <span className="text-xs uppercase font-bold text-slate-400 mb-1">Overall Score</span>
            <div className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-tr from-indigo-400 via-white to-purple-400">
              {scorecard.overallScore}<span className="text-2xl text-slate-500 font-normal">/100</span>
            </div>
            <span className={`mt-2 px-3 py-0.5 rounded-full text-xs font-bold border ${getTierColor(scorecard.placementRecommendation)}`}>
              {scorecard.placementRecommendation}
            </span>
          </div>
        </div>
      </div>

      {/* Tri-Score Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Content Quality (45%)</span>
            </span>
            <span className="text-2xl font-black text-white">{scorecard.contentScore}</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${scorecard.contentScore}%` }} />
          </div>
          <p className="text-xs text-slate-400">Technical accuracy, STAR structure, and algorithmic correctness.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Mic className="w-4 h-4 text-emerald-400" />
              <span>Clarity & Speech (30%)</span>
            </span>
            <span className="text-2xl font-black text-white">{scorecard.clarityScore}</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${scorecard.clarityScore}%` }} />
          </div>
          <p className="text-xs text-slate-400">Filler word suppression, pacing ({scorecard.evidence?.fillerWordMetrics?.wordsPerMinute || 130} WPM), and articulation.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Clock className="w-4 h-4 text-purple-400" />
              <span>Time & Pacing (25%)</span>
            </span>
            <span className="text-2xl font-black text-white">{scorecard.timeScore}</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-purple-500 h-full rounded-full" style={{ width: `${scorecard.timeScore}%` }} />
          </div>
          <p className="text-xs text-slate-400">Concise delivery and problem completion efficiency.</p>
        </div>
      </div>

      {/* Evidence Behind Your Scores */}
      {scorecard.evidence && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Quote className="w-4 h-4 text-indigo-400" />
              <span>Evidence Behind Your Scores</span>
            </h3>
            <div className="flex items-center space-x-2 text-[11px]">
              <span className={`px-2 py-0.5 rounded border ${scorecard.evidence.starCompliance.situationFound ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                S: {scorecard.evidence.starCompliance.situationFound ? '✓' : '✗'}
              </span>
              <span className={`px-2 py-0.5 rounded border ${scorecard.evidence.starCompliance.taskFound ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                T: {scorecard.evidence.starCompliance.taskFound ? '✓' : '✗'}
              </span>
              <span className={`px-2 py-0.5 rounded border ${scorecard.evidence.starCompliance.actionFound ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                A: {scorecard.evidence.starCompliance.actionFound ? '✓' : '✗'}
              </span>
              <span className={`px-2 py-0.5 rounded border ${scorecard.evidence.starCompliance.resultFound ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'}`}>
                R: {scorecard.evidence.starCompliance.resultFound ? '✓' : '✗'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {scorecard.evidence.directQuotes.map((item, idx) => (
              <div key={idx} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="italic text-slate-300 border-l-2 border-indigo-500 pl-3">
                  "{item.quote}"
                </div>
                <div className={`font-semibold ${item.impact === 'positive' ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {item.analysis}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question-by-Question Student-Natural Answer Correction Report */}
      {scorecard.questionCorrections && scorecard.questionCorrections.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Question-by-Question Answer Correction (Your Voice, Improved)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Preserves your natural speaking style while fixing errors and adding missing technical concepts.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {scorecard.questionCorrections.map((qc, idx) => (
              <div key={qc.questionId} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                {/* 1. Interview Question & 3. Marks Awarded */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      Question {idx + 1} • {qc.stage}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1 leading-snug">{qc.question}</h4>
                  </div>
                  <div className={`px-3 py-1.5 rounded-xl border font-mono font-bold shrink-0 ${
                    !qc.isRelevant
                      ? 'bg-rose-950/40 border-rose-500/30 text-rose-400'
                      : qc.marksAwarded >= 8
                      ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                      : 'bg-indigo-950/40 border-indigo-500/30 text-indigo-300'
                  }`}>
                    {qc.marksAwarded} / {qc.maxMarks} Marks
                  </div>
                </div>

                {/* Unrelated Answer Alert */}
                {!qc.isRelevant && qc.relevanceExplanation && (
                  <div className="bg-rose-950/30 border border-rose-500/30 p-3 rounded-xl text-rose-300 flex items-start space-x-2">
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <strong>Unrelated Response (0 Marks):</strong> {qc.relevanceExplanation}
                    </div>
                  </div>
                )}

                {/* 2. Student Original Answer vs 7. Suggested Improved / Separate Model Answer */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-900/70 p-4 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Your Original Answer
                    </div>
                    <p className="text-slate-300 leading-relaxed italic">"{qc.studentOriginalAnswer}"</p>
                  </div>

                  {qc.isRelevant && qc.suggestedImprovedAnswer ? (
                    <div className="bg-emerald-950/20 p-4 rounded-xl border border-emerald-500/30 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        Suggested Improved Answer (Preserving Your Voice)
                      </div>
                      <p className="text-emerald-100 leading-relaxed">"{qc.suggestedImprovedAnswer}"</p>
                    </div>
                  ) : (
                    <div className="bg-indigo-950/20 p-4 rounded-xl border border-indigo-500/30 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                        Separate Simple Model Answer (Concept Guide)
                      </div>
                      <p className="text-indigo-100 leading-relaxed">"{qc.separateModelAnswer}"</p>
                    </div>
                  )}
                </div>

                {/* 4. Correct, 5. Incorrect, 6. Missing Concepts */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 space-y-1">
                    <div className="font-bold text-emerald-400 text-[11px]">What You Got Right</div>
                    {qc.correctPoints.length > 0 ? (
                      <ul className="space-y-1 text-slate-300 list-disc pl-4">
                        {qc.correctPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                      </ul>
                    ) : (
                      <p className="text-slate-500">No relevant points covered.</p>
                    )}
                  </div>

                  <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 space-y-1">
                    <div className="font-bold text-rose-400 text-[11px]">What Was Incorrect</div>
                    {qc.incorrectPoints.length > 0 ? (
                      <ul className="space-y-1 text-slate-300 list-disc pl-4">
                        {qc.incorrectPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                      </ul>
                    ) : (
                      <p className="text-emerald-400/80">No technical inaccuracies detected.</p>
                    )}
                  </div>

                  <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 space-y-1">
                    <div className="font-bold text-amber-400 text-[11px]">Missing Terms & Concepts</div>
                    {qc.missingConcepts.length > 0 ? (
                      <ul className="space-y-1 text-slate-300 list-disc pl-4">
                        {qc.missingConcepts.map((mc, i) => <li key={i}>{mc}</li>)}
                      </ul>
                    ) : (
                      <p className="text-emerald-400/80">All key concepts included!</p>
                    )}
                  </div>
                </div>

                {/* 8. Why Improved Answer Is Better */}
                <div className="bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-800 text-slate-300">
                  <strong className="text-indigo-400">Why this is better:</strong> {qc.whyBetterExplanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Faculty Calibration */}
      <div className="bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2 text-xs font-bold text-indigo-300">
            <GraduationCap className="w-4 h-4" />
            <span>Faculty Concordance Calibration</span>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold">
            {scorecard.facultyRatingMatchPercent}% Rubric Match with Senior Faculty Panels
          </div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
          <div className="text-xs font-mono text-indigo-200 select-all">
            "{scorecard.resumeLineRecommendation}"
          </div>
          <button
            onClick={copyResumeLine}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center space-x-1.5 transition shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Rubric Breakdown */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-indigo-400" />
          <span>Stage-by-Stage Rubric Breakdown</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">1. Behavioral & HR Round</span>
              <span className="font-mono text-indigo-400 font-bold">{scorecard.rubricBreakdown.hrCompetence.score}/100</span>
            </div>
            <div className="text-slate-400">{scorecard.rubricBreakdown.hrCompetence.feedback}</div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">2. Resume Technical Defense</span>
              <span className="font-mono text-indigo-400 font-bold">{scorecard.rubricBreakdown.resumeCredibility.score}/100</span>
            </div>
            <div className="text-slate-400">{scorecard.rubricBreakdown.resumeCredibility.feedback}</div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">3. DSA & Algorithmic Efficiency</span>
              <span className="font-mono text-indigo-400 font-bold">{scorecard.rubricBreakdown.dsaAlgorithmicEfficiency.score}/100</span>
            </div>
            <div className="text-slate-400">{scorecard.rubricBreakdown.dsaAlgorithmicEfficiency.feedback}</div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">4. Speech & Verbal Cadence</span>
              <span className="font-mono text-indigo-400 font-bold">{scorecard.rubricBreakdown.verbalCommunication.score}/100</span>
            </div>
            <div className="text-slate-400">{scorecard.rubricBreakdown.verbalCommunication.feedback}</div>
          </div>
        </div>
      </div>

      {/* Strengths & Roadmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h4 className="font-bold text-sm text-white flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Demonstrated Strengths</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300">
            {scorecard.strengths.map((s, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>

          <h4 className="font-bold text-sm text-white flex items-center space-x-2 pt-3 border-t border-slate-800">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>High-Priority Areas to Fix</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300">
            {scorecard.areasForImprovement.map((a, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="text-amber-400 font-bold">•</span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h4 className="font-bold text-sm text-white flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Tailored 4-Day Preparation Roadmap</span>
          </h4>
          <div className="space-y-2.5">
            {scorecard.tailoredActionPlan.map(item => (
              <div key={item.day} className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                <div className="text-indigo-400 font-bold text-[11px] mb-1">
                  Day {item.day}: {item.focusArea}
                </div>
                <p className="text-slate-300">{item.task}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <button
          onClick={onRetake}
          className="w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center space-x-2 transition cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Configure Another Interview</span>
        </button>

        <button
          onClick={onGoToPlacementPortal}
          className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition cursor-pointer"
        >
          <GraduationCap className="w-4 h-4" />
          <span>View Placement Cell Dashboard</span>
        </button>
      </div>
    </div>
  );
};
