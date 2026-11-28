import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  HelpCircle,
  MessageSquare,
  Bot,
  User,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { InterviewSession } from '../../types';
import { sendVoiceTurn, finishInterviewSession } from '../../services/api';
import { speechEngine } from '../../services/speechService';
import { DsaCodeEditor } from '../coding/DsaCodeEditor';

interface VoiceInterviewRoomProps {
  initialSession: InterviewSession;
  onInterviewComplete: (completedSession: InterviewSession) => void;
}

export const VoiceInterviewRoom: React.FC<VoiceInterviewRoomProps> = ({
  initialSession,
  onInterviewComplete
}) => {
  const [session, setSession] = useState<InterviewSession>(initialSession);
  const [isMicActive, setIsMicActive] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [manualInput, setManualInput] = useState<string>('');
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const [isProcessingTurn, setIsProcessingTurn] = useState<boolean>(false);
  const [isSubmittingFinal, setIsSubmittingFinal] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  const showCodingEditor =
    session.config.interviewType === 'DSA' ||
    (session.config.interviewType === 'MIXED_PLACEMENT' &&
      (session.currentQuestionIndex >= 2 || session.currentStage.includes('DSA') || session.currentStage.includes('Code')));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.transcript, interimTranscript]);

  useEffect(() => {
    if (initialSession.transcript.length > 0) {
      const firstAiMsg = initialSession.transcript[0];
      if (firstAiMsg.speaker === 'ai') {
        speechEngine.speak(
          firstAiMsg.text,
          () => setIsAiSpeaking(true),
          () => setIsAiSpeaking(false)
        );
      }
    }

    return () => {
      speechEngine.cancelSpeech();
      speechEngine.stopListening();
    };
  }, []);

  const toggleMicrophone = () => {
    if (isMicActive) {
      speechEngine.stopListening();
      setIsMicActive(false);
      if (interimTranscript.trim()) {
        handleUserSpeechCommit(interimTranscript.trim());
        setInterimTranscript('');
      }
    } else {
      speechEngine.cancelSpeech();
      setIsAiSpeaking(false);

      const success = speechEngine.startListening(
        (text, isFinal) => {
          if (isFinal) {
            setInterimTranscript('');
            handleUserSpeechCommit(text);
          } else {
            setInterimTranscript(text);
          }
        },
        (err) => {
          console.warn('Mic error:', err);
          setIsMicActive(false);
        }
      );

      if (success) setIsMicActive(true);
    }
  };

  const handleUserSpeechCommit = async (speechText: string) => {
    if (!speechText.trim() || isProcessingTurn) return;

    setIsProcessingTurn(true);
    try {
      const res = await sendVoiceTurn(session.id, speechText);
      setSession(res.session);

      speechEngine.speak(
        res.aiReply,
        () => setIsAiSpeaking(true),
        () => setIsAiSpeaking(false)
      );
    } catch (err: any) {
      console.error('Failed to process voice turn:', err);
    } finally {
      setIsProcessingTurn(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    const text = manualInput;
    setManualInput('');
    handleUserSpeechCommit(text);
  };

  const handleCompleteInterview = async (codeSubmission?: { language: string; code: string }) => {
    setIsSubmittingFinal(true);
    speechEngine.cancelSpeech();
    speechEngine.stopListening();
    try {
      const finalSession = await finishInterviewSession(session.id, codeSubmission);
      setSession(finalSession);
      onInterviewComplete(finalSession);
    } catch (err) {
      console.error('Error completing interview:', err);
    } finally {
      setIsSubmittingFinal(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Top Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <span className="px-3 py-1 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            {session.config.interviewType.replace('_', ' ')}
          </span>
          <span className="text-sm font-bold text-white">{session.currentStage}</span>
          <span className="text-xs text-slate-400 font-mono">
            (Question {Math.min(session.currentQuestionIndex + 1, session.questions.length)} of {session.questions.length})
          </span>
        </div>

        <div className="flex items-center space-x-3 text-xs font-medium text-slate-300">
          <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
            <strong className="text-white">{session.config.targetCompany}</strong> • {session.config.jobRole} • {session.config.difficulty}
          </div>
          <div className="flex items-center space-x-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-indigo-400">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimer(timerSeconds)}</span>
          </div>
          {!showCodingEditor && (
            <button
              onClick={() => handleCompleteInterview()}
              disabled={isSubmittingFinal}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center space-x-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isSubmittingFinal ? 'Scoring...' : 'Complete Interview'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className={`grid grid-cols-1 ${showCodingEditor ? 'lg:grid-cols-12 gap-6' : 'max-w-4xl mx-auto gap-6'}`}>
        <div className={`${showCodingEditor ? 'lg:col-span-5' : 'w-full'} flex flex-col space-y-4`}>
          {/* AI Voice Avatar Card */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl text-center relative overflow-hidden">
            <div className="relative inline-block my-3">
              <div
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isAiSpeaking
                    ? 'bg-gradient-to-tr from-indigo-500 to-purple-500 ring-8 ring-indigo-500/20 shadow-2xl shadow-indigo-500/50 scale-105'
                    : isMicActive
                    ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 ring-8 ring-emerald-500/20 shadow-2xl shadow-emerald-500/40'
                    : 'bg-slate-800 ring-4 ring-slate-700/50'
                }`}
              >
                {isAiSpeaking ? (
                  <Bot className="w-12 h-12 text-white animate-bounce" />
                ) : (
                  <Bot className="w-12 h-12 text-slate-300" />
                )}
              </div>

              {isAiSpeaking && (
                <div className="flex items-center justify-center space-x-1 mt-3">
                  <div className="w-1 h-4 bg-indigo-400 rounded animate-wave [animation-delay:0.1s]" />
                  <div className="w-1 h-7 bg-indigo-400 rounded animate-wave [animation-delay:0.2s]" />
                  <div className="w-1 h-10 bg-indigo-400 rounded animate-wave [animation-delay:0.3s]" />
                  <div className="w-1 h-6 bg-indigo-400 rounded animate-wave [animation-delay:0.4s]" />
                  <div className="w-1 h-3 bg-indigo-400 rounded animate-wave [animation-delay:0.5s]" />
                </div>
              )}
            </div>

            <h3 className="text-base font-bold text-white mt-1">INTERVIEW OS AI Coach</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isAiSpeaking
                ? 'Speaking...'
                : isMicActive
                ? 'Listening to your answer...'
                : 'Click microphone to speak or type below'}
            </p>

            <div className="mt-5 flex items-center justify-center space-x-3">
              <button
                onClick={toggleMicrophone}
                disabled={isProcessingTurn}
                className={`px-5 py-3 rounded-xl font-bold text-xs flex items-center space-x-2 transition cursor-pointer shadow-lg ${
                  isMicActive
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30 animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                }`}
              >
                {isMicActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isMicActive ? 'Stop / Send Speech' : 'Turn Mic On & Speak'}</span>
              </button>

              {showCodingEditor && (
                <button
                  onClick={() => handleUserSpeechCommit('Can you give me a small hint for this DSA question?')}
                  className="px-3.5 py-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center space-x-1.5 transition cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Ask Hint</span>
                </button>
              )}
            </div>

            {interimTranscript && (
              <div className="mt-4 p-3 rounded-xl bg-slate-950/80 border border-indigo-500/30 text-xs text-indigo-300 text-left font-mono animate-pulse">
                <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-1">Live Transcribing:</span>
                "{interimTranscript}"
              </div>
            )}
          </div>

          {/* Transcript History Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col flex-1 min-h-[300px] max-h-[440px]">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800 text-xs font-semibold text-slate-300">
              <div className="flex items-center space-x-1.5">
                <MessageSquare className="w-4 h-4 text-indigo-400" />
                <span>Conversation Transcript</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {session.transcript.length} turns
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {session.transcript.map(msg => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-xl border ${
                    msg.speaker === 'ai'
                      ? 'bg-slate-950/80 border-slate-800 text-slate-200'
                      : 'bg-indigo-950/30 border-indigo-500/30 text-indigo-100 ml-4'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1 text-[10px]">
                    <span className={`font-bold flex items-center space-x-1 ${msg.speaker === 'ai' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                      {msg.speaker === 'ai' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                      <span>{msg.speaker === 'ai' ? 'AI Interviewer' : session.studentName}</span>
                    </span>
                    <span className="text-slate-500 font-mono">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              ))}
              <div ref={transcriptEndRef} />
            </div>

            <form onSubmit={handleManualSubmit} className="mt-3 pt-3 border-t border-slate-800 flex items-center space-x-2">
              <input
                type="text"
                value={manualInput}
                onChange={e => setManualInput(e.target.value)}
                placeholder="Or type your answer here..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!manualInput.trim() || isProcessingTurn}
                className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Live DSA Code Editor */}
        {showCodingEditor && session.selectedDsaProblem && (
          <div className="lg:col-span-7 flex flex-col">
            <DsaCodeEditor
              problem={session.selectedDsaProblem}
              onSubmitFinal={handleCompleteInterview}
              isSubmitting={isSubmittingFinal}
            />
          </div>
        )}
      </div>
    </div>
  );
};
