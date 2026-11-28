import React, { useState } from 'react';
import { Play, CheckCircle, XCircle, Code, Terminal, Clock, Cpu, Sparkles, Send } from 'lucide-react';
import { DSAProblem, CodeExecutionResult } from '../../types';
import { runCodeSandbox } from '../../services/api';

interface DsaCodeEditorProps {
  problem: DSAProblem;
  onSubmitFinal: (submission: { language: string; code: string }) => void;
  isSubmitting?: boolean;
}

export const DsaCodeEditor: React.FC<DsaCodeEditorProps> = ({
  problem,
  onSubmitFinal,
  isSubmitting = false
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState<'javascript' | 'python' | 'cpp' | 'java'>('javascript');
  const [code, setCode] = useState<string>(problem.starterCode.javascript || '');
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<CodeExecutionResult | null>(null);
  const [activeTab, setActiveTab] = useState<'problem' | 'testcases' | 'console'>('problem');

  const handleLanguageChange = (lang: 'javascript' | 'python' | 'cpp' | 'java') => {
    setSelectedLanguage(lang);
    if (problem.starterCode[lang]) {
      setCode(problem.starterCode[lang]);
    }
  };

  const handleRunTests = async () => {
    setIsRunning(true);
    setActiveTab('testcases');
    try {
      const res = await runCodeSandbox(selectedLanguage, code, problem.testCases);
      setResults(res);
    } catch (err: any) {
      console.error('Run failed:', err);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = () => {
    onSubmitFinal({ language: selectedLanguage, code });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full min-h-[620px]">
      {/* Top Bar */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-2">
          <Code className="w-4 h-4 text-indigo-400" />
          <span className="font-bold text-sm text-white">{problem.title}</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
            problem.difficulty === 'Easy'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : problem.difficulty === 'Medium'
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            {problem.difficulty}
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">| Asked at: {problem.companyTags.slice(0, 3).join(', ')}</span>
        </div>

        {/* Language selector and Action Buttons */}
        <div className="flex items-center space-x-2">
          <select
            value={selectedLanguage}
            onChange={e => handleLanguageChange(e.target.value as any)}
            className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="javascript">JavaScript (Node v20)</option>
            <option value="python">Python 3.11</option>
            <option value="cpp">C++ (g++ 17)</option>
            <option value="java">Java (OpenJDK 17)</option>
          </select>

          <button
            onClick={handleRunTests}
            disabled={isRunning || isSubmitting}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center space-x-1.5 transition cursor-pointer disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 text-emerald-400 ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'Running Sandbox...' : 'Run Tests'}</span>
          </button>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting || isRunning}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white flex items-center space-x-1.5 shadow-md shadow-emerald-700/20 transition cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Evaluating...' : 'Submit Final Solution'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout: Description & Code Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden">
        {/* Left Side: Tabs (Problem Statement / Test Cases / Console) */}
        <div className="lg:col-span-5 border-r border-slate-800 flex flex-col bg-slate-950/70 overflow-hidden">
          {/* Sub Navigation */}
          <div className="flex border-b border-slate-800 text-xs font-medium">
            <button
              onClick={() => setActiveTab('problem')}
              className={`px-4 py-2.5 border-b-2 transition ${
                activeTab === 'problem'
                  ? 'border-indigo-500 text-indigo-400 bg-slate-900/50'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Problem Description
            </button>
            <button
              onClick={() => setActiveTab('testcases')}
              className={`px-4 py-2.5 border-b-2 transition flex items-center space-x-1.5 ${
                activeTab === 'testcases'
                  ? 'border-indigo-500 text-indigo-400 bg-slate-900/50'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Test Results</span>
              {results && (
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                  results.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}>
                  {results.passedCount}/{results.totalCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('console')}
              className={`px-4 py-2.5 border-b-2 transition flex items-center space-x-1.5 ${
                activeTab === 'console'
                  ? 'border-indigo-500 text-indigo-400 bg-slate-900/50'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Terminal className="w-3 h-3" />
              <span>Sandbox Console</span>
            </button>
          </div>

          {/* Tab Content Area */}
          <div className="p-4 overflow-y-auto flex-1 text-xs space-y-4">
            {activeTab === 'problem' && (
              <div className="space-y-4 text-slate-300">
                <div className="prose prose-invert prose-xs leading-relaxed whitespace-pre-line">
                  {problem.description}
                </div>

                <div>
                  <h4 className="font-semibold text-slate-200 mb-2">Examples:</h4>
                  <div className="space-y-2">
                    {problem.examples.map((ex, idx) => (
                      <div key={idx} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] space-y-1">
                        <div><span className="text-slate-500">Input:</span> <span className="text-indigo-300">{ex.input}</span></div>
                        <div><span className="text-slate-500">Output:</span> <span className="text-emerald-300">{ex.output}</span></div>
                        {ex.explanation && (
                          <div className="text-slate-400 font-sans text-[11px] pt-1 border-t border-slate-800/80">
                            {ex.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-200 mb-1.5">Constraints:</h4>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-400 font-mono text-[11px]">
                    {problem.constraints.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'testcases' && (
              <div className="space-y-3">
                {!results ? (
                  <div className="text-center py-10 text-slate-500">
                    <Code className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Click "Run Tests" to execute your code against test cases in the Judge0 sandbox.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Performance Benchmarks */}
                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-[11px]">
                      <div className="flex items-center space-x-1.5 text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Runtime: <strong className="text-white">{results.runtimeMs} ms</strong></span>
                      </div>
                      <div className="flex items-center space-x-1.5 text-slate-300">
                        <Cpu className="w-3.5 h-3.5 text-purple-400" />
                        <span>Memory: <strong className="text-white">{(results.memoryKb / 1024).toFixed(1)} MB</strong></span>
                      </div>
                      <div className={`font-bold flex items-center space-x-1 ${
                        results.passed ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {results.passed ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{results.passed ? 'All Passed' : `${results.passedCount}/${results.totalCount} Passed`}</span>
                      </div>
                    </div>

                    {/* Test details */}
                    <div className="space-y-2">
                      {results.testResults.map(tc => (
                        <div
                          key={tc.testIndex}
                          className={`p-2.5 rounded-lg border text-[11px] font-mono ${
                            tc.passed
                              ? 'bg-emerald-950/20 border-emerald-500/30'
                              : 'bg-rose-950/20 border-rose-500/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-slate-200">Test Case #{tc.testIndex}</span>
                            <span className={`text-[10px] font-bold ${tc.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {tc.passed ? 'PASSED' : 'FAILED'}
                            </span>
                          </div>
                          <div className="text-slate-400 truncate">Input: {tc.input}</div>
                          <div className="text-slate-400">Expected: <span className="text-indigo-300">{tc.expected}</span></div>
                          <div className="text-slate-400">Actual: <span className={tc.passed ? 'text-emerald-300' : 'text-rose-300'}>{tc.actual}</span></div>
                          {tc.error && <div className="text-rose-400 mt-1 font-sans">{tc.error}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'console' && (
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300 whitespace-pre-wrap min-h-[160px]">
                {results?.stdout || 'Standard output will appear here after running your code.'}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Code Editor Workspace */}
        <div className="lg:col-span-7 flex flex-col bg-slate-950 font-mono">
          <div className="bg-slate-900/60 px-4 py-2 border-b border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Editor • {selectedLanguage.toUpperCase()}</span>
            <span>Tab: 2 Spaces • Auto-Indent</span>
          </div>

          <div className="flex-1 p-2 relative">
            <textarea
              value={code}
              onChange={e => setCode(e.target.value)}
              spellCheck={false}
              className="w-full h-full min-h-[380px] bg-slate-950 text-slate-200 font-mono text-xs p-4 leading-relaxed focus:outline-none resize-none selection:bg-indigo-500/40"
              placeholder="// Write your solution here..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};
