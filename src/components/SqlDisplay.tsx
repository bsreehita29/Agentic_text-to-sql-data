import React, { useState } from 'react';
import { 
  Code2, 
  Copy, 
  Check, 
  ShieldCheck, 
  Terminal, 
  Sparkles, 
  ExternalLink,
  AlignLeft
} from 'lucide-react';
import { format } from 'sql-formatter';

interface SqlDisplayProps {
  sql: string;
  onOpenInLab: (sql: string) => void;
}

export const SqlDisplay: React.FC<SqlDisplayProps> = ({ sql, onOpenInLab }) => {
  const [copied, setCopied] = useState(false);
  const [isFormatted, setIsFormatted] = useState(false);

  const formattedSql = React.useMemo(() => {
    try {
      return format(sql, { language: 'sqlite' });
    } catch {
      return sql;
    }
  }, [sql]);

  const displayedSql = isFormatted ? formattedSql : sql;

  const handleCopy = () => {
    navigator.clipboard.writeText(displayedSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 bg-slate-950/70 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4 h-4 text-violet-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
            Generated SQLite Query
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/70 text-emerald-300 border border-emerald-500/30">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            Read-Only Verified
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsFormatted(!isFormatted)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
              isFormatted
                ? 'bg-violet-950/60 border-violet-500/40 text-violet-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Format SQL with standard indentation"
          >
            <AlignLeft className="w-3.5 h-3.5" />
            <span>Format</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            onClick={() => onOpenInLab(displayedSql)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-950/50 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-900/50 hover:text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open in SQL Lab</span>
          </button>
        </div>
      </div>

      {/* Code body */}
      <div className="p-4 bg-[#070b14] overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-violet-200/90 selection:bg-violet-700 selection:text-white">
        <pre className="whitespace-pre-wrap">{displayedSql}</pre>
      </div>
    </div>
  );
};
