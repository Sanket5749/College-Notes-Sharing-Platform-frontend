import React from 'react';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Search, Sparkles, LogIn, LogOut, BadgeCheck, UserPlus } from 'lucide-react';

export const Header = ({ onOpenAuth, onOpenAi, searchQuery, onSearchChange }) => {
  const { user, isAuthenticated, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const isUserVerified = Boolean(user?.is_verified || (user?.notes_count && user.notes_count >= 10));

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-[#070D1A]/85 border-b border-white/[0.06] transition-all duration-200 shadow-xl shadow-black/30">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <div
          className="flex min-w-0 items-center gap-2 sm:gap-2.5 font-bold text-lg text-slate-100 hover:opacity-90 cursor-pointer select-none"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 ring-1 ring-inset ring-white/10">
            <BookOpen size={20} />
          </div>
          <span className="min-w-0 truncate whitespace-nowrap tracking-tight text-base sm:text-xl font-extrabold">
            Edu<span className="text-gradient">Notes</span>
            <span className="hidden text-gradient sm:inline"> Rcpit</span>
          </span>
        </div>

        {/* Live Search Bar */}
        <div className="relative hidden md:flex items-center flex-1 max-w-md mx-4">
          <Search size={16} className="absolute left-3.5 text-slate-500 pointer-events-none" />
          <input
            type="text"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 focus:bg-white/[0.06] transition-all"
            placeholder="Search notes by subject, title..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Actions & User State */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button
            className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-sm font-semibold text-cyan-200 bg-cyan-500/10 border border-cyan-400/20 hover:bg-cyan-500/20 transition-all cursor-pointer"
            onClick={onOpenAi}
            title="Study AI"
            aria-label="Study AI"
          >
            <Sparkles size={15} />
            <span className="hidden sm:inline">Study AI</span>
          </button>
          {isAuthenticated && user ? (
            <>
              {/* User Profile & PRN Badge */}
              <div
                className="flex min-w-0 items-center gap-2 sm:gap-2.5 px-2 sm:px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.08] transition-all"
                title={
                  isUserVerified
                    ? `Verified Contributor (${user.notes_count || '10+'} notes shared)`
                    : `Logged in as ${user.name}`
                }
              >
                <div className="relative shrink-0">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-slate-950 ring-1 ring-inset ring-white/20">
                    {getInitials(user.name)}
                  </div>
                  {isUserVerified && (
                    <span
                      className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#060B14] flex items-center justify-center text-cyan-400"
                      title="Verified Contributor (10+ notes)"
                    >
                      <BadgeCheck size={12} className="fill-cyan-400 text-[#060B14]" />
                    </span>
                  )}
                </div>
                <div className="hidden sm:flex min-w-0 flex-col text-left">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-slate-200 max-w-[110px] truncate">
                      {user.name}
                    </span>
                    {isUserVerified && (
                      <span title="Verified Contributor: Uploaded 10+ study notes">
                        <BadgeCheck size={13} className="text-cyan-400 shrink-0 fill-cyan-400/20" />
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 font-semibold leading-tight">
                    {user.prn ? `PRN: ${user.prn}` : user.role.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Logout Button */}
              <button
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.07] transition-all cursor-pointer"
                onClick={logout}
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/[0.07] transition-all cursor-pointer"
                onClick={() => onOpenAuth('login')}
                aria-label="Sign In"
              >
                <LogIn size={15} />
                <span className="hidden sm:inline">Sign In</span>
              </button>

              <button
                className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl text-sm font-semibold text-white btn-glow cursor-pointer"
                onClick={() => onOpenAuth('register')}
                aria-label="Create Account"
              >
                <UserPlus size={15} className="sm:hidden" />
                <span className="hidden sm:inline">Create Account</span>
              </button>
            </>
          )}
        </div>
      </div>
      <div className="px-3 pb-3 md:hidden">
        <div className="relative mx-auto max-w-7xl">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input
            type="text"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 focus:bg-white/[0.06] transition-all"
            placeholder="Search notes..."
            aria-label="Search notes"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>
    </header>
  );
};
