import React from 'react';
import { ALLOWED_BRANCHES } from '../constants/branches';
import { Layers } from 'lucide-react';

export const BranchFilter = ({
  selectedBranch,
  onSelectBranch,
  isAuthenticated,
  onRequireAuth,
}) => {
  const handleClick = (branchCode) => {
    if (!isAuthenticated && onRequireAuth) {
      onRequireAuth('login');
      return;
    }
    onSelectBranch(branchCode);
  };

  return (
    <section className="pt-2 pb-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          <span>Engineering Branch (9 Supported)</span>
        </div>
        {selectedBranch && (
          <button
            onClick={() => handleClick('')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition cursor-pointer"
          >
            Clear branch filter
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start">
        {/* All Branches Option */}
        <button
          className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer flex items-center gap-2 ${
            !selectedBranch
              ? 'btn-glow text-white font-semibold border border-transparent'
              : 'bg-white/[0.04] text-slate-500 border border-white/[0.07] hover:text-slate-200 hover:bg-white/[0.07] hover:border-white/[0.12]'
          }`}
          onClick={() => handleClick('')}
        >
          <span className="w-2 h-2 rounded-full bg-slate-500"></span>
          <span>All Branches</span>
        </button>

        {/* 9 Allowed Branches */}
        {ALLOWED_BRANCHES.map((b) => {
          const isActive = selectedBranch === b.code || selectedBranch === b.name;
          return (
            <button
              key={b.id}
              className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer flex items-center gap-2 border ${
                isActive
                  ? 'btn-glow text-white font-semibold border-transparent ring-1 ring-indigo-500/40'
                  : 'bg-white/[0.04] text-slate-500 border-white/[0.07] hover:text-slate-200 hover:bg-white/[0.07] hover:border-white/[0.12]'
              }`}
              onClick={() => handleClick(b.code)}
              title={b.description}
            >
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                  isActive ? 'bg-white/20 text-white' : 'bg-white/[0.06] text-slate-400'
                }`}
              >
                {b.code}
              </span>
              <span>{b.shortName}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
