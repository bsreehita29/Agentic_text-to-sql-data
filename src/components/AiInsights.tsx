import React from 'react';
import { 
  Sparkles, 
  Lightbulb, 
  TrendingUp, 
  Database, 
  Clock, 
  CheckCircle2, 
  Layers,
  Wrench
} from 'lucide-react';
import { AgentQueryResult } from '../types';

interface AiInsightsProps {
  data: AgentQueryResult;
}

export const AiInsights: React.FC<AiInsightsProps> = ({ data }) => {
  const { summary, keyInsights, results, executionTimeMs, selfCorrected } = data;

  // Compute a quick summary stat if numeric values exist
  const numericColumn = results.columns.find((col) => {
    return results.values.some((row) => typeof row[results.columns.indexOf(col)] === 'number');
  });

  let numericSum = 0;
  if (numericColumn) {
    const colIdx = results.columns.indexOf(numericColumn);
    numericSum = results.values.reduce((acc, row) => {
      const val = row[colIdx];
      return typeof val === 'number' ? acc + val : acc;
    }, 0);
  }

  return (
    <div className="space-y-4">
      {/* KPI Cards row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Records Found</span>
            <Database className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {results.rowCount}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">SQLite Live Output</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Query Latency</span>
            <Clock className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {executionTimeMs}
            <span className="text-xs font-normal text-slate-400 ml-1">ms</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">End-to-end loop</div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Agent Healing</span>
            <Wrench className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className={`text-xl sm:text-2xl font-black ${selfCorrected ? 'text-amber-400' : 'text-emerald-400'}`}>
            {selfCorrected ? 'Triggered' : 'Clean'}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            {selfCorrected ? `${data.totalAttempts} attempts required` : 'Direct single-pass execution'}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Columns Analyzed</span>
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {results.columns.length}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Relational projections</div>
        </div>
      </div>

      {/* AI Summary Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-violet-950/40 via-slate-900/90 to-blue-950/30 border border-violet-500/20 p-4 sm:p-5 backdrop-blur-md shadow-xl">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-300 mt-0.5 flex-shrink-0">
            <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" />
          </div>

          <div className="space-y-3 w-full">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white tracking-wide">
                  Autonomous Executive Summary
                </h4>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-violet-500/20 text-violet-300">
                  Gemini Flash Synthesis
                </span>
              </div>
              <p className="text-sm text-slate-200 mt-1 leading-relaxed">
                {summary}
              </p>
            </div>

            {/* Key Bullet Insights */}
            {keyInsights && keyInsights.length > 0 && (
              <div className="pt-2 border-t border-violet-500/15">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  Key Business Observations:
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {keyInsights.map((insight, idx) => (
                    <div 
                      key={idx} 
                      className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800/80 text-xs text-slate-300 leading-normal flex items-start gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-1.5 flex-shrink-0" />
                      <span>{insight}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
