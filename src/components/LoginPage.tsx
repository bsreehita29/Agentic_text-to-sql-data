import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { User } from '../types';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('elena.rostova@agentic-corp.com');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [department, setDepartment] = useState('Data & Analytics');
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const deriveNameFromEmail = (addr: string) => {
    const local = addr.split('@')[0] || 'Analyst';
    return local
      .split(/[._-]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      onLogin({
        id: 'emp_' + Math.random().toString(36).substring(2, 9),
        name: deriveNameFromEmail(email),
        email: email.trim() || 'elena.rostova@agentic-corp.com',
        role: department === 'Executive Leadership' ? 'VP of Operations' : 'Senior Data Analyst',
        department,
      });
      setIsLoading(false);
    }, 450);
  };

  const handleCorporateSso = (profile: 'analyst' | 'executive') => {
    setIsLoading(true);
    setTimeout(() => {
      if (profile === 'analyst') {
        onLogin({
          id: 'emp_analyst_01',
          name: 'Elena Rostova',
          email: 'elena.rostova@agentic-corp.com',
          role: 'Senior Data Analyst',
          department: 'Data & Analytics',
        });
      } else {
        onLogin({
          id: 'emp_exec_02',
          name: 'Marcus Vance',
          email: 'marcus.vance@agentic-corp.com',
          role: 'VP of Revenue Operations',
          department: 'Executive Leadership',
        });
      }
      setIsLoading(false);
    }, 350);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col lg:flex-row">
      {/* Left Brand & Corporate Context Panel */}
      <div className="relative lg:w-[54%] flex flex-col justify-between p-8 sm:p-12 lg:p-14 overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-[#090f1e]">
        {/* Architectural Backdrop Image with Fallback */}
        {!imageError ? (
          <img
            src="/src/assets/images/company_login_architecture_1796320452991.jpg"
            alt="Agentic Corporation Headquarters"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        ) : (
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'radial-gradient(circle at 25% 25%, rgba(99, 102, 241, 0.25), transparent 55%), radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.2), transparent 55%)',
            }}
          />
        )}

        {/* Measured Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/75 to-[#070b14]/60 pointer-events-none" />

        {/* Corporate Header Lockup */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-900/40">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">AGENTIC</span>
              <span className="ml-2 text-xs text-slate-400 font-medium">Enterprise Systems</span>
            </div>
          </div>
          <span className="text-xs text-slate-400">Corporate Portal</span>
        </div>

        {/* Central Corporate Statement */}
        <div className="relative z-10 my-12 lg:my-0 max-w-xl space-y-5">
          <p className="text-xs font-semibold tracking-wider uppercase text-violet-400">
            Internal Intelligence & Reporting Workspace
          </p>
          <h1
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            Enterprise data intelligence, governed by design.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
            Access company revenue databases, query operational records in plain English, and inspect automated visual reports inside a protected read-only environment.
          </p>

          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-800/80">
            <div>
              <div className="text-lg font-bold text-white tabular-nums">5 Tables</div>
              <div className="text-xs text-slate-400 mt-0.5">Live Sales Warehouse</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white tabular-nums">Read-Only</div>
              <div className="text-xs text-slate-400 mt-0.5">SQL Execution Policy</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white tabular-nums">Auto-Heal</div>
              <div className="text-xs text-slate-400 mt-0.5">Query Error Recovery</div>
            </div>
          </div>
        </div>

        {/* Quiet Enterprise Compliance Footer */}
        <div className="relative z-10 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-violet-400" />
            <span>SOC 2 Type II</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>TLS 1.3 Encrypted</span>
          <span aria-hidden="true">·</span>
          <span>© 2026 Agentic Systems Inc.</span>
        </div>
      </div>

      {/* Right Corporate Sign-In Form */}
      <div className="lg:w-[46%] flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-[#070b14]">
        <div className="w-full max-w-md space-y-7">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Sign in to your account
            </h2>
            <p className="text-sm text-slate-400">
              Use your corporate email address or organization single sign-on.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="corp-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  id="corp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-100 text-sm placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="corp-password" className="block text-xs font-medium text-slate-300">
                  Password
                </label>
                <span className="text-xs text-violet-400">SSO Managed</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  id="corp-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="corp-dept" className="block text-xs font-medium text-slate-300 mb-1.5">
                Department Workspace
              </label>
              <select
                id="corp-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
              >
                <option value="Data & Analytics">Data & Analytics</option>
                <option value="Executive Leadership">Executive Leadership</option>
                <option value="Finance Operations">Finance Operations</option>
                <option value="Database Engineering">Database Engineering</option>
              </select>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-violet-600 focus:ring-violet-500"
                />
                <span>Keep me signed in for 8 hours</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-sm shadow-lg shadow-violet-900/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Corporate SSO Divider */}
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-800" />
            <span className="flex-shrink mx-3 text-xs text-slate-500">
              or continue with corporate SSO
            </span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          {/* 1-Click Corporate SSO Directory Accounts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleCorporateSso('analyst')}
              disabled={isLoading}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-violet-500/50 hover:bg-slate-900 text-left transition-colors disabled:opacity-60"
            >
              <div className="w-7 h-7 rounded-md bg-violet-600/20 text-violet-300 flex items-center justify-center text-xs font-bold shrink-0">
                ER
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">Elena Rostova</div>
                <div className="text-[11px] text-slate-400 truncate">Data Analyst SSO</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleCorporateSso('executive')}
              disabled={isLoading}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-900 text-left transition-colors disabled:opacity-60"
            >
              <div className="w-7 h-7 rounded-md bg-blue-600/20 text-blue-300 flex items-center justify-center text-xs font-bold shrink-0">
                MV
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">Marcus Vance</div>
                <div className="text-[11px] text-slate-400 truncate">Executive SSO</div>
              </div>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-slate-400" />
              Authorized Personnel Only
            </span>
            <span>Security · Privacy · Help</span>
          </div>
        </div>
      </div>
    </div>
  );
};
