import React from 'react';
import { 
  History, 
  X, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Wrench, 
  Clock, 
  ArrowRight,
  Database
} from 'lucide-react';
import { HistoryItem } from '../types';

interface QueryHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelectQuery: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

export const QueryHistoryModal: React.FC<QueryHistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onSelectQuery,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-600/20 text-violet-400 flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Execution Query History</h2>
              <p className="text-xs text-slate-400">Past sessions and agentic iterations</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content list */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1">
          {history.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-2">
              <History className="w-10 h-10 mx-auto text-slate-600 opacity-60" />
              <p className="text-sm">No queries executed in this session yet.</p>
              <p className="text-xs text-slate-600">Run a natural language prompt to start building your query trail.</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectQuery(item);
                  onClose();
                }}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-violet-500/40 hover:bg-slate-950 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="font-semibold text-sm text-slate-100 group-hover:text-violet-300 transition-colors">
                    "{item.question}"
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {item.selfCorrected && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                        <Wrench className="w-2.5 h-2.5" />
                        Fixed
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 ${
                      item.status === 'success'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {item.status === 'success' ? (
                        <>
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Success</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-2.5 h-2.5" />
                          <span>Failed</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-900/80 p-2 font-mono text-[11px] text-slate-400 truncate mb-2">
                  {item.sql}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.executionTimeMs}ms
                    </span>
                    <span className="flex items-center gap-1">
                      <Database className="w-3 h-3" />
                      {item.rowCount} rows
                    </span>
                    <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                  </div>

                  <span className="text-violet-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Reload <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
