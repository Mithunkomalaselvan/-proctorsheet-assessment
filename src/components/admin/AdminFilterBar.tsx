import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Filter, RotateCcw, Search } from 'lucide-react';
import type { AdminFilterState, ScoreBandFilter } from '../../types/admin';

interface AdminFilterBarProps {
  filters: AdminFilterState;
  availableTestTitles: string[];
  totalCount: number;
  filteredCount: number;
  onChange: (next: AdminFilterState) => void;
  onClear: () => void;
}

export function AdminFilterBar({
  filters,
  availableTestTitles,
  totalCount,
  filteredCount,
  onChange,
  onClear,
}: AdminFilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const activeFilterCount = [
    filters.testTitle !== 'all',
    filters.dateFrom !== '',
    filters.dateTo !== '',
    filters.searchQuery.trim() !== '',
    filters.submissionStatus !== 'all',
    filters.submissionType !== 'all',
    filters.scoreRange !== 'all',
    filters.passFail !== 'all',
    filters.activityFilter !== 'all',
  ].filter(Boolean).length;

  const update = <K extends keyof AdminFilterState>(
    key: K,
    value: AdminFilterState[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <section
      aria-label="Global dashboard filters"
      className="rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${
          isOpen
            ? 'border-b border-slate-200 pb-3 dark:border-slate-800'
            : ''
        }`}
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="flex items-center gap-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:text-slate-900 dark:text-slate-200 dark:hover:text-white"
        >
          <Filter className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
          <span>Global Slicers &amp; Filters</span>
          {activeFilterCount > 0 && (
            <span className="font-mono text-[11px] font-semibold text-blue-700 tabular-nums dark:text-blue-400">
              · {activeFilterCount} active
            </span>
          )}
          <span className="text-slate-400">·</span>
          <span className="font-mono font-normal text-slate-500 tabular-nums dark:text-slate-400">
            Showing {filteredCount} of {totalCount} records
          </span>
        </button>

        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Clear ({activeFilterCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span>{isOpen ? 'Minimize' : 'Open Filters'}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5"
          >
            {/* Search Candidate / Email / Phone */}
            <div className="sm:col-span-2 lg:col-span-2 xl:col-span-1">
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Search Name / Email / Phone
              </label>
              <div className="relative mt-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={filters.searchQuery}
                  onChange={(e) => update('searchQuery', e.target.value)}
                  placeholder="Search candidate..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Test Title */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Test Title
              </label>
              <select
                value={filters.testTitle}
                onChange={(e) => update('testTitle', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="all">All Assessments</option>
                {availableTestTitles.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </div>

            {/* Submission Status */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Submission Status
              </label>
              <select
                value={filters.submissionStatus}
                onChange={(e) =>
                  update(
                    'submissionStatus',
                    e.target.value as AdminFilterState['submissionStatus']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="incomplete">Incomplete</option>
              </select>
            </div>

            {/* Submission Type */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Submission Mode
              </label>
              <select
                value={filters.submissionType}
                onChange={(e) =>
                  update(
                    'submissionType',
                    e.target.value as AdminFilterState['submissionType']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="all">Manual &amp; Automatic</option>
                <option value="Manual">Manual Only</option>
                <option value="Automatic">Automatic Only</option>
              </select>
            </div>

            {/* Score Range */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Score Range
              </label>
              <select
                value={filters.scoreRange}
                onChange={(e) =>
                  update('scoreRange', e.target.value as ScoreBandFilter)
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="all">All Score Bands</option>
                <option value="0-20">0–20%</option>
                <option value="21-40">21–40%</option>
                <option value="41-60">41–60%</option>
                <option value="61-80">61–80%</option>
                <option value="81-100">81–100%</option>
              </select>
            </div>

            {/* Pass / Fail */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Pass / Fail
              </label>
              <select
                value={filters.passFail}
                onChange={(e) =>
                  update('passFail', e.target.value as AdminFilterState['passFail'])
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="all">All Outcomes</option>
                <option value="pass">Passed Only</option>
                <option value="fail">Failed Only</option>
              </select>
            </div>

            {/* Activity Count */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Activity Count
              </label>
              <select
                value={filters.activityFilter}
                onChange={(e) =>
                  update(
                    'activityFilter',
                    e.target.value as AdminFilterState['activityFilter']
                  )
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="all">All Activity Levels</option>
                <option value="none">Zero Flagged Events</option>
                <option value="any">Any Tab Switch / Right-Click</option>
                <option value="high">High Activity Warning</option>
              </select>
            </div>

            {/* Date From */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Date From
              </label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => update('dateFrom', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            {/* Date To */}
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Date To
              </label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => update('dateTo', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
