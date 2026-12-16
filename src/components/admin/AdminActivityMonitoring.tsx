import { useState } from 'react';
import { AlertTriangle, Eye, ShieldAlert, X } from 'lucide-react';
import type {
  CandidateActivitySummary,
  ComputedDashboardAnalytics,
} from '../../utils/adminAnalytics';

interface AdminActivityMonitoringProps {
  analytics: ComputedDashboardAnalytics;
  highActivityThreshold: number;
}

export function AdminActivityMonitoring({
  analytics,
  highActivityThreshold,
}: AdminActivityMonitoringProps) {
  const [eventTypeFilter, setEventTypeFilter] = useState<string>('all');
  const [selectedCandidateSummary, setSelectedCandidateSummary] =
    useState<CandidateActivitySummary | null>(null);

  const { activityTotals, candidateActivitySummaries, filteredLogs } =
    analytics;

  const eventTypes = Array.from(
    new Set(filteredLogs.map((l) => l.eventType))
  ).sort();

  const displayedLogs =
    eventTypeFilter === 'all'
      ? filteredLogs
      : filteredLogs.filter((l) => l.eventType === eventTypeFilter);

  return (
    <div className="space-y-6">
      {/* Honest Scope Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Eye className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
        <p className="leading-relaxed">
          Activity monitoring reflects browser events actually detected and logged during active assessments (Page Visibility tab switches, window focus loss, blocked right-click attempts, and detectable developer-tools keyboard shortcuts). External applications, OS screenshots, or hardware tools cannot be completely prevented or detected from a web browser.
        </p>
      </div>

      {/* Totals KPI Strip */}
      <dl className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tab Switches Detected
          </dt>
          <dd className="mt-1.5 font-mono text-2xl font-bold text-amber-700 tabular-nums dark:text-amber-400">
            {activityTotals.tabSwitches}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Right-Click Attempts
          </dt>
          <dd className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {activityTotals.rightClicks}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Window Blur Events
          </dt>
          <dd className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {activityTotals.windowBlurs}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            DevTools Shortcuts
          </dt>
          <dd className="mt-1.5 font-mono text-2xl font-bold text-red-700 tabular-nums dark:text-red-400">
            {activityTotals.devToolsAttempts}
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Other Recorded Events
          </dt>
          <dd className="mt-1.5 font-mono text-2xl font-bold text-slate-700 tabular-nums dark:text-slate-300">
            {activityTotals.otherEvents}
          </dd>
        </div>
      </dl>

      {/* Candidate-Wise Activity Summaries */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Candidate-Wise Activity Summary
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Warning indicator highlights candidates with ≥ {highActivityThreshold} tab switches. Click any row to view complete activity history.
            </p>
          </div>
        </div>

        {candidateActivitySummaries.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No candidate activity summaries match the active filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs dark:divide-slate-800">
              <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Candidate Name</th>
                  <th className="px-4 py-3 font-semibold">Submission ID</th>
                  <th className="px-4 py-3 text-right font-semibold">Tab Switches</th>
                  <th className="px-4 py-3 text-right font-semibold">Right-Clicks</th>
                  <th className="px-4 py-3 text-right font-semibold">Window Blurs</th>
                  <th className="px-4 py-3 text-right font-semibold">DevTools</th>
                  <th className="px-4 py-3 font-semibold">Activity Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {candidateActivitySummaries.map((c) => (
                  <tr
                    key={c.submissionId}
                    onClick={() => setSelectedCandidateSummary(c)}
                    className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {c.candidateName}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400">
                      {c.submissionId}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {c.tabSwitches}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {c.rightClicks}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {c.windowBlurs}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {c.devToolsAttempts}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {c.isHighActivity ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>High Activity ({c.totalFlaggedEvents})</span>
                        </span>
                      ) : c.totalFlaggedEvents > 0 ? (
                        <span className="text-slate-600 dark:text-slate-300">
                          Low ({c.totalFlaggedEvents})
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          Clean
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Full Activity Logs Table */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recorded Activity Event Stream ({displayedLogs.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chronological events synced from the Activity Logs Google Sheets tab
            </p>
          </div>

          <select
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
            aria-label="Filter by event type"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="all">All Event Types</option>
            {eventTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {displayedLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            <ShieldAlert className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            <p>No activity events recorded for the selected filters.</p>
          </div>
        ) : (
          <div className="max-h-[420px] overflow-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs dark:divide-slate-800">
              <thead className="sticky top-0 bg-slate-50 text-left text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Candidate Name</th>
                  <th className="px-4 py-3 font-semibold">Submission ID</th>
                  <th className="px-4 py-3 font-semibold">Event Type</th>
                  <th className="px-4 py-3 font-semibold">Event Description</th>
                  <th className="px-4 py-3 font-semibold">Event Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {displayedLogs.map((l) => {
                  const isFlagged = [
                    'TAB_SWITCH',
                    'WINDOW_BLUR',
                    'RIGHT_CLICK_ATTEMPT',
                    'DEVTOOLS_SHORTCUT',
                  ].includes(l.eventType.toUpperCase());

                  return (
                    <tr key={l.eventId}>
                      <td className="px-4 py-2.5 font-medium text-slate-900 whitespace-nowrap dark:text-slate-100">
                        {l.candidateName}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-500 whitespace-nowrap dark:text-slate-400">
                        {l.submissionId}
                      </td>
                      <td
                        className={`px-4 py-2.5 font-mono font-semibold whitespace-nowrap ${
                          isFlagged
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {l.eventType}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                        {l.eventDescription}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-400">
                        {l.eventTimestamp
                          ? new Date(l.eventTimestamp).toLocaleString()
                          : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Candidate Activity History Modal */}
      {selectedCandidateSummary && (
        <div
          className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-activity-history-title"
        >
          <div className="animate-modal-enter flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3
                  id="candidate-activity-history-title"
                  className="font-display text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  Activity History: {selectedCandidateSummary.candidateName}
                </h3>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {selectedCandidateSummary.submissionId} · {selectedCandidateSummary.tabSwitches} tab switches · {selectedCandidateSummary.rightClicks} right-clicks
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCandidateSummary(null)}
                aria-label="Close history"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {selectedCandidateSummary.logs.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No granular activity log entries recorded for this candidate.
                </p>
              ) : (
                <ol className="space-y-3">
                  {selectedCandidateSummary.logs.map((ev) => (
                    <li
                      key={ev.eventId}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {ev.eventType}
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                          {ev.eventTimestamp
                            ? new Date(ev.eventTimestamp).toLocaleString()
                            : '—'}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-700 dark:text-slate-300">
                        {ev.eventDescription}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
