import React from 'react';

export const SemesterFilter = ({
  selectedSemester,
  onSelectSemester,
  isAuthenticated,
  onRequireAuth,
}) => {
  const semesters = [
    { label: 'All Semesters', value: '' },
    { label: 'Semester 1', value: '1' },
    { label: 'Semester 2', value: '2' },
    { label: 'Semester 3', value: '3' },
    { label: 'Semester 4', value: '4' },
    { label: 'Semester 5', value: '5' },
    { label: 'Semester 6', value: '6' },
    { label: 'Semester 7', value: '7' },
    { label: 'Semester 8', value: '8' },
  ];

  const handleClick = (semValue) => {
    if (!isAuthenticated && onRequireAuth) {
      onRequireAuth('login');
      return;
    }
    onSelectSemester(semValue);
  };

  return (
    <section className="py-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start md:justify-center">
        {semesters.map((sem) => {
          const isActive = selectedSemester === sem.value;
          return (
            <button
              key={sem.value}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'btn-glow text-white font-semibold border border-transparent'
                  : 'bg-white/[0.04] text-slate-500 border border-white/[0.07] hover:text-slate-200 hover:bg-white/[0.07] hover:border-white/[0.12]'
              }`}
              onClick={() => handleClick(sem.value)}
            >
              {sem.label}
            </button>
          );
        })}
      </div>
    </section>
  );
};

