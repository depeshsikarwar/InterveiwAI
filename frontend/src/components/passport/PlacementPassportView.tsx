import React, { useState, useEffect } from 'react';
import {
  Award,
  Upload,
  CheckCircle2,
  ShieldAlert,
  Github,
  Linkedin,
  Globe,
  Sparkles,
  Edit3,
  Save,
  BookOpen,
  Briefcase,
  Code2,
  GraduationCap
} from 'lucide-react';
import { PlacementPassport } from '../../types';
import {
  getStudentPassport,
  updateStudentPassport,
  uploadResumeToPassport
} from '../../services/api';

interface PlacementPassportViewProps {
  studentId: string;
  onStartTailoredInterview: (company: string, role: string) => void;
}

export const PlacementPassportView: React.FC<PlacementPassportViewProps> = ({
  studentId,
  onStartTailoredInterview
}) => {
  const [passport, setPassport] = useState<PlacementPassport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    loadPassport();
  }, [studentId]);

  const loadPassport = async () => {
    setIsLoading(true);
    try {
      const data = await getStudentPassport(studentId);
      setPassport(data);
    } catch (err) {
      console.error('Failed to load passport:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const updated = await uploadResumeToPassport(studentId, file);
      setPassport(updated);
      setSaveMessage('Resume parsed & synced to Placement Passport! Review extracted items below.');
      setTimeout(() => setSaveMessage(null), 4000);
    } catch (err: any) {
      alert('Failed to parse resume: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!passport) return;
    try {
      const updated = await updateStudentPassport(studentId, passport);
      setPassport(updated);
      setIsEditing(false);
      setSaveMessage('Placement Passport saved successfully.');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err: any) {
      alert('Save failed: ' + err.message);
    }
  };

  if (isLoading || !passport) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-400">
        Loading Student Placement Passport...
      </div>
    );
  }

  const verifiedSkillsCount = passport.skills.filter(s => s.isVerified).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold">
            <Award className="w-3.5 h-3.5" />
            <span>Persistent Placement Passport</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {passport.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {passport.degree} • {passport.department} • {passport.college} (Class of {passport.graduationYear})
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-400 font-bold">
              CGPA: {passport.cgpa}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-indigo-300 font-bold">
              {verifiedSkillsCount} Verified Skills • {passport.skills.length - verifiedSkillsCount} Self-Reported / Resume
            </span>
          </div>
        </div>

        {/* Readiness & Resume Upload */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <label className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-indigo-600/20 transition">
            <Upload className="w-4 h-4" />
            <span>{isUploading ? 'Parsing Resume...' : 'Upload PDF / DOCX Resume'}</span>
            <input type="file" accept=".pdf,.docx,.txt" onChange={handleResumeUpload} className="hidden" />
          </label>

          <button
            onClick={() => (isEditing ? handleSaveChanges() : setIsEditing(true))}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            {isEditing ? <Save className="w-4 h-4 text-emerald-400" /> : <Edit3 className="w-4 h-4" />}
            <span>{isEditing ? 'Save Passport' : 'Edit Details'}</span>
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{saveMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Academic, Links, Preferences */}
        <div className="lg:col-span-4 space-y-6">
          {/* Links */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Globe className="w-4 h-4 text-indigo-400" />
              <span>Developer & Portfolio Links</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 flex items-center space-x-1">
                  <Github className="w-3.5 h-3.5" /> <span>GitHub URL</span>
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={passport.links.github || ''}
                    onChange={e => setPassport({ ...passport, links: { ...passport.links, github: e.target.value } })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
                  />
                ) : (
                  <a href={passport.links.github} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline truncate block">
                    {passport.links.github || 'Not linked'}
                  </a>
                )}
              </div>

              <div>
                <label className="text-slate-400 block mb-1 flex items-center space-x-1">
                  <Linkedin className="w-3.5 h-3.5" /> <span>LinkedIn URL</span>
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={passport.links.linkedin || ''}
                    onChange={e => setPassport({ ...passport, links: { ...passport.links, linkedin: e.target.value } })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
                  />
                ) : (
                  <a href={passport.links.linkedin} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline truncate block">
                    {passport.links.linkedin || 'Not linked'}
                  </a>
                )}
              </div>

              <div>
                <label className="text-slate-400 block mb-1 flex items-center space-x-1">
                  <Globe className="w-3.5 h-3.5" /> <span>Portfolio URL</span>
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={passport.links.portfolio || ''}
                    onChange={e => setPassport({ ...passport, links: { ...passport.links, portfolio: e.target.value } })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
                  />
                ) : (
                  <a href={passport.links.portfolio} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline truncate block">
                    {passport.links.portfolio || 'Not linked'}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Target Companies & Preferences */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Briefcase className="w-4 h-4 text-indigo-400" />
              <span>Target Placement Goals</span>
            </h3>
            <div>
              <span className="text-slate-400 block mb-1.5">Target Companies:</span>
              <div className="flex flex-wrap gap-1.5">
                {passport.preferences.targetCompanies.map(comp => (
                  <button
                    key={comp}
                    onClick={() => onStartTailoredInterview(comp, passport.preferences.preferredRoles[0] || 'Software Engineer')}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 font-semibold transition cursor-pointer"
                    title={`Launch ${comp} mock interview`}
                  >
                    {comp} →
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Preferred Roles:</span>
              <div className="text-slate-200 font-medium">{passport.preferences.preferredRoles.join(', ')}</div>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Interview Language:</span>
              <div className="text-slate-200 font-medium">{passport.preferences.preferredLanguage}</div>
            </div>
          </div>
        </div>

        {/* Right Column: Verified Skills, Projects & AI Questions */}
        <div className="lg:col-span-8 space-y-6">
          {/* Skills Verification Matrix */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Code2 className="w-4 h-4 text-indigo-400" />
                <span>Skills Matrix: Verified vs Self-Reported</span>
              </h3>
              <div className="flex items-center space-x-3 text-[10px]">
                <span className="flex items-center space-x-1 text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> <span>Verified via Assessment</span>
                </span>
                <span className="flex items-center space-x-1 text-slate-400">
                  <ShieldAlert className="w-3 h-3 text-amber-400" /> <span>Resume / Self-Reported</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {passport.skills.map((skill, idx) => (
                <div
                  key={idx}
                  className={`px-3 py-1.5 rounded-xl border text-xs flex items-center space-x-1.5 ${
                    skill.isVerified
                      ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {skill.isVerified ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}
                  <span>{skill.name}</span>
                  {skill.score && <span className="text-[10px] font-mono text-emerald-400 ml-1">({skill.score}%)</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Projects & Evidence */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>Projects & Verified Evidence</span>
            </h3>
            <div className="space-y-3">
              {passport.projects.map(proj => (
                <div key={proj.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{proj.title}</span>
                    {proj.isVerified ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                        Verified Defense
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-semibold">
                        Self-Reported (Needs Voice Defense)
                      </span>
                    )}
                  </div>
                  <p className="text-slate-400 leading-relaxed">{proj.description}</p>
                  {proj.verifiedEvidence && (
                    <div className="bg-emerald-950/20 border border-emerald-500/20 p-2 rounded-lg text-[11px] text-emerald-300">
                      <strong>Evidence:</strong> {proj.verifiedEvidence}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {proj.technologies.map(t => (
                      <span key={t} className="px-2 py-0.5 rounded bg-slate-900 text-indigo-300 font-mono text-[10px]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resume-Generated Interview Questions */}
          <div className="bg-gradient-to-r from-indigo-950/30 to-slate-900 border border-indigo-500/20 rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-bold text-indigo-300 flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>AI-Generated Questions From Your Actual Resume</span>
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {passport.generatedInterviewQuestions.map((q, idx) => (
                <li key={idx} className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 leading-relaxed">
                  <span className="text-indigo-400 font-bold mr-2">Q{idx + 1}:</span>
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
