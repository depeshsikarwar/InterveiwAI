import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const SettingsLayout: React.FC<{
  title: string;
  subtitle: string;
  saveStatus?: string | null;
  error?: string | null;
  children: React.ReactNode;
}> = ({ title, subtitle, saveStatus, error, children }) => (
  <div className="max-w-4xl mx-auto space-y-6">
    <div className="border-b border-slate-800 pb-4">
      <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
      <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
    </div>

    {saveStatus && (
      <div role="status" className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{saveStatus}</span>
      </div>
    )}

    {error && (
      <div role="alert" className="bg-rose-950/40 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    )}

    <div className="space-y-6">{children}</div>
  </div>
);

export const SettingsSection: React.FC<{
  title: string;
  description: string;
  children: React.ReactNode;
}> = ({ title, description, children }) => (
  <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
    <div className="border-b border-slate-800/80 pb-3">
      <h2 className="text-sm font-bold text-white">{title}</h2>
      <p className="text-xs text-slate-400 mt-0.5">{description}</p>
    </div>
    <div className="space-y-4 text-xs">{children}</div>
  </section>
);
