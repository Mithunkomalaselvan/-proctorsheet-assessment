import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Layers,
  UserCheck,
} from 'lucide-react';
import type { AdminDashboardPayload, SheetCandidateResult } from '../../types/admin';
import {
  computeDashboardAnalytics,
  deduplicateResults,
  type ComputedDashboardAnalytics,
} from '../../utils/adminAnalytics';
import {
  exportActivityLogsCsv,
  exportActivityLogsXlsx,
  exportCandidateResultsCsv,
  exportCandidateResultsXlsx,
  exportConsolidatedReportXlsx,
  exportIndividualCandidateReportCsv,
  exportIndividualCandidateReportXlsx,
  exportQuestionAnalyticsCsv,
  exportQuestionAnalyticsXlsx,
} from '../../utils/adminExport';

interface AdminReportsPageProps {
  payload: AdminDashboardPayload;
  filteredResults: SheetCandidateResult[];
  filteredAnalytics: ComputedDashboardAnalytics;
  passingPercentage: number;
  highActivityThreshold: number;
  onSelectCandidate: (candidate: SheetCandidateResult) => void;
}

export function AdminReportsPage({
  payload,
  filteredResults,
  filteredAnalytics,
  passingPercentage,
  highActivityThreshold,
  onSelectCandidate,
}: AdminReportsPageProps) {
  const [scope, setScope] = useState<'filtered' | 'all'>('filtered');

  const allUniqueResults = useMemo(
    () => deduplicateResults(payload.results),
    [payload.results]
  );

  const allAnalytics = useMemo(
    () =>
      computeDashboardAnalytics(
        payload,
        allUniqueResults,
        passingPercentage,
        highActivityThreshold
      ),
    [payload, allUniqueResults, passingPercentage, highActivityThreshold]
  );

  const activeResults = scope === 'filtered' ? filteredResults : allUniqueResults;
  const activeAnalytics =
    scope === 'filtered' ? filteredAnalytics : allAnalytics;

  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>('');

  const effectiveSubmissionId = useMemo(() => {
    if (
      selectedSubmissionId &&
      allUniqueResults.some((r) => r.submissionId === selectedSubmissionId)
    ) {
      return selectedSubmissionId;
    }
    return activeResults[0]?.submissionId || allUniqueResults[0]?.submissionId || '';
  }, [selectedSubmissionId, activeResults, allUniqueResults]);

  const selectedCandidate = useMemo(
    () =>
      allUniqueResults.find((r) => r.submissionId === effectiveSubmissionId) ||
      null,
    [allUniqueResults, effectiveSubmissionId]
  );

  const selectedCandidateAnswers = useMemo(
    () =>
      selectedCandidate
        ? payload.answers.filter(
            (a) => a.submissionId === selectedCandidate.submissionId
          )
        : [],
    [payload.answers, selectedCandidate]
  );

  const selectedCandidateLogs = useMemo(
    () =>
      selectedCandidate
        ? payload.activityLogs.filter(
            (l) => l.submissionId === selectedCandidate.submissionId
          )
        : [],
    [payload.activityLogs, selectedCandidate]
  );

  const hasDataset = activeResults.length > 0;

  return (
    <div className="space-y-6">
      {/* Scope Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Export &amp; Reporting Center
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Download live assessment records directly from Google Sheets in CSV or Excel (.xlsx) format.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setScope('filtered')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              scope === 'filtered'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Filtered View ({filteredResults.length})
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              scope === 'all'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            All Records ({allUniqueResults.length})
          </button>
        </div>
      </div>

      {/* Consolidated Multi-Sheet Workbook */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/60 dark:text-blue-400">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Consolidated Assessment Report Workbook
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Multi-sheet Excel (.xlsx) report combining Executive KPIs, Candidate Results, Question Analytics, Candidate Answers, and Activity Logs.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!hasDataset}
            onClick={() =>
              exportConsolidatedReportXlsx({
                kpis: activeAnalytics.kpis,
                results: activeResults,
                answers: activeAnalytics.filteredAnswers,
                logs: activeAnalytics.filteredLogs,
                questionStats: activeAnalytics.questionStats,
                passingPercentage,
                syncedAtIso: payload.syncedAtIso,
              })
            }
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Download Consolidated .XLSX</span>
          </button>
        </div>
      </div>

      {/* Dataset Exports Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Candidate Results */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                All Candidate Results
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {activeResults.length} rows
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Includes candidate contact info, scores, percentages, pass/fail outcomes, durations, tab switches, and submission modes.
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={!hasDataset}
              onClick={() =>
                exportCandidateResultsCsv(activeResults, passingPercentage)
              }
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              disabled={!hasDataset}
              onClick={() =>
                exportCandidateResultsXlsx(activeResults, passingPercentage)
              }
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Question-Wise Performance */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Question-Wise Performance
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {activeAnalytics.questionStats.length} questions
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Item difficulty breakdown showing respondent counts, correct vs. incorrect rates, and unanswered percentages per question.
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={activeAnalytics.questionStats.length === 0}
              onClick={() =>
                exportQuestionAnalyticsCsv(activeAnalytics.questionStats)
              }
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              disabled={activeAnalytics.questionStats.length === 0}
              onClick={() =>
                exportQuestionAnalyticsXlsx(activeAnalytics.questionStats)
              }
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Activity Logs */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Activity Logs
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {activeAnalytics.filteredLogs.length} events
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Chronological audit trail of tab switches, window focus changes, right-click attempts, and keyboard shortcut events.
            </p>
          </div>
          <div className="mt-5 flex items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={activeAnalytics.filteredLogs.length === 0}
              onClick={() => exportActivityLogsCsv(activeAnalytics.filteredLogs)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              disabled={activeAnalytics.filteredLogs.length === 0}
              onClick={() =>
                exportActivityLogsXlsx(activeAnalytics.filteredLogs)
              }
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Excel (.xlsx)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Individual Candidate Report Export */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <UserCheck className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Individual Candidate Report
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Select a specific candidate to download their complete profile, question-by-question answer sheet, and activity timeline.
            </p>

            {allUniqueResults.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                No candidate submissions recorded yet.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
                <select
                  value={effectiveSubmissionId}
                  onChange={(e) => setSelectedSubmissionId(e.target.value)}
                  aria-label="Select candidate for individual report"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {allUniqueResults.map((r) => (
                    <option key={r.submissionId} value={r.submissionId}>
                      {r.candidateName} ({r.submissionId}) — {r.totalMarks}/
                      {r.totalQuestions} ({r.percentage}%)
                    </option>
                  ))}
                </select>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!selectedCandidate}
                    onClick={() =>
                      selectedCandidate && onSelectCandidate(selectedCandidate)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview Report</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedCandidate}
                    onClick={() =>
                      selectedCandidate &&
                      exportIndividualCandidateReportCsv(
                        selectedCandidate,
                        selectedCandidateAnswers,
                        selectedCandidateLogs,
                        passingPercentage
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Download CSV</span>
                  </button>
                  <button
                    type="button"
                    disabled={!selectedCandidate}
                    onClick={() =>
                      selectedCandidate &&
                      exportIndividualCandidateReportXlsx(
                        selectedCandidate,
                        selectedCandidateAnswers,
                        selectedCandidateLogs,
                        passingPercentage
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-45 dark:bg-blue-700 dark:hover:bg-blue-600"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    <span>Download .XLSX</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
