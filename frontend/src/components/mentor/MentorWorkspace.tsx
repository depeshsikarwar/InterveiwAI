import React, { useState, useEffect } from 'react';
import { UserCheck, CheckCircle2, MessageSquare, Sparkles, Send } from 'lucide-react';
import { MentorEvaluation } from '../../types';
import { getMentorEvaluations, submitMentorEvaluation } from '../../services/api';

export const MentorWorkspace: React.FC = () => {
  const [evaluations, setEvaluations] = useState<MentorEvaluation[]>([]);
  const [humanScore, setHumanScore] = useState(86);
  const [concordance, setConcordance] = useState<'Concur' | 'Minor Adjustment' | 'Override Required'>('Concur');
  const [comments, setComments] = useState('');
  const [actionablePlan, setActionablePlan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadEvaluations();
  }, []);

  const loadEvaluations = async () => {
    try {
      const data = await getMentorEvaluations();
      setEvaluations(data);
    } catch (err) {
      console.error('Failed to load mentor evaluations:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comments.trim()) return;
    setIsSubmitting(true);
    try {
      await submitMentorEvaluation({
        sessionId: 'session_' + Date.now().toString(36),
        mentorId: 'usr_mentor_1',
        mentorName: 'Prof. Sunita Kulkarni',
        humanScore,
        aiConcordanceRating: concordance,
        facultyComments: comments,
        actionablePlan: actionablePlan || 'Complete 2 additional timed system design drills.'
      });
      setComments('');
      setActionablePlan('');
      await loadEvaluations();
    } catch (err: any) {
      alert('Failed to submit evaluation: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-gradient-to-r from-purple-950/50 via-slate-900 to-slate-900 border border-purple-500/30 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold mb-2">
          <UserCheck className="w-3.5 h-3.5" />
          <span>Mentor & Faculty Calibration Suite</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          AI vs. Human Faculty Evaluation Workspace
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
          "Don't replace human judgment. Support students, mentors and placement officers." Review AI-scored sessions, calibrate concordance, and endorse personalized student remediation plans.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Submit New Faculty Evaluation */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Submit Faculty Assessment Calibration</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-400 font-medium block mb-1">
                Human Faculty Score (0 - 100): <strong className="text-white">{humanScore}</strong>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={humanScore}
                onChange={e => setHumanScore(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>

            <div>
              <label className="text-slate-400 font-medium block mb-1">AI Rubric Concordance</label>
              <select
                value={concordance}
                onChange={e => setConcordance(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="Concur">Concur (AI Rubric matches Faculty Judgment)</option>
                <option value="Minor Adjustment">Minor Adjustment (+/- 5 pts)</option>
                <option value="Override Required">Override Required</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 font-medium block mb-1">Faculty Review Comments</label>
              <textarea
                required
                rows={3}
                value={comments}
                onChange={e => setComments(e.target.value)}
                placeholder="Evaluate student's technical depth, clarity, and problem-solving..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="text-slate-400 font-medium block mb-1">Recommended Improvement Plan</label>
              <input
                type="text"
                value={actionablePlan}
                onChange={e => setActionablePlan(e.target.value)}
                placeholder="e.g. Practice HashMap edge cases & STAR storytelling"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center justify-center space-x-2 transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Saving...' : 'Save Faculty Evaluation'}</span>
            </button>
          </form>
        </div>

        {/* Right: Calibration History */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <span>Recent Faculty Calibration Reviews</span>
          </h3>

          <div className="space-y-4 text-xs">
            {evaluations.map(ev => (
              <div key={ev.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-bold text-white">{ev.mentorName}</span>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-bold">
                      Human Score: {ev.humanScore}/100
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold flex items-center space-x-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{ev.aiConcordanceRating}</span>
                    </span>
                  </div>
                </div>
                <p className="text-slate-300 leading-relaxed">{ev.facultyComments}</p>
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-indigo-300">
                  <strong>Action Plan:</strong> {ev.actionablePlan}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
