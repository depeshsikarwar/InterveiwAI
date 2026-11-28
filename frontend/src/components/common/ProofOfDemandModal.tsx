import React from 'react';
import { X, ExternalLink, Award, TrendingUp, DollarSign, Building, Sparkles } from 'lucide-react';

interface ProofOfDemandModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProofOfDemandModal: React.FC<ProofOfDemandModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
            <Award className="w-3.5 h-3.5" />
            <span>Market Validation & Evidence</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Proof of Demand: The Talk-to-Practise Boom
          </h2>
          <p className="text-xs text-slate-400">
            Why AI conversational interview preparation and placement cell analytics are surging in adoption.
          </p>
        </div>

        {/* 2 Big Market Proofs */}
        <div className="space-y-4">
          {/* Proof 1: Final Round AI */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm">1. Final Round AI (AI Interview Prep)</span>
              <span className="text-xs font-mono font-bold text-emerald-400">$6.88M Raised</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Claims <strong>10M+ users</strong> globally. Students and jobseekers eagerly subscribe to AI-driven voice interview simulation with real-time feedback and transcription.
            </p>
            <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
              <a
                href="https://simplify.jobs/c/Final-Round-AI"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 text-indigo-400 hover:underline"
              >
                <span>Simplify Profile</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-slate-600">•</span>
              <a
                href="https://www.cbinsights.com/company/final-round-ai/financials"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 text-indigo-400 hover:underline"
              >
                <span>CB Insights Financials</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Proof 2: Mindmax */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm">2. Mindmax (Conversational AI Tutor)</span>
              <span className="text-xs font-mono font-bold text-purple-400">£2.5M ($3.3M) Raised (Nov 5, 2026)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Raised venture funding to build voice-driven conversational learning and oral exam tutoring. Proves that verbal practice tools command high willingness-to-pay.
            </p>
            <div className="pt-2 text-[11px]">
              <a
                href="https://tech.eu/2026/11/05/memory-magicians-raise-33m-for-mindmax-to-put-human-learning-first-in-the-ai-age/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 text-purple-400 hover:underline"
              >
                <span>Tech.eu Announcement Coverage</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Commercial Model & Go-To-Market */}
        <div className="bg-gradient-to-r from-indigo-950/40 to-slate-950 p-4 rounded-2xl border border-indigo-500/30 text-xs space-y-2">
          <span className="font-bold text-indigo-300 block text-xs uppercase tracking-wider">
            Go-To-Market Strategy & Institutional Monetization:
          </span>
          <p className="text-slate-300 leading-relaxed">
            1. <strong>Pilot Free in Own College:</strong> Roll out to CSE and IT placement batches (840+ students), gathering live mock data and faculty calibration ratings.
          </p>
          <p className="text-slate-300 leading-relaxed">
            2. <strong>Publish Quantifiable Results:</strong> Document that AI rubric scoring matched senior faculty placement panel ratings 91%+ of the time.
          </p>
          <p className="text-slate-300 leading-relaxed">
            3. <strong>B2B Institutional Expansion:</strong> Sell annual seat licenses to neighboring university placement cells ($15-$25/student/year) with self-serve student upsells for extra practice sessions.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer"
        >
          Close & Back to Platform
        </button>
      </div>
    </div>
  );
};
