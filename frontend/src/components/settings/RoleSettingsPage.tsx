import React, { useState, useEffect } from 'react';
import { Save, KeyRound, ShieldCheck, Download, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchRoleSettings,
  saveRoleSettings,
  changePassword,
  fetchActiveSessions,
  revokeOtherUserSessions,
  saveAdminProviderSecret
} from '../../services/api';
import { SettingsLayout, SettingsSection } from './SettingsLayout';

export function applyTheme(theme: 'dark' | 'light' | 'system') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  localStorage.setItem('interview_os_theme', theme);
  let effective = theme;
  if (theme === 'system') {
    effective = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  if (effective === 'light') root.classList.add('theme-light');
  else root.classList.remove('theme-light');
}

export const RoleSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [profile, setProfile] = useState<any>({});
  const [settings, setSettings] = useState<any>({});

  // Security states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [sessions, setSessions] = useState<any[]>([]);

  // Admin provider secret state
  const [secretProvider, setSecretProvider] = useState<'gemini' | 'openai' | 'anthropic'>('gemini');
  const [secretKeyInput, setSecretKeyInput] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchRoleSettings(), fetchActiveSessions().catch(() => [])])
      .then(([res, sess]) => {
        setProfile(res.profile || {});
        setSettings(res.settings || {});
        setSessions(sess || []);
        if (res.settings?.theme) applyTheme(res.settings.theme);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [user?.role]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaveStatus(null);
    try {
      const payload = {
        ...settings,
        name: profile.name,
        department: profile.department,
        graduationYear: profile.graduationYear ? Number(profile.graduationYear) : undefined
      };
      const res = await saveRoleSettings(payload);
      setProfile(res.profile || profile);
      setSettings(res.settings || settings);
      if (res.settings?.theme) applyTheme(res.settings.theme);
      setSaveStatus('Settings saved and applied persistently.');
      setTimeout(() => setSaveStatus(null), 4000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveStatus(null);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setSaveStatus('Password updated securely.');
      setTimeout(() => setSaveStatus(null), 4000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRevokeOthers = async () => {
    try {
      const count = await revokeOtherUserSessions();
      const updatedSess = await fetchActiveSessions();
      setSessions(updatedSess);
      setSaveStatus(`Logged out of ${count} other active session(s).`);
      setTimeout(() => setSaveStatus(null), 4000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleExportStudentData = () => {
    const blob = new Blob([JSON.stringify({ profile, settings, exportedAt: new Date().toISOString() }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview_os_${user?.id}_data.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveProviderKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const updated = await saveAdminProviderSecret(secretProvider, secretKeyInput);
      setSettings(updated);
      setSecretKeyInput('');
      setSaveStatus(`Encrypted API key for ${secretProvider.toUpperCase()} saved on server.`);
      setTimeout(() => setSaveStatus(null), 4000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-slate-400 text-sm">Loading Settings...</div>;
  }

  const role = user?.role;

  return (
    <SettingsLayout
      title={
        role === 'student'
          ? 'Student Settings & Preferences'
          : role === 'placement_officer'
          ? 'College Placement Cell Settings'
          : role === 'mentor'
          ? 'Mentor & Faculty Settings'
          : 'Platform Administrator Settings'
      }
      subtitle="All changes are validated, authorized, and persisted to the backend."
      saveStatus={saveStatus}
      error={error}
    >
      <form onSubmit={handleSave} className="space-y-6">
        {/* STUDENT SETTINGS */}
        {role === 'student' && (
          <>
            <SettingsSection title="Profile" description="Your academic and identity information.">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profile.name || ''}
                    onChange={e => setProfile({ ...profile, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Email (Verified)</label>
                  <input type="email" disabled value={profile.email || ''} className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-3 py-2 text-slate-400" />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Department</label>
                  <input
                    type="text"
                    value={profile.department || ''}
                    onChange={e => setProfile({ ...profile, department: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Graduation Year</label>
                  <input
                    type="number"
                    min={2024}
                    max={2032}
                    value={profile.graduationYear || 2026}
                    onChange={e => setProfile({ ...profile, graduationYear: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
            </SettingsSection>

            <SettingsSection title="Appearance" description="Choose how INTERVIEW OS looks on your screen.">
              <div className="grid grid-cols-3 gap-3">
                {(['dark', 'light', 'system'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setSettings({ ...settings, theme: t });
                      applyTheme(t);
                    }}
                    className={`py-2.5 px-3 rounded-xl border font-bold capitalize cursor-pointer ${
                      settings.theme === t
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    {t} Theme
                  </button>
                ))}
              </div>
            </SettingsSection>

            <SettingsSection title="Interview Preferences" description="Applied automatically when you launch your next AI Voice Interview.">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Preferred Language</label>
                  <select
                    value={settings.preferredLanguage || 'English'}
                    onChange={e => setSettings({ ...settings, preferredLanguage: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Hinglish">Hinglish</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Default Duration</label>
                  <select
                    value={settings.defaultDurationMinutes || 30}
                    onChange={e => setSettings({ ...settings, defaultDurationMinutes: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value={15}>15 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={45}>45 Minutes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Preferred Difficulty</label>
                  <select
                    value={settings.preferredDifficulty || 'Medium'}
                    onChange={e => setSettings({ ...settings, preferredDifficulty: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center space-x-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={Boolean(settings.voiceEnabled)}
                  onChange={e => setSettings({ ...settings, voiceEnabled: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span className="text-slate-200">Enable AI Speech Synthesis & Microphone by default</span>
              </label>
            </SettingsSection>

            <SettingsSection title="Notifications & Privacy" description="Control practice reminders, audio consent, and transcript visibility.">
              <div className="space-y-2.5">
                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.practiceReminders)}
                    onChange={e => setSettings({ ...settings, practiceReminders: e.target.checked })}
                    className="accent-indigo-500"
                  />
                  <span className="text-slate-200">Receive practice reminders</span>
                </label>
                <label className="flex items-center space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.audioRecordingConsent)}
                    onChange={e => setSettings({ ...settings, audioRecordingConsent: e.target.checked })}
                    className="accent-indigo-500"
                  />
                  <span className="text-slate-200">Consent to audio transcription during mock interviews</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-slate-400 mb-1">Transcript Visibility</label>
                  <select
                    value={settings.transcriptVisibility || 'mentors_and_tpo'}
                    onChange={e => setSettings({ ...settings, transcriptVisibility: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="mentors_and_tpo">Shared with Assigned Mentors & TPO</option>
                    <option value="private">Private (Only Me)</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleExportStudentData}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold flex items-center space-x-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export My Data (JSON)</span>
                  </button>
                </div>
              </div>
            </SettingsSection>
          </>
        )}

        {/* PLACEMENT OFFICER SETTINGS */}
        {role === 'placement_officer' && (
          <>
            <SettingsSection title="College Profile & Assessment Defaults" description="Institutional workspace configuration.">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">College Name</label>
                  <input
                    type="text"
                    required
                    value={settings.collegeName || ''}
                    onChange={e => setSettings({ ...settings, collegeName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Default Pass Threshold (%)</label>
                  <input
                    type="number"
                    min={40}
                    max={95}
                    value={settings.defaultPassThreshold || 70}
                    onChange={e => setSettings({ ...settings, defaultPassThreshold: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
            </SettingsSection>

            <SettingsSection title="Data Export & Notification Policies" description="Institutional governance controls.">
              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.requireStudentConsentForExport)}
                  onChange={e => setSettings({ ...settings, requireStudentConsentForExport: e.target.checked })}
                  className="accent-emerald-500"
                />
                <span className="text-slate-200">Require student consent before exporting external placement reports</span>
              </label>
              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.driveAlerts)}
                  onChange={e => setSettings({ ...settings, driveAlerts: e.target.checked })}
                  className="accent-emerald-500"
                />
                <span className="text-slate-200">Enable campus placement drive readiness alerts</span>
              </label>
            </SettingsSection>
          </>
        )}

        {/* MENTOR SETTINGS */}
        {role === 'mentor' && (
          <>
            <SettingsSection title="Mentor Profile" description="Your faculty identity and assigned department scope.">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Faculty Name</label>
                  <input
                    type="text"
                    required
                    value={profile.name || ''}
                    onChange={e => setProfile({ ...profile, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Department</label>
                  <input
                    type="text"
                    value={profile.department || ''}
                    onChange={e => setProfile({ ...profile, department: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
            </SettingsSection>

            <SettingsSection title="Assessment Review Preferences" description="Customize how AI comparisons and feedback behave.">
              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.showAiScoreBeforeHumanReview)}
                  onChange={e => setSettings({ ...settings, showAiScoreBeforeHumanReview: e.target.checked })}
                  className="accent-purple-500"
                />
                <span className="text-slate-200">Show AI rubric score during manual student answer evaluation</span>
              </label>
              <div>
                <label className="block text-slate-400 mb-1">Default Feedback Tone</label>
                <select
                  value={settings.defaultFeedbackTone || 'constructive'}
                  onChange={e => setSettings({ ...settings, defaultFeedbackTone: e.target.value })}
                  className="w-full sm:w-64 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="constructive">Constructive & Encouraging</option>
                  <option value="direct">Direct & Technical</option>
                </select>
              </div>
            </SettingsSection>
          </>
        )}

        {/* PLATFORM ADMIN SETTINGS */}
        {role === 'admin' && (
          <>
            <SettingsSection title="Platform Configuration & Limits" description="Global INTERVIEW OS operational parameters.">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Default AI Provider</label>
                  <select
                    value={settings.defaultProvider || 'deterministic-core'}
                    onChange={e => setSettings({ ...settings, defaultProvider: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="deterministic-core">Deterministic Core</option>
                    <option value="gemini">Google Gemini</option>
                    <option value="openai">OpenAI GPT-4o</option>
                    <option value="ollama">Ollama Local LLM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Rate Limit (Req/Min)</label>
                  <input
                    type="number"
                    min={10}
                    value={settings.maxRequestsPerMinute || 120}
                    onChange={e => setSettings({ ...settings, maxRequestsPerMinute: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Audit Retention (Days)</label>
                  <input
                    type="number"
                    min={30}
                    value={settings.auditRetentionDays || 365}
                    onChange={e => setSettings({ ...settings, auditRetentionDays: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <label className="flex items-center space-x-2.5 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={Boolean(settings.allowSelfRegistration)}
                  onChange={e => setSettings({ ...settings, allowSelfRegistration: e.target.checked })}
                  className="accent-amber-500"
                />
                <span className="text-slate-200">Allow student & faculty self-registration</span>
              </label>
            </SettingsSection>
          </>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* Admin Secure Provider Key Update (never exposes raw secrets) */}
      {role === 'admin' && (
        <SettingsSection title="Encrypted Provider API Keys" description="Keys are stored strictly server-side and never returned to the browser.">
          <form onSubmit={handleSaveProviderKey} className="flex flex-col sm:flex-row gap-3">
            <select
              value={secretProvider}
              onChange={e => setSecretProvider(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
            >
              <option value="gemini">Gemini ({settings.providerKeysConfigured?.gemini ? 'Configured' : 'Not Set'})</option>
              <option value="openai">OpenAI ({settings.providerKeysConfigured?.openai ? 'Configured' : 'Not Set'})</option>
              <option value="anthropic">Anthropic ({settings.providerKeysConfigured?.anthropic ? 'Configured' : 'Not Set'})</option>
            </select>
            <input
              type="password"
              required
              value={secretKeyInput}
              onChange={e => setSecretKeyInput(e.target.value)}
              placeholder="Enter new API key (min 12 chars)..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold cursor-pointer">
              Update Secret
            </button>
          </form>
        </SettingsSection>
      )}

      {/* Security & Active Sessions (All Authenticated Users) */}
      <SettingsSection title="Security & Active Sessions" description="Update your password or revoke other active sessions.">
        <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-slate-400 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
            />
          </div>
          <button
            type="submit"
            className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Change Password</span>
          </button>
        </form>

        <div className="pt-3 border-t border-slate-800 flex items-center justify-between flex-wrap gap-2">
          <div className="text-slate-400 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{sessions.length} active session(s) on this account</span>
          </div>
          <button
            type="button"
            onClick={handleRevokeOthers}
            className="px-3.5 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 border border-rose-500/30 font-bold flex items-center space-x-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout Other Sessions</span>
          </button>
        </div>
      </SettingsSection>
    </SettingsLayout>
  );
};
