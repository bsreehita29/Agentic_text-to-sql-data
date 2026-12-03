import React, { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { Navbar } from './components/Navbar';
import { QueryInput } from './components/QueryInput';
import { AgentTimeline } from './components/AgentTimeline';
import { SqlDisplay } from './components/SqlDisplay';
import { AiInsights } from './components/AiInsights';
import { DataVisualization } from './components/DataVisualization';
import { DataTable } from './components/DataTable';
import { SchemaModal } from './components/SchemaModal';
import { SelfCorrectionDemoModal } from './components/SelfCorrectionDemoModal';
import { SqlLabModal } from './components/SqlLabModal';
import { QueryHistoryModal } from './components/QueryHistoryModal';
import { User, AgentQueryResult, HistoryItem, QueryResultData } from './types';
import { 
  Bot, 
  Sparkles, 
  ShieldCheck, 
  AlertCircle, 
  Database,
  Table as TableIcon
} from 'lucide-react';

const LOCAL_STORAGE_USER_KEY = 'agentic_demo_user';
const LOCAL_STORAGE_HISTORY_KEY = 'agentic_query_history';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentResult, setCurrentResult] = useState<AgentQueryResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Modals state
  const [isSchemaOpen, setIsSchemaOpen] = useState(false);
  const [isSelfCorrectionDemoOpen, setIsSelfCorrectionDemoOpen] = useState(false);
  const [isSqlLabOpen, setIsSqlLabOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [labInitialSql, setLabInitialSql] = useState('');

  // Persist user and history
  const handleLogin = (newUser: User) => {
    setUser(newUser);
    try {
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(newUser));
    } catch (e) {
      console.error(e);
    }
    // Auto-run initial query if none exists yet
    if (!currentResult) {
      runQuery('What is our total revenue and gross profit by product category?');
    }
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  const addToHistory = (item: HistoryItem) => {
    setHistory((prev) => {
      const updated = [item, ...prev].slice(0, 50);
      try {
        localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  // Run natural language query
  const runQuery = async (question: string) => {
    setIsLoading(true);
    setError(null);
    setLoadingStep('Grounding query in SQLite schema...');

    const stepTimer1 = setTimeout(() => {
      setLoadingStep('Generating SQLite query via Gemini 3.8 Flash...');
    }, 600);

    const stepTimer2 = setTimeout(() => {
      setLoadingStep('Validating read-only security filter & executing on SQLite...');
    }, 1200);

    const stepTimer3 = setTimeout(() => {
      setLoadingStep('Running self-healing checks & synthesizing executive insights...');
    }, 1800);

    try {
      const res = await fetch('/api/agent/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();

      if (data.success) {
        setCurrentResult(data);
        addToHistory({
          id: 'hist_' + Date.now(),
          timestamp: new Date().toISOString(),
          question: data.question,
          sql: data.finalSql,
          rowCount: data.results?.rowCount || 0,
          executionTimeMs: data.executionTimeMs || 0,
          selfCorrected: data.selfCorrected || false,
          status: 'success',
        });
      } else {
        setError(data.error || 'Failed to process query.');
        addToHistory({
          id: 'hist_' + Date.now(),
          timestamp: new Date().toISOString(),
          question,
          sql: data.finalSql || 'N/A',
          rowCount: 0,
          executionTimeMs: 0,
          selfCorrected: false,
          status: 'error',
          errorMessage: data.error,
        });
      }
    } catch (err: any) {
      setError(err.message || 'Network error executing agent query.');
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  // Run intentional self-correction scenario demo
  const runSelfCorrectionScenario = async (scenario: 'bad_column' | 'missing_join' | 'wrong_table') => {
    setIsLoading(true);
    setError(null);
    setLoadingStep('Injecting flawed SQL into database execution engine...');

    const timer1 = setTimeout(() => {
      setLoadingStep('SQLite error detected! Triggering Gemini Self-Correction loop...');
    }, 700);

    const timer2 = setTimeout(() => {
      setLoadingStep('Diagnosing root cause & executing repaired SQL statement...');
    }, 1400);

    try {
      const res = await fetch('/api/agent/simulate-correction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario }),
      });

      const data = await res.json();

      if (data.success) {
        setCurrentResult(data);
        addToHistory({
          id: 'hist_' + Date.now(),
          timestamp: new Date().toISOString(),
          question: data.question,
          sql: data.finalSql,
          rowCount: data.results?.rowCount || 0,
          executionTimeMs: data.executionTimeMs || 0,
          selfCorrected: true,
          status: 'success',
        });
      } else {
        setError(data.error || 'Failed to execute scenario.');
      }
    } catch (err: any) {
      setError(err.message || 'Scenario failed.');
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  // Run initial query on mount if logged in and no results
  useEffect(() => {
    if (user && !currentResult && !isLoading) {
      runQuery('What is our total revenue and gross profit by product category?');
    }
  }, [user]);

  // Open in SQL Lab
  const handleOpenInLab = (sql: string) => {
    setLabInitialSql(sql);
    setIsSqlLabOpen(true);
  };

  // Apply SQL Lab results to dashboard
  const handleApplyLabToDashboard = (sql: string, results: QueryResultData, meta?: any) => {
    setCurrentResult({
      question: 'Custom SQL Execution from Lab',
      finalSql: sql,
      results,
      selfCorrected: false,
      totalAttempts: 1,
      attempts: [
        {
          attemptNumber: 1,
          sql,
          success: true,
          reasoning: 'Executed directly from custom SQL Lab.',
        },
      ],
      summary: meta?.summary || `Custom SQL query executed cleanly, yielding ${results.rowCount} records.`,
      keyInsights: meta?.keyInsights || [
        `Extracted ${results.rowCount} records across ${results.columns.length} columns.`,
        `Columns: ${results.columns.join(', ')}`,
      ],
      queryExplanation: meta?.queryExplanation || {
        plainEnglishQuery: `Executed custom read-only SQL query returning ${results.columns.length} column(s) across ${results.rowCount} row(s).`,
        resultSummary: `The query retrieved ${results.rowCount} records for analysis.`,
        howToReadVisuals: `Use the Bar Graph, Pie Chart, and Trend Chart below to compare values across returned categories.`,
      },
      recommendedVisual: meta?.recommendedVisual || {
        chartType: results.columns.length <= 3 && results.rowCount > 1 ? 'bar' : 'table',
        xKey: results.columns[0],
        yKey: results.columns[1],
        label: results.columns[1] || 'Value',
      },
      executionTimeMs: meta?.executionTimeMs || 12,
    });
  };

  // If not logged in, render attractive LoginPage
  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col selection:bg-violet-600 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        user={user}
        onLogout={handleLogout}
        onOpenSchema={() => setIsSchemaOpen(true)}
        onOpenSelfCorrectionDemo={() => setIsSelfCorrectionDemoOpen(true)}
        onOpenSqlLab={() => {
          setLabInitialSql(currentResult?.finalSql || '');
          setIsSqlLabOpen(true);
        }}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={history.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Workspace Header Banner */}
        <div className="relative rounded-2xl bg-gradient-to-r from-violet-950/40 via-slate-900/90 to-blue-950/30 border border-violet-500/20 p-5 sm:p-6 backdrop-blur-xl overflow-hidden shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-violet-300">
                  {user.department || 'Enterprise Analytics Workspace'}
                </span>
                <span aria-hidden="true">·</span>
                <span>Read-Only SQLite Governance</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Data Intelligence & Query Workspace
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Ask business questions in natural English to generate verified SQLite queries, review plain-English explanations, and explore pictorial charts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:self-center">
              <button
                onClick={() => setIsSelfCorrectionDemoOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-950/50 border border-amber-500/40 text-amber-300 hover:bg-amber-900/50 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Self-Correction Lab</span>
              </button>

              <button
                onClick={() => setIsSchemaOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Database className="w-3.5 h-3.5 text-blue-400" />
                <span>View 5 Sales Tables</span>
              </button>
            </div>
          </div>
        </div>

        {/* Natural Language Question Input */}
        <QueryInput
          onRunQuery={runQuery}
          isLoading={isLoading}
          onTriggerSelfCorrectionDemo={(scenario) => {
            runSelfCorrectionScenario(scenario as any);
          }}
        />

        {/* Loading Agent Reasoning Indicator */}
        {isLoading && (
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-violet-500/30 flex items-center justify-center gap-4 shadow-2xl backdrop-blur-md">
            <div className="relative">
              <div className="w-10 h-10 rounded-full border-2 border-violet-500/30 border-t-violet-400 animate-spin" />
              <Bot className="w-5 h-5 text-violet-400 absolute inset-0 m-auto animate-pulse" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>AGENTIC Reasoning in Progress</span>
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-ping" />
              </div>
              <p className="text-xs text-violet-300 font-mono mt-0.5">
                {loadingStep || 'Processing natural language input...'}
              </p>
            </div>
          </div>
        )}

        {/* Error state if query failed completely */}
        {error && !isLoading && (
          <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-rose-300">Agent Query Execution Blocked</h4>
              <p className="text-slate-300">{error}</p>
              <p className="text-[11px] text-slate-400">
                You can inspect the table columns via Schema Explorer or refine your question.
              </p>
            </div>
          </div>
        )}

        {/* Primary Results Display */}
        {currentResult && !isLoading && (
          <div className="space-y-6">
            
            {/* Step 1: Agent Execution & Trajectory (Self-Correction loop) */}
            <AgentTimeline
              attempts={currentResult.attempts}
              selfCorrected={currentResult.selfCorrected}
              totalAttempts={currentResult.totalAttempts}
              executionTimeMs={currentResult.executionTimeMs}
            />

            {/* Step 2: Formatted Final SQL Display */}
            <SqlDisplay
              sql={currentResult.finalSql}
              onOpenInLab={handleOpenInLab}
            />

            {/* Step 3: AI Insights & Executive Summary */}
            <AiInsights data={currentResult} />

            {/* Step 4: Pictorial Representations (Bar, Pie, Trend) + Result Query Explanation */}
            <DataVisualization
              data={currentResult.results}
              queryExplanation={currentResult.queryExplanation}
              question={currentResult.question}
              recommendedVisual={currentResult.recommendedVisual}
            />

            {/* Step 5: Complete Retrieved Results Table */}
            <section className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
              <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 bg-slate-950/70 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300">
                    <TableIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Retrieved Query Results Table
                    </h3>
                    <p className="text-xs text-slate-400">
                      {currentResult.results.rowCount} row{currentResult.results.rowCount === 1 ? '' : 's'} returned from SQLite
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <DataTable data={currentResult.results} />
              </div>
            </section>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-[#070b14] py-6 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">AGENTIC</span>
            <span>– Text-to-SQL Data Agent with Autonomous Self-Correction</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Strict Read-Only Enforcement
            </span>
            <span className="text-slate-700">•</span>
            <span>SQLite Wasm Engine</span>
            <span className="text-slate-700">•</span>
            <span>Gemini 3.8 Flash SDK</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SchemaModal
        isOpen={isSchemaOpen}
        onClose={() => setIsSchemaOpen(false)}
      />

      <SelfCorrectionDemoModal
        isOpen={isSelfCorrectionDemoOpen}
        onClose={() => setIsSelfCorrectionDemoOpen(false)}
        onRunScenario={runSelfCorrectionScenario}
        isLoading={isLoading}
      />

      <SqlLabModal
        isOpen={isSqlLabOpen}
        onClose={() => setIsSqlLabOpen(false)}
        initialSql={labInitialSql}
        onApplyToDashboard={handleApplyLabToDashboard}
      />

      <QueryHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectQuery={(item) => runQuery(item.question)}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}
