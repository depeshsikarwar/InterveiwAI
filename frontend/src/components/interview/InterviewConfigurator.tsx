import React, { useState } from 'react';
import {
  Mic,
  Building,
  Briefcase,
  Sliders,
  Clock,
  Globe,
  Sparkles,
  ArrowRight,
  Code2,
  Users,
  Layers,
  FileText,
  Cpu,
  Target,
  ShieldCheck
} from 'lucide-react';
import { InterviewConfig, InterviewType, InterviewDifficulty } from '../../types';

interface InterviewConfiguratorProps {
  initialCompany?: string;
  initialRole?: string;
  initialLanguage?: string;
  initialDuration?: number;
  initialDifficulty?: InterviewDifficulty;
  studentName: string;
  onLaunch: (config: InterviewConfig) => void;
  isLoading: boolean;
}

const INTERVIEW_TYPES: Array<{
  id: InterviewType;
  label: string;
  desc: string;
  icon: any;
}> = [
  { id: 'MIXED_PLACEMENT', label: 'Mixed Placement', desc: 'HR + Resume + Live DSA', icon: Layers },
  { id: 'HR', label: 'HR Interview', desc: 'Culture, values & vision', icon: Users },
  { id: 'RESUME_BASED', label: 'Resume-Based', desc: 'Your actual projects & stack', icon: FileText },
  { id: 'DSA', label: 'DSA Coding', desc: 'Live code editor & Big-O', icon: Code2 },
  { id: 'TECHNICAL', label: 'Core Technical', desc: 'OS, DBMS, CN & OOP', icon: Cpu },
  { id: 'SYSTEM_DESIGN', label: 'System Design', desc: 'Scale, caching & DBs', icon: Sliders },
  { id: 'PROJECT_DISCUSSION', label: 'Project Deep-Dive', desc: 'Security & architecture', icon: ShieldCheck },
  { id: 'BEHAVIOURAL', label: 'Behavioural (STAR)', desc: 'Ambiguity & leadership', icon: Sparkles },
  { id: 'COMPANY_SPECIFIC', label: 'Company-Specific', desc: 'Amazon LP / Google GCA', icon: Target },
];

const COMPANIES = [
  'Google',
  'Amazon',
  'Microsoft',
  'Goldman Sachs',
  'Flipkart',
  'TCS Digital',
  'Infosys SP',
  'Uber'
];

const ROLES = [
  'Software Engineer',
  'SDE-1 (Full Stack)',
  'Backend Systems Engineer',
  'Frontend Engineer',
  'Data & AI Engineer'
];

export const InterviewConfigurator: React.FC<InterviewConfiguratorProps> = ({
  initialCompany = 'Google',
  initialRole = 'Software Engineer',
  initialLanguage = 'English',
  initialDuration = 30,
  initialDifficulty = 'Medium',
  studentName,
  onLaunch,
  isLoading
}) => {
  const [targetCompany, setTargetCompany] = useState(initialCompany);
  const [jobRole, setJobRole] = useState(initialRole);
  const [interviewType, setInterviewType] = useState<InterviewType>('MIXED_PLACEMENT');
  const [difficulty, setDifficulty] = useState<InterviewDifficulty>(initialDifficulty);
  const [durationMinutes, setDurationMinutes] = useState(initialDuration);
  const [language, setLanguage] = useState(initialLanguage);
  const [questionCount, setQuestionCount] = useState(3);

  const handleStart = () => {
    onLaunch({
      targetCompany,
      jobRole,
      interviewType,
      difficulty,
      durationMinutes,
      language,
      questionCount,
      topics: [interviewType, targetCompany, jobRole]
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Hero Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>INTERVIEW OS • Practise. Understand. Improve. Get Placement-Ready.</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          AI Voice Interview Room
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm">
          Welcome, <strong className="text-white">{studentName}</strong>. Choose from 9 specialized interview formats calibrated to your Placement Passport and target campus recruiters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 9 Interview Types */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Mic className="w-4 h-4 text-indigo-400" />
            <span>1. Select Interview Type (9 Modes)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {INTERVIEW_TYPES.map(type => {
              const Icon = type.icon;
              const isSelected = interviewType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setInterviewType(type.id)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-600/10'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isSelected ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <div>
                    <div className="font-bold text-xs">{type.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{type.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Company, Role, Difficulty, Duration, Language */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <span>2. Configure Session Parameters</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 font-medium block mb-1 flex items-center space-x-1">
                <Building className="w-3.5 h-3.5" /> <span>Target Company</span>
              </label>
              <select
                value={targetCompany}
                onChange={e => setTargetCompany(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              >
                {COMPANIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-400 font-medium block mb-1 flex items-center space-x-1">
                <Briefcase className="w-3.5 h-3.5" /> <span>Job Role</span>
              </label>
              <select
                value={jobRole}
                onChange={e => setJobRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              >
                {ROLES.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 font-medium block mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value as InterviewDifficulty)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Easy">Easy (Fresher)</option>
                  <option value="Medium">Medium (SDE-1)</option>
                  <option value="Hard">Hard (Tier-1)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 font-medium block mb-1 flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5" /> <span>Duration</span>
                </label>
                <select
                  value={durationMinutes}
                  onChange={e => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 font-medium block mb-1 flex items-center space-x-1">
                  <Globe className="w-3.5 h-3.5" /> <span>Language</span>
                </label>
                <select
                  value={language}
                  onChange={e => setLanguage(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="English">English (Global)</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Hinglish">Hinglish Friendly</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 font-medium block mb-1">Questions</label>
                <select
                  value={questionCount}
                  onChange={e => setQuestionCount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>
                  <option value={8}>8 Questions</option>
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={handleStart}
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition disabled:opacity-50 cursor-pointer mt-4"
          >
            <span>{isLoading ? 'Initializing AI Voice Room...' : 'Launch AI Voice Interview'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
