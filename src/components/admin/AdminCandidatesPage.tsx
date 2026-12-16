import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  Users,
} from 'lucide-react';
import type { SheetCandidateResult } from '../../types/admin';
import { isResultPassed } from '../../utils/adminAnalytics';

interface AdminCandidatesPageProps {
  results: SheetCandidateResult[];
  passingPercentage: number;
  highActivityThreshold: number;
  onSelectCandidate: (candidate: SheetCandidateResult) => void;
}

type SortKey =
  | 'candidateName'
  | 'totalMarks'
  | 'percentage'
  | 'timeTakenSeconds'
  | 'tabSwitchCount'
  | 'submissionTime';

export function AdminCandidatesPage({
  results,
  passingPercentage,
  highActivityThreshold,
  onSelectCandidate,
}: AdminCandidatesPageProps) {
  const [sortKey, setSortKey] = useState<SortKey>('submissionTime');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'candidateName' ? 'asc' : 'desc');
    }
  };

  const sortedResults = useMemo(() => {
    const copy = [...results];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'candidateName') {
        cmp = a.candidateName.localeCompare(b.candidateName);
      } else if (sortKey === 'submissionTime') {
        const ta = new Date(a.submissionTime || a.startTime || 0).getTime();
        const tb = new Date(b.submissionTime || b.startTime || 0).getTime();
        cmp = ta - tb;
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [results, sortKey, sortDir]);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) {
      return <ArrowUpDown className="h-3 w-3 text-slate-400" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-blue-700 dark:text-blue-400" />
    ) : (
      <ArrowDown className="h-3 w-3 text-blue-700 dark:text-blue-400" />
    );
  };

  if (results.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <Users className="mx-auto h-10 w-10 text-slate-400" />
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          No Candidates Found
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          No candidate submissions match your current filters.
        </p>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Candidate Submissions ({sortedResults.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any candidate row to open their full question-by-question report and activity log
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-xs dark:divide-slate-800">
          <thead className="bg-slate-50 text-left text-slate-600 dark:bg-slate-950 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('candidateName')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <span>Candidate Name</span>
                  <SortIcon col="candidateName" />
                </button>
              </th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">Email Address</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">Mobile Number</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">Test Title</th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('totalMarks')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <span>Total Score</span>
                  <SortIcon col="totalMarks" />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('percentage')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <span>Percentage</span>
                  <SortIcon col="percentage" />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">Correct</th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">Wrong</th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">Unanswered</th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('timeTakenSeconds')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <span>Time Taken</span>
                  <SortIcon col="timeTakenSeconds" />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('tabSwitchCount')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <span>Tab Switches</span>
                  <SortIcon col="tabSwitchCount" />
                </button>
              </th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">Submission Type</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">Test Status</th>
              <th className="px-4 py-3 font-semibold whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => toggleSort('submissionTime')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <span>Submission Date</span>
                  <SortIcon col="submissionTime" />
                </button>
              </th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">Report</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
            {sortedResults.map((r) => {
              const passed = isResultPassed(r, passingPercentage);
              const highTabs = r.tabSwitchCount >= highActivityThreshold;
              return (
                <tr
                  key={r.submissionId}
                  onClick={() => onSelectCandidate(r)}
                  className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap dark:text-slate-100">
                    <div>{r.candidateName}</div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {r.submissionId}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap dark:text-slate-300">
                    {r.email || '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap dark:text-slate-300">
                    {r.mobileNumber || '—'}
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-slate-600 dark:text-slate-300">
                    {r.testTitle}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap dark:text-slate-100">
                    {r.totalMarks}/{r.totalQuestions}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                      passed
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {r.percentage}% · {passed ? 'Pass' : 'Fail'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-emerald-700 tabular-nums dark:text-emerald-400">
                    {r.correctAnswers}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-red-700 tabular-nums dark:text-red-400">
                    {r.wrongAnswers}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-amber-700 tabular-nums dark:text-amber-400">
                    {r.unansweredQuestions}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap dark:text-slate-300">
                    {r.timeTakenSeconds}s
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        highTabs
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {highTabs && <AlertTriangle className="h-3 w-3" />}
                      <span>{r.tabSwitchCount}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap dark:text-slate-300">
                    {r.submissionType}
                  </td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap dark:text-slate-300">
                    {r.testStatus}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-400">
                    {r.submissionTime
                      ? new Date(r.submissionTime).toLocaleDateString()
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCandidate(r);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Eye className="h-3 w-3" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
