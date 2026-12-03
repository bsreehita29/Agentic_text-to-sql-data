import React, { useState } from 'react';
import { 
  Bot, 
  Wrench, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowDown, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Cpu, 
  Code2, 
  RefreshCw 
} from 'lucide-react';
import { AgentAttempt } from '../types';

interface AgentTimelineProps {
  attempts: AgentAttempt[];
  selfCorrected: boolean;
  totalAttempts: number;
  executionTimeMs: number;
}

export const AgentTimeline: React.FC<AgentTimelineProps> = ({
  attempts,
  selfCorrected,
  totalAttempts,
  executionTimeMs,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!attempts || attempts.length === 0) return null;

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl transition-all">
      {/* Header bar */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between p-4 cursor-pointer bg-slate-900/90 hover:bg-slate-850 border-b border-slate-800/80 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            selfCorrected 
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
          }`}>
            {selfCorrected ? <Wrench className="w-4 h-4 animate-bounce" /> : <Bot className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">
                Agent Reasoning & Execution Trajectory
              </h3>
              {selfCorrected ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Self-Corrected ({totalAttempts} attempts)
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Direct Match (1 attempt)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {selfCorrected
                ? 'Autonomous error detection and repair resolved the query seamlessly'
                : 'Zero-shot SQL generation executed against SQLite without syntax or schema errors'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="font-mono text-[11px] bg-slate-800 px-2 py-1 rounded">
            {executionTimeMs}ms total latency
          </span>
          <button className="text-slate-400 hover:text-white p-1">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Trajectory Timeline body */}
      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-4 bg-[#0a0f1d]/50">
          {attempts.map((attempt, index) => {
            const isLast = index === attempts.length - 1;
            return (
              <div key={index} className="relative pl-7 pb-2 last:pb-0">
                {/* Connecting vertical line */}
                {!isLast && (
                  <div className="absolute left-3 top-5 bottom-0 w-0.5 bg-slate-700/60" />
                )}

                {/* Node circle */}
                <div className={`absolute left-1 top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center text-[9px] font-bold ${
                  attempt.success
                    ? 'border-emerald-400 bg-emerald-950 text-emerald-400 shadow-sm shadow-emerald-400/40'
                    : 'border-rose-400 bg-rose-950 text-rose-400 shadow-sm shadow-rose-400/40'
                }`}>
                  {attempt.attemptNumber}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">
                      Attempt #{attempt.attemptNumber}: {attempt.success ? 'Success' : 'Execution Failed'}
                    </span>
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded ${
                      attempt.success
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-950/60 text-rose-300 border border-rose-500/30'
                    }`}>
                      {attempt.success ? 'SQLite Accepted' : 'SQLite Error'}
                    </span>
                  </div>

                  {/* SQL snippet */}
                  <div className="rounded-xl bg-slate-950/80 border border-slate-800/90 p-3 font-mono text-xs text-slate-300 overflow-x-auto">
                    <code>{attempt.sql}</code>
                  </div>

                  {/* If error occurred */}
                  {attempt.error && (
                    <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-200 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-rose-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Database Engine Rejection:</span>
                      </div>
                      <p className="font-mono text-[11px] pl-5">{attempt.error}</p>
                    </div>
                  )}

                  {/* Diagnosis & Reasoning */}
                  {attempt.diagnosis && (
                    <div className="p-3 rounded-xl bg-violet-950/30 border border-violet-500/30 text-violet-200 text-xs space-y-1.5">
                      <div className="flex items-center gap-1.5 font-semibold text-violet-300">
                        <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                        <span>Agent Autonomous Diagnosis:</span>
                      </div>
                      <p className="text-[12px] text-slate-300 leading-relaxed pl-5">
                        {attempt.diagnosis}
                      </p>
                      {attempt.reasoning && (
                        <p className="text-[11px] text-violet-300/90 font-medium pl-5 border-t border-violet-500/20 pt-1">
                          Fix Applied: {attempt.reasoning}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Success reasoning */}
                  {attempt.success && attempt.reasoning && !attempt.diagnosis && (
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span>{attempt.reasoning}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
