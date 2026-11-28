import React, { useState, useEffect } from 'react';
import { Terminal, Cpu, Code2, GitBranch, CheckCircle2, Layers } from 'lucide-react';
import { AIProviderInfo } from '../../types';
import { getAIProviders } from '../../services/api';

export const OpenSourceHub: React.FC = () => {
  const [providers, setProviders] = useState<AIProviderInfo[]>([]);

  useEffect(() => {
    getAIProviders()
      .then(setProviders)
      .catch(err => console.error('Failed to load providers:', err));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/30 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold mb-2">
          <GitBranch className="w-3.5 h-3.5" />
          <span>Open-Source Extensibility & Provider Registry</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          INTERVIEW OS Contributor Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
          Pluggable AI providers, custom interview agents, sandboxed coding language runners, and documented REST APIs for open-source maintainers and college IT teams.
        </p>
      </div>

      {/* Pluggable AI Providers */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-indigo-400" />
          <span>Pluggable AI & Evaluation Providers</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {providers.map(p => (
            <div key={p.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{p.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center space-x-1 ${
                  p.status === 'active'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}>
                  {p.status === 'active' && <CheckCircle2 className="w-3 h-3" />}
                  <span className="uppercase">{p.status}</span>
                </span>
              </div>
              <p className="text-slate-400 leading-relaxed">{p.description}</p>
              <div className="text-[11px] font-mono text-indigo-300">Avg Latency: {p.latencyAvgMs}ms</div>
            </div>
          ))}
        </div>
      </div>

      {/* Documented API Endpoints */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>Core Open-Source REST API Surface</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-emerald-400 font-bold">POST</span> <span className="text-slate-200">/api/auth/login</span>
            <p className="text-slate-500 font-sans text-[11px] mt-1">PBKDF2 + HMAC-SHA256 role-based authentication</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-indigo-400 font-bold">GET/PUT</span> <span className="text-slate-200">/api/passport/:studentId</span>
            <p className="text-slate-500 font-sans text-[11px] mt-1">IDOR-protected Placement Passport profile & resume parser</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-emerald-400 font-bold">POST</span> <span className="text-slate-200">/api/interview/start</span>
            <p className="text-slate-500 font-sans text-[11px] mt-1">Initializes 9-mode AI Voice Interview state machine</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-emerald-400 font-bold">POST</span> <span className="text-slate-200">/api/dsa/run</span>
            <p className="text-slate-500 font-sans text-[11px] mt-1">Isolated Judge0-compatible multi-language code sandbox</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-amber-400 font-bold">POST</span> <span className="text-slate-200">/api/placement/import-csv</span>
            <p className="text-slate-500 font-sans text-[11px] mt-1">Bulk student roster import for Placement Officers</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-purple-400 font-bold">POST</span> <span className="text-slate-200">/api/mentor/evaluations</span>
            <p className="text-slate-500 font-sans text-[11px] mt-1">Faculty concordance calibration & human feedback</p>
          </div>
        </div>
      </div>
    </div>
  );
};
