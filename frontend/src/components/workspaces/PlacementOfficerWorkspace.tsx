import React, { useState, useEffect } from 'react';
import {
  Users,
  TrendingUp,
  Download,
  Search,
  Building2,
  Upload,
  Layers,
  AlertTriangle,
  Plus,
  CheckCircle2,
  ClipboardCheck,
  Briefcase,
  BookOpen,
  UserCheck,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getPlacementAnalytics,
  importStudentsCSV,
  createBatchProgram,
  downloadPlacementCSV,
  getDSAProblems
} from '../../services/api';
import { RoleSettingsPage } from '../settings/RoleSettingsPage';

export const PlacementOfficerWorkspace: React.FC = () => {
  const { currentPath, navigate } = useAuth();
  const [data, setData] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvText, setCsvText] = useState(
    'Name,Email,Branch,Batch,CGPA\nKaran Malhotra,karan.m@mitwpu.edu.in,Computer Science & Engineering,Batch 2026,8.7\nIshita Roy,ishita.r@mitwpu.edu.in,Information Technology,Batch 2026,8.9'
  );
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const [showProgramForm, setShowProgramForm] = useState(false);
  const [progTitle, setProgTitle] = useState('');
  const [progBatch, setProgBatch] = useState('Batch 2026');

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, probs] = await Promise.all([
        getPlacementAnalytics(),
        getDSAProblems().catch(() => [])
      ]);
      setData(res);
      setQuestions(probs);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (currentPath === '/college/settings') {
    return <RoleSettingsPage />;
  }

  const handleImportCSV = async () => {
    try {
      const res = await importStudentsCSV(csvText);
      setShowCsvModal(false);
      setFeedbackBanner(`Imported ${res.importedCount} student(s) into your college workspace.`);
      await loadAnalytics();
      setTimeout(() => setFeedbackBanner(null), 4000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progTitle.trim()) return;
    try {
      await createBatchProgram({
        title: progTitle,
        batch: progBatch,
        department: branchFilter === 'ALL' ? 'Computer Science & Engineering' : branchFilter,
        assignedAssessments: 3,
        studentCount: 120,
        averageScore: 0,
        readinessRate: 0,
        status: 'Active'
      });
      setProgTitle('');
      setShowProgramForm(false);
      setFeedbackBanner('Created new assessment programme.');
      await loadAnalytics();
      setTimeout(() => setFeedbackBanner(null), 4000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleExport = async () => {
    try {
      await downloadPlacementCSV();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-slate-400 text-sm">Loading College Placement Cell Data...</div>;
  }

  if (error) {
    return (
      <div className="bg-rose-950/40 border border-rose-500/30 p-4 rounded-2xl text-rose-300 text-xs">
        {error}
      </div>
    );
  }

  const { college, summary, cohortBreakdown, companyBenchmarks, skillGaps, programs, students } = data;

  const filteredStudents = students.filter((s: any) => {
    const matchSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchBranch = branchFilter === 'ALL' || s.branch === branchFilter;
    const matchBatch = batchFilter === 'ALL' || s.batch === batchFilter;
    const matchRole = roleFilter === 'ALL' || s.targetRole === roleFilter;
    return matchSearch && matchBranch && matchBatch && matchRole;
  });

  const departmentStats = college.departments.map((dept: string) => {
    const deptStudents = students.filter((s: any) => s.branch === dept);
    const avg = deptStudents.length
      ? Math.round(deptStudents.reduce((a: number, b: any) => a + b.latestScore, 0) / deptStudents.length)
      : 0;
    return { name: dept, count: deptStudents.length, avgScore: avg };
  });

  return (
    <div className="space-y-6">
      {feedbackBanner && (
        <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* /college/departments */}
      {currentPath === '/college/departments' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Departments & Branch Performance</h1>
            <p className="text-xs text-slate-400">Compare readiness scores across engineering departments in {college.name}.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {departmentStats.map((d: any) => (
              <div key={d.name} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white text-sm">{d.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{d.count} assessed students</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-emerald-400">{d.avgScore}%</div>
                  <div className="text-[10px] text-slate-500">Avg Readiness</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* /college/batches */}
      {currentPath === '/college/batches' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Student Batches & Cohort Tiers</h1>
              <p className="text-xs text-slate-400">Monitor graduation cohorts and tier distribution.</p>
            </div>
            <button onClick={() => setShowCsvModal(true)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center space-x-1.5 cursor-pointer">
              <Upload className="w-4 h-4" /><span>Import Batch CSV</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="text-emerald-400 font-bold">Tier-1 Ready (&gt;=84%)</div>
              <div className="text-3xl font-black text-white mt-1">{cohortBreakdown.tier1Ready.count}</div>
              <div className="text-slate-400 mt-1">{cohortBreakdown.tier1Ready.percent}% of cohort</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="text-indigo-400 font-bold">Tier-2 Ready (72-83%)</div>
              <div className="text-3xl font-black text-white mt-1">{cohortBreakdown.tier2Ready.count}</div>
              <div className="text-slate-400 mt-1">{cohortBreakdown.tier2Ready.percent}% of cohort</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="text-amber-400 font-bold">Mass Recruiter (60-71%)</div>
              <div className="text-3xl font-black text-white mt-1">{cohortBreakdown.massRecruiterReady.count}</div>
              <div className="text-slate-400 mt-1">{cohortBreakdown.massRecruiterReady.percent}% of cohort</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="text-rose-400 font-bold">At-Risk (&lt;60%)</div>
              <div className="text-3xl font-black text-white mt-1">{cohortBreakdown.atRisk.count}</div>
              <div className="text-slate-400 mt-1">{cohortBreakdown.atRisk.percent}% of cohort</div>
            </div>
          </div>
        </div>
      )}

      {/* /college/assessments */}
      {currentPath === '/college/assessments' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Assessment Programmes</h1>
              <p className="text-xs text-slate-400">Assign mock interview drives and track batch completion.</p>
            </div>
            <button onClick={() => setShowProgramForm(!showProgramForm)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center space-x-1.5 cursor-pointer">
              <Plus className="w-4 h-4" /><span>Create Assessment</span>
            </button>
          </div>
          {showProgramForm && (
            <form onSubmit={handleCreateProgram} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" required value={progTitle} onChange={e => setProgTitle(e.target.value)} placeholder="Assessment Title" className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                <select value={progBatch} onChange={e => setProgBatch(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white">
                  <option value="Batch 2026">Batch 2026</option>
                  <option value="Batch 2027">Batch 2027</option>
                </select>
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer">Save Programme</button>
            </form>
          )}
          <div className="space-y-3">
            {programs.map((p: any) => (
              <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white text-sm">{p.title}</div>
                  <div className="text-slate-400 mt-0.5">{p.batch} • {p.department} • {p.studentCount} students • {p.assignedAssessments} rounds</div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">{p.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* /college/drives */}
      {currentPath === '/college/drives' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Placement Drives & Company Cutoffs</h1>
            <p className="text-xs text-slate-400">Track eligible student pools for visiting campus recruiters.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {companyBenchmarks.map((comp: any) => (
              <div key={comp.company} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-white text-sm">{comp.company}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">Roles: {comp.roles.join(', ')}</div>
                  <div className="text-[11px] font-mono text-indigo-400 mt-1">Required Cutoff: {comp.cutoffScore}%</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-emerald-400">{comp.qualifiedStudents}</div>
                  <div className="text-[10px] text-slate-400">Eligible Students</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* /college/analytics */}
      {currentPath === '/college/analytics' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Skill-Gap Analytics</h1>
            <p className="text-xs text-slate-400">Identify common technical weaknesses across the batch and assign remediation.</p>
          </div>
          <div className="space-y-3">
            {skillGaps.map((g: any, i: number) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white text-sm">{g.skill} ({g.category})</span>
                  <span className="font-mono text-amber-400 font-bold">{g.batchAverage}% avg vs {g.targetBenchmark}% target</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${g.batchAverage}%` }} />
                </div>
                <div className="text-slate-400 flex justify-between pt-1">
                  <span>{g.atRiskCount} students below benchmark</span>
                  <span className="text-indigo-300 font-semibold">{g.remedyAction}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* /college/reports */}
      {currentPath === '/college/reports' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <h1 className="text-xl font-bold text-white">Placement Preparation Reports</h1>
          </div>
          <p className="text-xs text-slate-400">
            Export verified batch readiness metrics, student rubric scores, and tier classifications for the campus placement committee.
          </p>
          <button onClick={handleExport} className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center space-x-2 cursor-pointer">
            <Download className="w-4 h-4" />
            <span>Download Batch Readiness CSV</span>
          </button>
        </div>
      )}

      {/* /college/question-bank */}
      {currentPath === '/college/question-bank' && (
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Institutional Question Bank</h1>
            <p className="text-xs text-slate-400">Curated coding & technical questions used across campus assessments.</p>
          </div>
          <div className="space-y-3">
            {questions.map((q: any) => (
              <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white text-sm flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    <span>{q.title}</span>
                  </div>
                  <div className="text-slate-400 mt-1">Companies: {q.companyTags.join(', ')}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-200 font-bold">{q.difficulty}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* /college/faculty */}
      {currentPath === '/college/faculty' && (
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Faculty & Mentor Management</h1>
            <p className="text-xs text-slate-400">Faculty evaluators authorized to calibrate student assessments in {college.name}.</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-3">
              <UserCheck className="w-5 h-5 text-purple-400" />
              <div>
                <div className="font-bold text-white text-sm">Prof. Sunita Kulkarni</div>
                <div className="text-slate-400">prof.deshmukh@mitwpu.edu.in • Computer Science Faculty • 4 Assigned Students</div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 font-bold">Active Mentor</span>
          </div>
        </div>
      )}

      {/* /college/overview OR /college/students */}
      {(currentPath === '/college/overview' || currentPath === '/college/students') && (
        <>
          {currentPath === '/college/overview' && (
            <>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    Placement Officer Overview • {college.code}
                  </div>
                  <h1 className="text-2xl font-bold text-white mt-0.5">{college.name}</h1>
                  <p className="text-xs text-slate-400 mt-1">Manage student cohorts, assessments, skill gaps, and campus placement readiness.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => navigate('/college/assessments')} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-bold flex items-center space-x-1.5 cursor-pointer">
                    <ClipboardCheck className="w-4 h-4 text-emerald-400" /><span>Create Assessment</span>
                  </button>
                  <button onClick={() => setShowCsvModal(true)} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-bold flex items-center space-x-1.5 cursor-pointer">
                    <Upload className="w-4 h-4 text-indigo-400" /><span>Import Students</span>
                  </button>
                  <button onClick={handleExport} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1.5 cursor-pointer">
                    <Download className="w-4 h-4" /><span>Export Reports</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Total Students</span><Users className="w-4 h-4 text-indigo-400" /></div>
                  <div className="text-3xl font-black text-white mt-1">{college.activeStudents}</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Batch Readiness</span><TrendingUp className="w-4 h-4 text-emerald-400" /></div>
                  <div className="text-3xl font-black text-white mt-1">{summary.batchReadinessPercent}%</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Assessments Completed</span><Layers className="w-4 h-4 text-purple-400" /></div>
                  <div className="text-3xl font-black text-white mt-1">{summary.assessedStudents}</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-400 uppercase flex justify-between"><span>Avg Cohort Score</span><Building2 className="w-4 h-4 text-teal-400" /></div>
                  <div className="text-3xl font-black text-white mt-1">{summary.avgScore}/100</div>
                </div>
              </div>
            </>
          )}

          {/* Filters & Student Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-white">Student Directory ({filteredStudents.length})</h2>
              <button onClick={() => setShowCsvModal(true)} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center space-x-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /><span>Import CSV</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search student name or email..." className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-white" />
              </div>
              <select value={branchFilter} onChange={e => setBranchFilter(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200">
                <option value="ALL">All Departments</option>
                {college.departments.map((d: string) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={batchFilter} onChange={e => setBatchFilter(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200">
                <option value="ALL">All Batches</option>
                {college.batches.map((b: string) => <option key={b} value={b}>{b}</option>)}
              </select>
              <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200">
                <option value="ALL">All Roles</option>
                <option value="Software Engineer">Software Engineer</option>
                <option value="SDE-1">SDE-1</option>
                <option value="Frontend Engineer">Frontend Engineer</option>
              </select>
            </div>

            {filteredStudents.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <Users className="w-8 h-8 text-slate-500 mx-auto" />
                <div className="text-sm font-bold text-white">No students match the current filters.</div>
                <button onClick={() => setShowCsvModal(true)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
                  Import Students via CSV
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2">Student</th>
                      <th className="pb-2">Department</th>
                      <th className="pb-2">Batch</th>
                      <th className="pb-2">Score</th>
                      <th className="pb-2">DSA</th>
                      <th className="pb-2">Readiness Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filteredStudents.map((s: any) => (
                      <tr key={s.id}>
                        <td className="py-2.5 font-bold text-white">{s.name}</td>
                        <td className="py-2.5 text-slate-300">{s.branch}</td>
                        <td className="py-2.5 text-slate-400">{s.batch}</td>
                        <td className="py-2.5 font-mono font-bold text-white">{s.latestScore}%</td>
                        <td className="py-2.5 font-mono text-indigo-300">{s.dsaScore}</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 text-[10px] font-bold">{s.readinessTier}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Import Students via CSV</h3>
            <textarea value={csvText} onChange={e => setCsvText(e.target.value)} rows={5} className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 font-mono text-xs text-white" />
            <div className="flex justify-end space-x-2">
              <button onClick={() => setShowCsvModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer">Cancel</button>
              <button onClick={handleImportCSV} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">Import</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
