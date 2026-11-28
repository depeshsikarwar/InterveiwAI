import React, { useState, useEffect } from 'react';
import {
  Mic,
  Code2,
  PlayCircle,
  Award,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Building,
  History,
  Bell,
  Settings,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PlacementPassport, InterviewSession, InterviewConfig, DSAProblem } from '../../types';
import {
  getStudentPassport,
  startInterviewSession,
  getDSAProblems,
  fetchRoleSettings
} from '../../services/api';
import { InterviewConfigurator } from '../interview/InterviewConfigurator';
import { VoiceInterviewRoom } from '../interview/VoiceInterviewRoom';
import { ScorecardView } from '../scorecard/ScorecardView';
import { PlacementPassportView } from '../passport/PlacementPassportView';
import { DsaCodeEditor } from '../coding/DsaCodeEditor';
import { RoleSettingsPage, applyTheme } from '../settings/RoleSettingsPage';

export const StudentWorkspace: React.FC = () => {
  const { user, currentPath, navigate } = useAuth();
  const [passport, setPassport] = useState<PlacementPassport | null>(null);
  const [dsaProblems, setDsaProblems] = useState<DSAProblem[]>([]);
  const [activeSession, setActiveSession] = useState<InterviewSession | null>(null);
  const [history, setHistory] = useState<InterviewSession[]>([]);
  const [isStarting, setIsStarting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [presetCompany, setPresetCompany] = useState('Google');
  const [presetRole, setPresetRole] = useState('Software Engineer');
  const [studentSettings, setStudentSettings] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    Promise.all([
      getStudentPassport(user.id),
      getDSAProblems(),
      fetchRoleSettings().catch(() => null)
    ])
      .then(([p, probs, roleSettings]) => {
        setPassport(p);
        setDsaProblems(probs);
        if (roleSettings?.settings) {
          setStudentSettings(roleSettings.settings);
          if (roleSettings.settings.theme) applyTheme(roleSettings.settings.theme);
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [user?.id, currentPath]);

  const handleLaunchInterview = async (config: InterviewConfig) => {
    if (!user) return;
    setIsStarting(true);
    try {
      const session = await startInterviewSession({
        studentId: user.id,
        studentName: user.name,
        config
      });
      setActiveSession(session);
      navigate('/student/ai-interview');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsStarting(false);
    }
  };

  const handleCompleteInterview = (completed: InterviewSession) => {
    setActiveSession(completed);
    setHistory(prev => [completed, ...prev]);
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-400 text-sm">
        Loading your Student Preparation Workspace...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-950/40 border border-rose-500/30 p-4 rounded-2xl text-rose-300 text-xs">
        {error}
      </div>
    );
  }

  // AI Interview Route
  if (currentPath === '/student/ai-interview') {
    if (!activeSession) {
      return (
        <InterviewConfigurator
          initialCompany={presetCompany}
          initialRole={presetRole}
          initialLanguage={studentSettings?.preferredLanguage}
          initialDuration={studentSettings?.defaultDurationMinutes}
          initialDifficulty={studentSettings?.preferredDifficulty}
          studentName={user?.name || 'Student'}
          onLaunch={handleLaunchInterview}
          isLoading={isStarting}
        />
      );
    }
    if (activeSession.currentStage !== 'COMPLETED') {
      return (
        <VoiceInterviewRoom
          initialSession={activeSession}
          onInterviewComplete={handleCompleteInterview}
        />
      );
    }
    return (
      <ScorecardView
        session={activeSession}
        onRetake={() => setActiveSession(null)}
        onGoToPlacementPortal={() => navigate('/student/overview')}
      />
    );
  }

  // Placement Passport Route
  if (currentPath === '/student/passport') {
    return (
      <PlacementPassportView
        studentId={user!.id}
        onStartTailoredInterview={(company, role) => {
          setPresetCompany(company);
          setPresetRole(role);
          setActiveSession(null);
          navigate('/student/ai-interview');
        }}
      />
    );
  }

  // Coding Arena Route
  if (currentPath === '/student/coding-arena') {
    const prob = dsaProblems[0];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-white">Coding Arena</h1>
            <p className="text-xs text-slate-400">Practice DSA problems in the isolated Judge0-compatible sandbox.</p>
          </div>
        </div>
        {prob ? (
          <DsaCodeEditor
            problem={prob}
            onSubmitFinal={() => alert('Solution executed and saved to your practice log!')}
          />
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
            No coding problems loaded yet.
          </div>
        )}
      </div>
    );
  }

  // Practice / Company Prep / Skills / Roadmap / History / Notifications / Settings
  if (currentPath === '/student/company-prep') {
    const companies = passport?.preferences.targetCompanies || ['Google', 'Amazon', 'Microsoft', 'TCS Digital'];
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-white">Company Preparation Kits</h1>
          <p className="text-xs text-slate-400">Launch tailored voice interviews calibrated for your target recruiters.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map(comp => (
            <div key={comp} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-base">{comp}</span>
                <Building className="w-4 h-4 text-indigo-400" />
              </div>
              <p className="text-xs text-slate-400">Includes company-specific behavioural rubric, resume defense, and DSA round.</p>
              <button
                onClick={() => {
                  setPresetCompany(comp);
                  setActiveSession(null);
                  navigate('/student/ai-interview');
                }}
                className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <span>Start {comp} Mock</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/student/skills') {
    const skills = passport?.skills || [];
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-white">My Skills Assessment</h1>
          <p className="text-xs text-slate-400">Verified assessment scores vs. resume-declared skills.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map((s, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="font-bold text-white text-sm">{s.name}</div>
                <div className="text-[11px] text-slate-400">{s.category} • {s.source}</div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                s.isVerified
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}>
                {s.isVerified ? `${s.score || 85}% Verified` : 'Needs Verification'}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/student/roadmap' || currentPath === '/student/practice') {
    const tasks = [
      { day: 'Today', title: 'Complete 1 Mixed Placement Voice Mock', tag: 'Voice Room', action: () => navigate('/student/ai-interview') },
      { day: 'Day 2', title: 'Solve Two Sum & Valid Parentheses in O(N)', tag: 'Coding Arena', action: () => navigate('/student/coding-arena') },
      { day: 'Day 3', title: 'Verify self-reported skills on Placement Passport', tag: 'Passport', action: () => navigate('/student/passport') }
    ];
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-white">
            {currentPath === '/student/practice' ? 'Guided Practice Hub' : 'Personalized Learning Roadmap'}
          </h1>
          <p className="text-xs text-slate-400">Actionable milestones based on your weak topics and target roles.</p>
        </div>
        <div className="space-y-3">
          {tasks.map((t, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase text-indigo-400">{t.day} • {t.tag}</span>
                <div className="text-sm font-bold text-white mt-0.5">{t.title}</div>
              </div>
              <button
                onClick={t.action}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Start Task
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/student/history') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-white">Interview History</h1>
          <p className="text-xs text-slate-400">Review your completed mock interviews and answer correction reports.</p>
        </div>
        {history.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center space-y-3">
            <History className="w-8 h-8 text-slate-500 mx-auto" />
            <div className="text-sm font-bold text-white">No completed interviews in this session yet</div>
            <p className="text-xs text-slate-400">Start an AI Voice Interview to generate your first evidence-backed scorecard.</p>
            <button
              onClick={() => {
                setActiveSession(null);
                navigate('/student/ai-interview');
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
            >
              Start AI Interview
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map(h => (
              <div key={h.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white text-sm">{h.config.targetCompany} — {h.config.jobRole}</div>
                  <div className="text-xs text-slate-400">{h.config.interviewType} • Score: {h.scorecard?.overallScore || 0}/100</div>
                </div>
                <button
                  onClick={() => {
                    setActiveSession(h);
                    navigate('/student/ai-interview');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                >
                  View Scorecard
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (currentPath === '/student/settings') {
    return <RoleSettingsPage />;
  }

  // Default: /student/overview
  const latestScore = history[0]?.scorecard?.overallScore ?? passport?.readinessScore ?? 0;
  const verifiedSkills = (passport?.skills || []).filter(s => s.isVerified);
  const weakSkills = (passport?.skills || []).filter(s => !s.isVerified).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-purple-950/60 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Student Preparation Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            {user?.department} • Class of {user?.graduationYear || 2026}. Keep building momentum for your target companies.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              setActiveSession(null);
              navigate('/student/ai-interview');
            }}
            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-2 shadow-lg shadow-indigo-600/30 cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            <span>Start AI Interview</span>
          </button>
          <button
            onClick={() => navigate('/student/coding-arena')}
            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center space-x-2 cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 text-emerald-400" />
            <span>Continue Practice</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase flex items-center justify-between">
            <span>Placement Readiness</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">{passport?.readinessScore || 0}%</div>
          <div className="text-[11px] text-slate-400">Overall passport readiness</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase flex items-center justify-between">
            <span>Previous Interview Score</span>
            <Award className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-black text-white">{latestScore}/100</div>
          <div className="text-[11px] text-slate-400">{history.length > 0 ? 'Latest session' : 'Baseline assessment'}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase flex items-center justify-between">
            <span>Verified Skills</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">{verifiedSkills.length}</div>
          <div className="text-[11px] text-slate-400">Independently assessed</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase flex items-center justify-between">
            <span>Topics to Strengthen</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-white">{weakSkills.length}</div>
          <div className="text-[11px] text-slate-400">Unverified or needs practice</div>
        </div>
      </div>

      {/* Weak Topics & Upcoming Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Weak / Unverified Topics & Improvement Plan</span>
          </h3>
          <div className="space-y-2.5 text-xs">
            {weakSkills.map((s, idx) => (
              <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">{s.name}</div>
                  <div className="text-[11px] text-slate-400">{s.category} • Practice in Technical or DSA Voice Room</div>
                </div>
                <button
                  onClick={() => navigate('/student/ai-interview')}
                  className="px-3 py-1 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold cursor-pointer"
                >
                  Practise
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Upcoming Practice Tasks</span>
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-white">Mixed Placement Mock (Google SDE-1)</div>
                <div className="text-[11px] text-slate-400">HR + Resume Defense + Live DSA</div>
              </div>
              <button
                onClick={() => {
                  setActiveSession(null);
                  navigate('/student/ai-interview');
                }}
                className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"
              >
                Launch
              </button>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-white">Review Placement Passport Evidence</div>
                <div className="text-[11px] text-slate-400">Keep GitHub & resume projects up to date</div>
              </div>
              <button
                onClick={() => navigate('/student/passport')}
                className="px-3 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold cursor-pointer"
              >
                Open
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
