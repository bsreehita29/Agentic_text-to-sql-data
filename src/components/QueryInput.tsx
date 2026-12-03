import React, { useState } from 'react';
import { 
  Search, 
  Sparkles, 
  ArrowRight, 
  CornerDownLeft, 
  X, 
  Lightbulb, 
  Wrench, 
  Flame,
  TrendingUp,
  Users,
  Target
} from 'lucide-react';

interface QueryInputProps {
  onRunQuery: (question: string) => void;
  isLoading: boolean;
  onTriggerSelfCorrectionDemo: (scenario: string) => void;
}

const SAMPLE_QUESTIONS = [
  {
    category: 'Revenue',
    icon: TrendingUp,
    text: 'What is our total revenue and gross profit by product category?',
  },
  {
    category: 'Sales Reps',
    icon: Target,
    text: 'Rank sales reps by quota attainment percentage with their region and total sales',
  },
  {
    category: 'Customers',
    icon: Users,
    text: 'Who are the top 5 enterprise customers by total spend, and what country are they in?',
  },
  {
    category: 'Order Trends',
    icon: Flame,
    text: 'Show monthly order count and total sales for 2024 and 2025',
  },
  {
    category: 'Margin Analysis',
    icon: Lightbulb,
    text: 'Which products have a profit margin below 40% with their current stock level?',
  },
];

export const QueryInput: React.FC<QueryInputProps> = ({
  onRunQuery,
  isLoading,
  onTriggerSelfCorrectionDemo,
}) => {
  const [question, setQuestion] = useState('What is our total revenue and gross profit by product category?');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isLoading) return;
    onRunQuery(question.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Search Input Box */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative rounded-2xl bg-slate-900/90 border border-slate-800 focus-within:border-violet-500/80 focus-within:ring-2 focus-within:ring-violet-500/20 shadow-2xl shadow-violet-950/20 transition-all p-2.5 sm:p-3">
          
          <div className="flex items-start gap-3">
            <div className="pt-2 pl-1 text-violet-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>

            <textarea
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask any question in plain English (e.g. 'Show revenue by product category', 'List top 5 sales reps in EMEA')..."
              className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-sm sm:text-base focus:outline-none resize-none pt-1.5 leading-relaxed font-medium"
            />

            {question && (
              <button
                type="button"
                onClick={() => setQuestion('')}
                className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Bottom Bar: Badges + Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 mt-1 border-t border-slate-800/80">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
                <CornerDownLeft className="w-3 h-3" /> Press Enter to run
              </span>
              <span className="hidden sm:inline text-slate-700">•</span>
              <span className="text-[11px] text-slate-400">
                Auto-generates SQLite • Auto-corrects on error
              </span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => onTriggerSelfCorrectionDemo('bad_column')}
                disabled={isLoading}
                title="Inject a query with an intentional schema mismatch to observe the Agentic self-healing pipeline"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-950/40 hover:bg-violet-900/40 border border-violet-500/30 text-violet-300 text-xs font-semibold transition-all hover:scale-[1.02] disabled:opacity-50"
              >
                <Wrench className="w-3.5 h-3.5 text-violet-400" />
                <span>Simulate Error & Correction</span>
              </button>

              <button
                type="submit"
                disabled={!question.trim() || isLoading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 transition-all transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Agent Thinking...</span>
                  </>
                ) : (
                  <>
                    <span>Run Agent Query</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Recommended Question Chips */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-[11px] text-slate-500 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            Suggested Questions for Demo:
          </span>
          <span className="text-[11px] text-slate-500 hidden sm:inline">Click any prompt to test</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUESTIONS.map((sample, idx) => {
            const Icon = sample.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setQuestion(sample.text);
                  onRunQuery(sample.text);
                }}
                disabled={isLoading}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/70 border border-slate-800/80 hover:border-violet-500/40 hover:bg-slate-800/80 text-left text-xs text-slate-300 hover:text-white transition-all hover:scale-[1.01]"
              >
                <Icon className="w-3.5 h-3.5 text-violet-400 group-hover:text-violet-300" />
                <span className="truncate max-w-[280px] sm:max-w-md">{sample.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
