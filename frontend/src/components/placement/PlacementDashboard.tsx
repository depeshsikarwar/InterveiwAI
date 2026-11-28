import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Users,
  TrendingUp,
  Download,
  Search,
  Building,
  Upload,
  Layers,
  Sparkles,
  Filter,
  AlertTriangle,
  Plus,
  CheckCircle2
} from 'lucide-react';
import { getPlacementAnalytics, importStudentsCSV, createBatchProgram } from '../../services/api';

export const PlacementDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('ALL');

  // CSV Import State
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvText, setCsvText] = useState(
    'Name,Email,Branch,Batch,CGPA\nKaran Malhotra,karan.m@mitwpu.edu.in,Computer Science,Batch 2026,8.7\nIshita Roy,ishita.r@mitwpu.edu.in,Information Technology,Batch 2026,8.9'
  );
  const [importMessage, setImportMessage] = useState<string | null>(null);

  // Program Creation State
  const [showProgramForm, setShowProgramForm] = useState(false);
  const [progTitle, setProgTitle] = useState('');
  const [progBatch, setProgBatch] = useState('Batch 2026');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await getPlacementAnalytics();
      setData(res);
    } catch (err) {
      console.error('Failed to load placement analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportCSV = async () => {
    try {
      const res = await importStudentsCSV(csvText);
      setImportMessage(`Successfully imported ${res.importedCount} students into batch!`);
      setShowCsvModal(false);
      await loadData();
      setTimeout(() => setImportMessage(null), 4000);
    } catch (err: any) {
      alert('CSV import failed: ' + err.message);
    }
  };

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progTitle.trim()) return;
    try {
      await createBatchProgram({
        title: progTitle,
        batch: progBatch,
        department: 'Computer Science & Engineering',
        assignedAssessments: 3,
        studentCount: 150,
        averageScore: 0,
        readinessRate: 0,
        status: 'Active'
      });
      setProgTitle('');
      setShowProgramForm(false);
      await loadData();
    } catch (err: any) {
      alert('Failed to create program: ' + err.message);
    }
  };

  const filteredStudents =
    data?.students.filter((student: any) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.targetCompany.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTier = selectedTier === 'ALL' || student.readinessTier === selectedTier;
      return matchesSearch && matchesTier;
    }) || [];

  if (isLoading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 text-sm">Loading Placement Officer Workspace...</p>
      </div>
    );
  }

  const { college, summary, cohortBreakdown, companyBenchmarks, skillGaps, programs } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Workspace Header */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>College Placement Officer Workspace • {college.code}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {college.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Manage departments & batches, import student rosters via CSV, assign placement programmes, identify skill gaps, and monitor cohort readiness.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowCsvModal(true)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-bold flex items-center space-x-2 transition cursor-pointer"
          >
            <Upload className="w-4 h-4 text-indigo-400" />
            <span>Import Students CSV</span>
          </button>

          <a
            href="/api/placement/export-csv"
            download="interview_os_batch_readiness.csv"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-2 transition shadow-lg shadow-indigo-600/30"
          >
            <Download className="w-4 h-4" />
            <span>Export Batch CSV</span>
          </a>
        </div>
      </div>

      {importMessage && (
        <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{importMessage}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Batch Readiness Index</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">{summary.batchReadinessPercent}%</div>
          <p className="text-xs text-slate-400">Students clearing 70%+ placement threshold.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Active Students</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-black text-white">{college.activeStudents}</div>
          <p className="text-xs text-slate-400">Across {college.departments.length} departments</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Avg DSA & Code Score</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-white">{summary.avgDsa}/100</div>
          <p className="text-xs text-slate-400">Sandbox automated test vector average.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Avg Speech Clarity</span>
            <Sparkles className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-3xl font-black text-white">{summary.avgClarity}/100</div>
          <p className="text-xs text-slate-400">Communication & STAR compliance.</p>
        </div>
      </div>

      {/* Placement Programmes & Skill Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Programmes */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Building className="w-4 h-4 text-indigo-400" />
              <span>Placement Prep Programmes</span>
            </h3>
            <button
              onClick={() => setShowProgramForm(!showProgramForm)}
              className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center space-x-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Programme</span>
            </button>
          </div>

          {showProgramForm && (
            <form onSubmit={handleCreateProgram} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
              <input
                type="text"
                required
                value={progTitle}
                onChange={e => setProgTitle(e.target.value)}
                placeholder="Programme title (e.g. Amazon SDE-1 Bootcamp)"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white"
              />
              <div className="flex items-center justify-between gap-2">
                <select
                  value={progBatch}
                  onChange={e => setProgBatch(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white"
                >
                  <option value="Batch 2026">Batch 2026</option>
                  <option value="Batch 2027">Batch 2027</option>
                </select>
                <button type="submit" className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold">
                  Create
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3 text-xs">
            {programs.map((p: any) => (
              <div key={p.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">{p.title}</div>
                  <div className="text-slate-400 text-[11px]">{p.batch} • {p.department} • {p.studentCount} students</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  p.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                }`}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Skill Gap Analysis */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Identified Batch Skill Gaps</span>
          </h3>

          <div className="space-y-3 text-xs">
            {skillGaps.map((gap: any, idx: number) => (
              <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{gap.skill}</span>
                  <span className="text-amber-400 font-mono font-bold">{gap.batchAverage}% vs {gap.targetBenchmark}% target</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${gap.batchAverage}%` }} />
                </div>
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>{gap.atRiskCount} students need remediation</span>
                  <span className="text-indigo-300 font-medium">{gap.remedyAction}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Company Cutoffs & Cohort Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white">Company Cutoffs & Clearing Pool</h3>
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2">Company</th>
                  <th className="pb-2">Cutoff</th>
                  <th className="pb-2">Qualified</th>
                  <th className="pb-2">Roles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {companyBenchmarks.map((comp: any) => (
                  <tr key={comp.company}>
                    <td className="py-2.5 font-bold text-white">{comp.company}</td>
                    <td className="py-2.5 font-mono text-indigo-400">{comp.cutoffScore}%</td>
                    <td className="py-2.5 text-emerald-400 font-bold">{comp.qualifiedStudents} Students</td>
                    <td className="py-2.5 text-slate-400 text-[11px]">{comp.roles.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3 text-xs">
          <h3 className="text-base font-bold text-white">Cohort Readiness Distribution</h3>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
            <span className="font-bold text-emerald-400">Tier-1 Ready (&gt;=84%)</span>
            <span className="font-mono font-bold text-white">{cohortBreakdown.tier1Ready.count} ({cohortBreakdown.tier1Ready.percent}%)</span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
            <span className="font-bold text-indigo-400">Tier-2 Ready (72% - 83%)</span>
            <span className="font-mono font-bold text-white">{cohortBreakdown.tier2Ready.count} ({cohortBreakdown.tier2Ready.percent}%)</span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
            <span className="font-bold text-amber-400">Mass Recruiter Ready (60% - 71%)</span>
            <span className="font-mono font-bold text-white">{cohortBreakdown.massRecruiterReady.count} ({cohortBreakdown.massRecruiterReady.percent}%)</span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
            <span className="font-bold text-rose-400">At-Risk (&lt;60%)</span>
            <span className="font-mono font-bold text-white">{cohortBreakdown.atRisk.count} ({cohortBreakdown.atRisk.percent}%)</span>
          </div>
        </div>
      </div>

      {/* Student Roster */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-white">Student Cohort Performance Ledger</h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search student or branch..."
                className="bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={selectedTier}
              onChange={e => setSelectedTier(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-1.5"
            >
              <option value="ALL">All Tiers</option>
              <option value="Tier 1 Ready">Tier 1 Ready</option>
              <option value="Tier 2 Ready">Tier 2 Ready</option>
              <option value="Mass Recruiter Ready">Mass Recruiter Ready</option>
              <option value="At Risk">At Risk</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2">Student</th>
                <th className="pb-2">Branch & Batch</th>
                <th className="pb-2">CGPA</th>
                <th className="pb-2">Latest Score</th>
                <th className="pb-2">DSA</th>
                <th className="pb-2">HR</th>
                <th className="pb-2">Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredStudents.map((s: any) => (
                <tr key={s.id} className="hover:bg-slate-950/40">
                  <td className="py-2.5 font-bold text-white">
                    <div>{s.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{s.email}</div>
                  </td>
                  <td className="py-2.5 text-slate-300">{s.branch} ({s.batch})</td>
                  <td className="py-2.5 font-mono text-slate-300">{s.cgpa}</td>
                  <td className="py-2.5 font-mono font-bold text-white">{s.latestScore}%</td>
                  <td className="py-2.5 font-mono text-indigo-300">{s.dsaScore}</td>
                  <td className="py-2.5 font-mono text-purple-300">{s.hrScore}</td>
                  <td className="py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      s.readinessTier === 'Tier 1 Ready'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : s.readinessTier === 'Tier 2 Ready'
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                        : s.readinessTier === 'Mass Recruiter Ready'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {s.readinessTier}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CSV Import Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Import Student Batch via CSV</h3>
            <p className="text-xs text-slate-400">
              Paste CSV rows (Format: <code className="text-indigo-300">Name, Email, Branch, Batch, CGPA</code>).
            </p>
            <textarea
              value={csvText}
              onChange={e => setCsvText(e.target.value)}
              rows={6}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowCsvModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleImportCSV}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
              >
                Import Students
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
