import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Users,
  ClipboardList,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Send,
  BookOpen,
  Sliders,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { MentorEvaluation } from '../../types';
import {
  getMentorStudents,
  getMentorEvaluations,
  submitMentorEvaluation,
  getDSAProblems
} from '../../services/api';
import { RoleSettingsPage } from '../settings/RoleSettingsPage';

export const MentorWorkspaceRouter: React.FC = () => {
  const { user, currentPath, navigate } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<MentorEvaluation[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [humanScore, setHumanScore] = useState(86);
  const [concordance, setConcordance] = useState<'Concur' | 'Minor Adjustment' | 'Override Required'>('Concur');
  const [comments, setComments] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [st, ev, probs] = await Promise.all([
        getMentorStudents(),
        getMentorEvaluations(),
        getDSAProblems().catch(() => [])
      ]);
      setStudents(st);
      setEvaluations(ev);
      setQuestions(probs);
      if (st.length > 0 && !selectedStudentId) setSelectedStudentId(st[0].id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (currentPath === '/mentor/settings') {
    return <RoleSettingsPage />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comments.trim()) return;
    setIsSubmitting(true);
    try {
      await submitMentorEvaluation({
        sessionId: selectedStudentId || 'session_assigned',
        mentorId: user?.id || 'usr_mentor_1',
        mentorName: user?.name || 'Mentor',
        humanScore,
        aiConcordanceRating: concordance,
        facultyComments: comments,
        actionablePlan: actionPlan || 'Complete 2 timed Voice DSA sessions.'
      });
      setComments('');
      setActionPlan('');
      await loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-slate-400 text-sm">Loading Assigned Students & Reviews...</div>;
  }

  if (error) {
    return (
      <div className="bg-rose-950/40 border border-rose-500/30 p-4 rounded-2xl text-rose-300 text-xs">
        {error}
      </div>
    );
  }

  const needingAssistance = students.filter(s => s.latestScore < 80 || s.readinessTier === 'At Risk');

  if (currentPath === '/mentor/assigned-students') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-white">Assigned Students ({students.length})</h1>
          <p className="text-xs text-slate-400">Strictly scoped to mentees authorized for {user?.name}.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {students.map(s => (
            <div key={s.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-white text-sm">{s.name}</div>
                <div className="text-slate-400 mt-0.5">{s.branch} • CGPA {s.cgpa}</div>
                <div className="text-indigo-300 mt-1">Target: {s.targetCompany} ({s.targetRole})</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-black text-white">{s.latestScore}%</div>
                <button
                  onClick={() => {
                    setSelectedStudentId(s.id);
                    navigate('/mentor/review-answers');
                  }}
                  className="mt-2 px-3 py-1 rounded-lg bg-purple-600 text-white font-bold cursor-pointer"
                >
                  Review
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/mentor/question-bank') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Mentor Question Bank</h1>
          <p className="text-xs text-slate-400">Curated coding and technical prompts for student practice.</p>
        </div>
        <div className="space-y-3">
          {questions.map(q => (
            <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex justify-between items-center text-xs">
              <div>
                <div className="font-bold text-white text-sm flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-purple-400" />
                  <span>{q.title}</span>
                </div>
                <div className="text-slate-400 mt-1">Tags: {q.companyTags.join(', ')}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-200 font-bold">{q.difficulty}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/mentor/rubrics') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Rubric Management</h1>
          <p className="text-xs text-slate-400">Standardized evaluation weights calibrated between AI and Faculty panels.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
            <div className="flex items-center space-x-2 text-indigo-400 font-bold"><Sliders className="w-4 h-4" /><span>Content & Accuracy</span></div>
            <div className="text-3xl font-black text-white">45%</div>
            <p className="text-slate-400">Technical correctness, STAR structure, and DSA test case pass rate.</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold"><Sliders className="w-4 h-4" /><span>Clarity & Delivery</span></div>
            <div className="text-3xl font-black text-white">30%</div>
            <p className="text-slate-400">Articulation, filler-word density, and natural spoken English.</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
            <div className="flex items-center space-x-2 text-purple-400 font-bold"><Sliders className="w-4 h-4" /><span>Time & Pacing</span></div>
            <div className="text-3xl font-black text-white">25%</div>
            <p className="text-slate-400">Concise answers and timely sandbox code completion.</p>
          </div>
        </div>
      </div>
    );
  }

  if (currentPath === '/mentor/progress-reports') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Student Progress Reports</h1>
          <p className="text-xs text-slate-400">Track improvement across DSA, HR, and Clarity for assigned mentees.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2">Student</th>
                <th className="pb-2">Interviews</th>
                <th className="pb-2">Average</th>
                <th className="pb-2">DSA</th>
                <th className="pb-2">HR</th>
                <th className="pb-2">Clarity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {students.map(s => (
                <tr key={s.id}>
                  <td className="py-2.5 font-bold text-white">{s.name}</td>
                  <td className="py-2.5 font-mono text-slate-300">{s.interviewsCompleted}</td>
                  <td className="py-2.5 font-mono text-emerald-400 font-bold">{s.averageScore}%</td>
                  <td className="py-2.5 font-mono text-indigo-300">{s.dsaScore}</td>
                  <td className="py-2.5 font-mono text-purple-300">{s.hrScore}</td>
                  <td className="py-2.5 font-mono text-teal-300">{s.clarityScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // /mentor/overview, /mentor/assessments, /mentor/review-answers, /mentor/feedback
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
          Mentor & Faculty Evaluation • {currentPath.replace('/mentor/', '').toUpperCase()}
        </div>
        <h1 className="text-2xl font-bold text-white mt-0.5">Faculty Evaluation & Calibration</h1>
        <p className="text-xs text-slate-400 mt-1">
          Showing only students assigned to {user?.name}. Review answers, compare AI vs. human evaluations, and submit feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Assigned Students</span><Users className="w-4 h-4 text-purple-400" /></div>
          <div className="text-3xl font-black text-white mt-1">{students.length}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Completed Reviews</span><ClipboardList className="w-4 h-4 text-indigo-400" /></div>
          <div className="text-3xl font-black text-white mt-1">{evaluations.length}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Needing Assistance</span><AlertTriangle className="w-4 h-4 text-amber-400" /></div>
          <div className="text-3xl font-black text-white mt-1">{needingAssistance.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <UserCheck className="w-4 h-4 text-purple-400" />
            <span>Assigned Students</span>
          </h3>
          <div className="space-y-2.5 text-xs">
            {students.map(s => (
              <div key={s.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">{s.name}</div>
                  <div className="text-[11px] text-slate-400">{s.branch} • Target: {s.targetCompany}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-white">{s.latestScore}/100</div>
                  <div className="text-[10px] text-purple-300">{s.readinessTier}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <span>AI vs. Human Assessment Calibration</span>
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Select Assigned Student</label>
              <select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white">
                {students.map(s => <option key={s.id} value={s.id}>{s.name} (AI Score: {s.latestScore})</option>)}
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Human Score: <strong className="text-white">{humanScore}</strong></label>
              <input type="range" min={0} max={100} value={humanScore} onChange={e => setHumanScore(Number(e.target.value))} className="w-full accent-purple-500" />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Concordance Rating</label>
              <select value={concordance} onChange={e => setConcordance(e.target.value as any)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white">
                <option value="Concur">Concur with AI Rubric</option>
                <option value="Minor Adjustment">Minor Adjustment</option>
                <option value="Override Required">Override Required</option>
              </select>
            </div>
            <textarea required rows={2} value={comments} onChange={e => setComments(e.target.value)} placeholder="Faculty evaluation notes..." className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white" />
            <input type="text" value={actionPlan} onChange={e => setActionPlan(e.target.value)} placeholder="Recommended improvement plan..." className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
            <button type="submit" disabled={isSubmitting} className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center justify-center space-x-2 cursor-pointer">
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Saving...' : 'Submit Evaluation'}</span>
            </button>
          </form>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>Feedback History</span>
        </h3>
        <div className="space-y-3 text-xs">
          {evaluations.map(ev => (
            <div key={ev.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white">{ev.mentorName}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-bold flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Human: {ev.humanScore}/100 • {ev.aiConcordanceRating}</span>
                </span>
              </div>
              <p className="text-slate-300">{ev.facultyComments}</p>
              <div className="text-indigo-300"><strong>Plan:</strong> {ev.actionablePlan}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
