import React, { useState, useEffect } from 'react';
import {
  Activity,
  Users,
  GraduationCap,
  Cpu,
  ShieldAlert,
  Server,
  DollarSign,
  FileText,
  CheckCircle2,
  Building2,
  Plug
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminOverview } from '../../services/api';
import { RoleSettingsPage } from '../settings/RoleSettingsPage';

export const AdminWorkspace: React.FC = () => {
  const { currentPath, navigate } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getAdminOverview()
      .then(setData)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (currentPath === '/admin/settings') {
    return <RoleSettingsPage />;
  }

  if (loading) {
    return <div className="py-16 text-center text-slate-400 text-sm">Loading Platform Control Plane...</div>;
  }

  if (error) {
    return (
      <div className="bg-rose-950/40 border border-rose-500/30 p-4 rounded-2xl text-rose-300 text-xs">
        {error}
      </div>
    );
  }

  const { metrics, users, colleges, organizations, providers, auditLogs, securityEvents, infrastructureHealth } = data;

  if (currentPath === '/admin/users') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">Platform User Accounts ({users.length})</h1>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2">Name</th>
                <th className="pb-2">Email</th>
                <th className="pb-2">Organization</th>
                <th className="pb-2">Assigned Roles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {users.map((u: any) => (
                <tr key={u.id}>
                  <td className="py-2.5 font-bold text-white">{u.name}</td>
                  <td className="py-2.5 font-mono text-slate-300">{u.email}</td>
                  <td className="py-2.5 text-slate-400">{u.collegeName}</td>
                  <td className="py-2.5 flex gap-1">
                    {u.roles.map((r: string) => (
                      <span key={r} className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-[10px] font-bold uppercase">{r}</span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (currentPath === '/admin/colleges') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">Registered Colleges ({colleges.length})</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {colleges.map((c: any) => (
            <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2 text-xs">
              <div className="font-bold text-white text-sm">{c.name}</div>
              <div className="text-slate-400 font-mono">{c.code} • {c.activeStudents} active students</div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 font-bold">{c.plan}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/admin/organizations') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">Active Organizations ({organizations.length})</h1>
        <div className="space-y-3">
          {organizations.map((o: any) => (
            <div key={o.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex justify-between items-center text-xs">
              <div className="flex items-center space-x-3">
                <Building2 className="w-5 h-5 text-amber-400" />
                <div>
                  <div className="font-bold text-white text-sm">{o.name}</div>
                  <div className="text-slate-400">{o.type} • {o.members} members</div>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">{o.status}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/admin/ai-providers' || currentPath === '/admin/models') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {currentPath === '/admin/ai-providers' ? 'AI Providers Registry' : 'Model Configuration'}
            </h1>
            <p className="text-xs text-slate-400">Configure active LLMs and API credentials securely in Platform Settings.</p>
          </div>
          <button onClick={() => navigate('/admin/settings')} className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer">
            Configure Keys & Models
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {providers.map((p: any) => (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white text-sm">{p.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${p.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-300'}`}>{p.status}</span>
              </div>
              <p className="text-slate-400">{p.description}</p>
              <div className="font-mono text-indigo-300">Avg Latency: {p.latencyAvgMs}ms</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/admin/integrations') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">Platform Integrations</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            { name: 'Judge0 Code Sandbox', desc: 'Multi-language JS/Python/C++/Java test execution', status: 'Connected' },
            { name: 'Web Speech API Engine', desc: 'Real-time SpeechRecognition & SpeechSynthesis', status: 'Connected' },
            { name: 'PBKDF2 + HMAC-SHA256 Auth', desc: 'Stateless multi-role session signing', status: 'Active' }
          ].map(int => (
            <div key={int.name} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center space-x-2 font-bold text-white text-sm"><Plug className="w-4 h-4 text-emerald-400" /><span>{int.name}</span></div>
              <p className="text-slate-400">{int.desc}</p>
              <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">{int.status}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/admin/usage') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">Usage & Token Cost Telemetry</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="text-xs text-slate-400 font-bold uppercase">Total AI Requests</div>
            <div className="text-3xl font-black text-white mt-1">{metrics.aiRequestsCount.toLocaleString()}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="text-xs text-slate-400 font-bold uppercase">Token Consumption</div>
            <div className="text-3xl font-black text-amber-400 mt-1">{(metrics.tokenConsumption / 1000000).toFixed(2)}M</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="text-xs text-slate-400 font-bold uppercase">Failed Requests / Storage</div>
            <div className="text-3xl font-black text-white mt-1">{metrics.failedRequestsCount} <span className="text-sm text-slate-400">({metrics.storageUsageMb} MB)</span></div>
          </div>
        </div>
      </div>
    );
  }

  if (currentPath === '/admin/health') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">Infrastructure Health ({metrics.uptimePercent}% Uptime)</h1>
        <div className="space-y-2.5 text-xs">
          {infrastructureHealth.map((srv: any, i: number) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Server className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-white text-sm">{srv.service}</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="font-mono text-slate-400">{srv.latencyMs}ms</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">{srv.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentPath === '/admin/audit-logs' || currentPath === '/admin/security') {
    const rows = currentPath === '/admin/security' ? securityEvents : auditLogs;
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">
          {currentPath === '/admin/security' ? `Security Events (${securityEvents.length} Blocked)` : 'Platform Audit Logs'}
        </h1>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 overflow-x-auto text-xs">
          {rows.length === 0 ? (
            <div className="py-8 text-center text-slate-400">No unauthorized security events recorded yet.</div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2">Actor</th>
                  <th className="pb-2">Role</th>
                  <th className="pb-2">Action</th>
                  <th className="pb-2">Resource</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {rows.map((log: any) => (
                  <tr key={log.id}>
                    <td className="py-2 font-mono text-slate-300">{log.actorEmail}</td>
                    <td className="py-2 text-slate-400">{log.actorRole}</td>
                    <td className="py-2 font-bold text-white">{log.action}</td>
                    <td className="py-2 font-mono text-slate-400">{log.resource}</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center space-x-1 ${log.status === 'ALLOWED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {log.status === 'ALLOWED' ? <CheckCircle2 className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                        <span>{log.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  // Default: /admin/overview
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Platform Control Plane</div>
        <h1 className="text-2xl font-bold text-white mt-0.5">INTERVIEW OS Platform Overview</h1>
        <p className="text-xs text-slate-400 mt-1">Infrastructure health, AI usage, registered colleges, and security telemetry.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Total Users</span><Users className="w-4 h-4 text-indigo-400" /></div>
          <div className="text-3xl font-black text-white mt-1">{metrics.totalUsers}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Colleges</span><GraduationCap className="w-4 h-4 text-emerald-400" /></div>
          <div className="text-3xl font-black text-white mt-1">{metrics.registeredColleges}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>AI Requests</span><Cpu className="w-4 h-4 text-amber-400" /></div>
          <div className="text-3xl font-black text-white mt-1">{metrics.aiRequestsCount.toLocaleString()}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>System Health</span><Activity className="w-4 h-4 text-emerald-400" /></div>
          <div className="text-3xl font-black text-white mt-1">{metrics.uptimePercent}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2"><Server className="w-4 h-4 text-emerald-400" /><span>Infrastructure Health</span></h3>
          {infrastructureHealth.map((srv: any, i: number) => (
            <div key={i} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-white">{srv.service}</span>
              <span className="text-emerald-400 font-bold">{srv.status} ({srv.latencyMs}ms)</span>
            </div>
          ))}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2"><DollarSign className="w-4 h-4 text-amber-400" /><span>Recent Audit Activity</span></h3>
          {auditLogs.slice(0, 4).map((log: any) => (
            <div key={log.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
              <span className="font-mono text-slate-300 truncate">{log.actorEmail} • {log.action}</span>
              <span className={`font-bold ${log.status === 'ALLOWED' ? 'text-emerald-400' : 'text-rose-400'}`}>{log.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
