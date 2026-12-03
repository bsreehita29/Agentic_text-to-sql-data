import React, { useState } from 'react';
import { 
  Code2, 
  X, 
  Play, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { QueryExplanation, QueryResultData } from '../types';
import { DataTable } from './DataTable';

interface LabInsightsPayload {
  summary?: string;
  keyInsights?: string[];
  queryExplanation?: QueryExplanation;
  recommendedVisual?: {
    chartType: 'bar' | 'line' | 'pie' | 'table';
    xKey?: string;
    yKey?: string;
    label?: string;
  };
  executionTimeMs?: number;
}

interface SqlLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSql?: string;
  onApplyToDashboard?: (sql: string, results: QueryResultData, meta?: LabInsightsPayload) => void;
}

export const SqlLabModal: React.FC<SqlLabModalProps> = ({
  isOpen,
  onClose,
  initialSql = 'SELECT category, COUNT(*) as product_count, AVG(unit_price) as avg_price FROM products GROUP BY category;',
  onApplyToDashboard,
}) => {
  const [sql, setSql] = useState(initialSql);
  const [isRunning, setIsRunning] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const [results, setResults] = useState<QueryResultData | null>(null);
  const [labMeta, setLabMeta] = useState<LabInsightsPayload | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [fixExplanation, setFixExplanation] = useState<{
    diagnosis: string;
    reasoning: string;
    correctedSql: string;
  } | null>(null);

  React.useEffect(() => {
    if (initialSql) {
      setSql(initialSql);
    }
  }, [initialSql]);

  if (!isOpen) return null;

  const handleRunSql = async () => {
    setIsRunning(true);
    setError(null);
    setFixExplanation(null);
    try {
      const res = await fetch('/api/agent/custom-sql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql }),
      });
      const data = await res.json();
      if (data.success) {
        setResults(data.results);
        setLabMeta({
          summary: data.summary,
          keyInsights: data.keyInsights,
          queryExplanation: data.queryExplanation,
          recommendedVisual: data.recommendedVisual,
          executionTimeMs: data.executionTimeMs,
        });
      } else {
        setError(data.error || 'Execution failed.');
        setResults(null);
        setLabMeta(undefined);
      }
    } catch (err: any) {
      setError(err.message || 'Network error.');
      setResults(null);
    } finally {
      setIsRunning(false);
    }
  };

  const handleAutoFix = async () => {
    setIsFixing(true);
    try {
      const res = await fetch('/api/agent/auto-fix-sql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql, errorMessage: error || undefined }),
      });
      const data = await res.json();
      if (data.success && data.correctedSql) {
        setSql(data.correctedSql);
        setFixExplanation({
          diagnosis: data.diagnosis,
          reasoning: data.reasoning,
          correctedSql: data.correctedSql,
        });
        if (data.results) {
          setResults(data.results);
          setError(null);
        }
      } else {
        setError(data.error || 'Agent was unable to auto-fix query.');
      }
    } catch (err: any) {
      setError(err.message || 'Auto-fix request failed.');
    } finally {
      setIsFixing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Interactive SQL Lab & Auto-Fixer</h2>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Read-Only Sandbox
                </span>
              </div>
              <p className="text-xs text-slate-400">Write custom queries or challenge the Agent to fix faulty SQL</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* SQL Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono text-[11px] text-slate-400">SQL Statement:</span>
              <span className="text-[11px] text-slate-500">Only SELECT / WITH statements allowed</span>
            </div>

            <textarea
              rows={5}
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono text-xs sm:text-sm focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
              placeholder="SELECT * FROM customers WHERE segment = 'Enterprise';"
            />
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handleRunSql}
                disabled={isRunning || !sql.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm transition-all shadow-md shadow-indigo-600/30 disabled:opacity-50"
              >
                {isRunning ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Executing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Execute SQL</span>
                  </>
                )}
              </button>

              <button
                onClick={handleAutoFix}
                disabled={isFixing || !sql.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-950/70 hover:bg-violet-900/60 border border-violet-500/40 text-violet-300 font-semibold text-xs sm:text-sm transition-all shadow-sm disabled:opacity-50"
              >
                {isFixing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-violet-300/30 border-t-violet-300 rounded-full animate-spin" />
                    <span>Agent Healing Query...</span>
                  </>
                ) : (
                  <>
                    <Wrench className="w-3.5 h-3.5 text-violet-400" />
                    <span>Auto-Fix with Agent</span>
                  </>
                )}
              </button>
            </div>

            {results && onApplyToDashboard && (
              <button
                onClick={() => {
                  onApplyToDashboard(sql, results, labMeta);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                <span>Send to Main Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold text-rose-400">
                <AlertTriangle className="w-4 h-4" />
                <span>Execution Rejection / Error:</span>
              </div>
              <p className="font-mono text-[11px] pl-6">{error}</p>
              <div className="pl-6 pt-1">
                <button
                  onClick={handleAutoFix}
                  className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline font-semibold"
                >
                  <Wrench className="w-3 h-3" />
                  Click to let Agent diagnose and fix this error autonomously
                </button>
              </div>
            </div>
          )}

          {/* Agent Fix Banner */}
          {fixExplanation && (
            <div className="p-3.5 rounded-xl bg-violet-950/40 border border-violet-500/40 text-violet-200 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-violet-300">
                <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" />
                <span>Agent Diagnosis & Auto-Fix Applied:</span>
              </div>
              <p className="text-[12px] text-slate-300 pl-6 leading-relaxed">
                {fixExplanation.diagnosis}
              </p>
              <p className="text-[11px] text-violet-300/90 pl-6 font-medium border-t border-violet-500/20 pt-1">
                Reasoning: {fixExplanation.reasoning}
              </p>
            </div>
          )}

          {/* Results Preview */}
          {results && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-bold uppercase tracking-wider text-slate-300">
                  Execution Output ({results.rowCount} records)
                </span>
              </div>
              <DataTable data={results} />
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
