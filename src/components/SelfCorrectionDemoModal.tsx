import React, { useState } from 'react';
import { 
  Wrench, 
  X, 
  Play, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  Cpu, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

interface SelfCorrectionDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunScenario: (scenario: 'bad_column' | 'missing_join' | 'wrong_table') => void;
  isLoading: boolean;
}

const SCENARIOS = [
  {
    id: 'bad_column' as const,
    title: 'Scenario 1: Non-Existent Column (Schema Discrepancy)',
    goal: 'Show total revenue grouped by product category in descending order',
    injectedSql: 'SELECT p.category, SUM(o.total_revenue) AS revenue FROM products p JOIN orders o ON p.product_id = o.product_id GROUP BY p.category ORDER BY revenue DESC;',
    expectedError: 'no such column: o.total_revenue',
    agentRepair: 'Agent inspects schema, recognizes that revenue requires joining order_items and multiplying quantity * unit_price, fixes joins and computes accurate sum.',
    badge: 'Column Hallucination',
  },
  {
    id: 'missing_join' as const,
    title: 'Scenario 2: Missing Relational Joins',
    goal: 'List the names of all enterprise customers and their assigned sales rep name',
    injectedSql: 'SELECT customers.name, sales_reps.name FROM customers WHERE customers.segment = "Enterprise";',
    expectedError: 'no such column: sales_reps.name without FROM sales_reps',
    agentRepair: 'Agent identifies that customers connects to sales_reps through orders table, introduces intermediate JOINs and returns matching records.',
    badge: 'Multi-Hop Join Repair',
  },
  {
    id: 'wrong_table' as const,
    title: 'Scenario 3: Hallucinated Table & Column Names',
    goal: 'What is the annual quota for sales reps in the EMEA region?',
    injectedSql: 'SELECT rep_name, target_quota FROM reps WHERE rep_region = "EMEA";',
    expectedError: 'no such table: reps',
    agentRepair: 'Agent remaps table `reps` to `sales_reps`, maps `rep_name` to `name`, and `target_quota` to `annual_quota`.',
    badge: 'Schema Alias Resolution',
  },
];

export const SelfCorrectionDemoModal: React.FC<SelfCorrectionDemoModalProps> = ({
  isOpen,
  onClose,
  onRunScenario,
  isLoading,
}) => {
  const [selectedScenario, setSelectedScenario] = useState<'bad_column' | 'missing_join' | 'wrong_table'>('bad_column');

  if (!isOpen) return null;

  const current = SCENARIOS.find((s) => s.id === selectedScenario)!;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Wrench className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Agentic Self-Correction Test Lab</h2>
                <span className="text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                  Evaluation Showcase
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Observe the LLM error-diagnosis and automated query healing cycle in real-time
              </p>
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
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Scenario Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {SCENARIOS.map((scen) => (
              <button
                key={scen.id}
                onClick={() => setSelectedScenario(scen.id)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedScenario === scen.id
                    ? 'bg-amber-950/30 border-amber-500/50 text-white shadow-lg shadow-amber-950/30'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                  {scen.badge}
                </div>
                <div className="text-xs font-semibold leading-tight line-clamp-2">
                  {scen.title}
                </div>
              </button>
            ))}
          </div>

          {/* Scenario Detailed Walkthrough */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Target Business Question:
              </div>
              <div className="text-sm font-semibold text-white">
                "{current.goal}"
              </div>
            </div>

            {/* Injected Flawed SQL */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400 mb-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Simulated Injected SQL (Attempt #1):</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/30 font-mono text-xs text-rose-200 overflow-x-auto">
                <code>{current.injectedSql}</code>
              </div>
              <div className="text-[11px] text-rose-400/80 font-mono mt-1">
                ➔ Expected SQLite Rejection: "{current.expectedError}"
              </div>
            </div>

            {/* How Agent Fixes It */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-300 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                <span>Agent Autonomous Self-Correction Flow:</span>
              </div>
              <div className="p-3.5 rounded-xl bg-violet-950/20 border border-violet-500/30 text-xs text-slate-300 leading-relaxed">
                {current.agentRepair}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="text-xs text-slate-400 hidden sm:block">
            Executes against live SQLite engine + Gemini 3.8 Flash
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onRunScenario(selectedScenario);
                onClose();
              }}
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-amber-600/30 transition-all transform active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Agent Diagnosing & Healing...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Execute Self-Correction Demo</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
