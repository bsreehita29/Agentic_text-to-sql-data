import React from 'react';
import { 
  Bot, 
  Database, 
  Wrench, 
  History, 
  Code2, 
  LogOut, 
  Sparkles,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  onOpenSchema: () => void;
  onOpenSelfCorrectionDemo: () => void;
  onOpenSqlLab: () => void;
  onOpenHistory: () => void;
  historyCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onLogout,
  onOpenSchema,
  onOpenSelfCorrectionDemo,
  onOpenSqlLab,
  onOpenHistory,
  historyCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#080d1a]/85 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-violet-600 via-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-md shadow-violet-600/25">
            <Bot className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-base font-bold tracking-tight text-white whitespace-nowrap">
              AGENTIC
            </span>
            <span className="hidden sm:inline text-xs text-slate-500">·</span>
            <span className="hidden sm:inline text-xs text-slate-400 whitespace-nowrap">
              Enterprise Data Analytics
            </span>
          </div>
        </div>

        {/* Center / Action Navigation */}
        <div className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800">
          <button
            onClick={onOpenSchema}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5 text-blue-400" />
            <span>Schema Explorer</span>
          </button>

          <button
            onClick={onOpenSelfCorrectionDemo}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-violet-300 bg-violet-950/40 border border-violet-500/30 hover:bg-violet-900/50 hover:text-white transition-colors whitespace-nowrap"
          >
            <Wrench className="w-3.5 h-3.5 text-violet-400" />
            <span>Self-Correction Lab</span>
          </button>

          <button
            onClick={onOpenSqlLab}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors whitespace-nowrap"
          >
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>SQL Lab</span>
          </button>

          <button
            onClick={onOpenHistory}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors whitespace-nowrap"
          >
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span>History{historyCount > 0 ? ` (${historyCount})` : ''}</span>
          </button>
        </div>

        {/* Right: Engine status & User profile */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-emerald-400 font-medium whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Read-Only Verified</span>
          </div>

          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
            <div className="w-8 h-8 rounded-full bg-violet-600/25 border border-violet-500/40 flex items-center justify-center text-xs font-bold text-violet-200 shrink-0">
              {user.name
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0]?.toUpperCase())
                .join('')}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-white leading-tight">{user.name}</div>
              <div className="text-[11px] text-slate-400">{user.role}</div>
            </div>
            <button
              onClick={onLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Mobile nav bar */}
      <div className="flex md:hidden items-center justify-between pt-2.5 mt-2 border-t border-slate-800/60 overflow-x-auto gap-2">
        <button
          onClick={onOpenSchema}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 whitespace-nowrap"
        >
          <Database className="w-3 h-3 text-blue-400" />
          <span>Schema</span>
        </button>
        <button
          onClick={onOpenSelfCorrectionDemo}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-violet-300 bg-violet-950/50 border border-violet-500/30 whitespace-nowrap"
        >
          <Wrench className="w-3 h-3 text-violet-400" />
          <span>Demo Fix</span>
        </button>
        <button
          onClick={onOpenSqlLab}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 whitespace-nowrap"
        >
          <Code2 className="w-3 h-3 text-indigo-400" />
          <span>SQL Lab</span>
        </button>
        <button
          onClick={onOpenHistory}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 whitespace-nowrap"
        >
          <History className="w-3 h-3 text-slate-400" />
          <span>History ({historyCount})</span>
        </button>
      </div>
    </header>
  );
};
