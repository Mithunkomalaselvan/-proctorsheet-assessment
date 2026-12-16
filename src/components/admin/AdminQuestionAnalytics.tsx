import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronRight, HelpCircle } from 'lucide-react';
import type { ComputedDashboardAnalytics } from '../../utils/adminAnalytics';

interface AdminQuestionAnalyticsProps {
  analytics: ComputedDashboardAnalytics;
  isDark: boolean;
}

export function AdminQuestionAnalytics({
  analytics,
  isDark,
}: AdminQuestionAnalyticsProps) {
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(1);

  const {
    questionStats,
    easiestQuestion,
    mostDifficultQuestion,
    highestIncorrectQuestion,
    mostUnansweredQuestion,
  } = analytics;

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '0.5rem',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
  };

  if (questionStats.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <HelpCircle className="mx-auto h-10 w-10 text-slate-400" />
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          No Question Analytics Available
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Question-level accuracy metrics will appear once candidate answers are recorded.
        </p>
      </div>
    );
  }

  const highlights = [
    {
      label: 'Easiest Question',
      item: easiestQuestion,
      metric: easiestQuestion ? `${easiestQuestion.correctPct}% correct` : '—',
      tone: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: 'Most Difficult Question',
      item: mostDifficultQuestion,
      metric: mostDifficultQuestion
        ? `${mostDifficultQuestion.correctPct}% correct`
        : '—',
      tone: 'text-red-700 dark:text-red-400',
    },
    {
      label: 'Highest Incorrect Rate',
      item: highestIncorrectQuestion,
      metric: highestIncorrectQuestion
        ? `${highestIncorrectQuestion.incorrectPct}% wrong`
        : '—',
      tone: 'text-red-700 dark:text-red-400',
    },
    {
      label: 'Most Frequently Unanswered',
      item: mostUnansweredQuestion,
      metric: mostUnansweredQuestion
        ? `${mostUnansweredQuestion.unansweredPct}% skipped`
        : '—',
      tone: 'text-amber-700 dark:text-amber-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Highlights Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {highlights.map((h) => (
          <div
            key={h.label}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {h.label}
            </p>
            <p className={`mt-1 font-mono text-lg font-bold tabular-nums ${h.tone}`}>
              {h.item ? `Q${h.item.questionNumber} · ${h.metric}` : 'No data'}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
              {h.item ? h.item.questionText : 'Awaiting submissions'}
            </p>
          </div>
        ))}
      </div>

      {/* Stacked Percentage Comparison Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Response Breakdown by Question (%)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comparing Correct, Incorrect, and Unanswered response percentages per question
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={questionStats.map((q) => ({
                name: `Q${q.questionNumber}`,
                Correct: q.correctPct,
                Incorrect: q.incorrectPct,
                Unanswered: q.unansweredPct,
              }))}
              margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                formatter={(val) => (
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    {val}
                  </span>
                )}
              />
              <Bar dataKey="Correct" stackId="a" fill="#16A34A" maxBarSize={52} />
              <Bar dataKey="Incorrect" stackId="a" fill="#DC2626" maxBarSize={52} />
              <Bar
                dataKey="Unanswered"
                stackId="a"
                fill="#D97706"
                radius={[4, 4, 0, 0]}
                maxBarSize={52}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Expandable Question-by-Question Table */}
      <section className="space-y-3">
        <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          Question Breakdown &amp; Candidate Responses (Click to expand)
        </h2>

        {questionStats.map((q) => {
          const isOpen = expandedQuestion === q.questionNumber;
          return (
            <div
              key={q.questionNumber}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedQuestion(isOpen ? null : q.questionNumber)
                }
                aria-expanded={isOpen}
                className="flex w-full flex-col justify-between gap-4 p-5 text-left transition-colors hover:bg-slate-50 sm:flex-row sm:items-center dark:hover:bg-slate-800/50"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <ChevronRight
                    className={`mt-0.5 h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? 'rotate-90 text-blue-700 dark:text-blue-400'
                        : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                      Question {q.questionNumber} · Answered by {q.totalAnswered}/{q.totalRespondents}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {q.questionText}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Correct Key:{' '}
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        {q.correctAnswer || '—'}
                      </span>
                    </p>
                  </div>
                </div>

                <dl className="grid shrink-0 grid-cols-3 gap-4 text-right font-mono text-xs tabular-nums">
                  <div>
                    <dt className="text-[10px] text-slate-500 dark:text-slate-400">
                      Correct
                    </dt>
                    <dd className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {q.correctCount} ({q.correctPct}%)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-slate-500 dark:text-slate-400">
                      Incorrect
                    </dt>
                    <dd className="font-semibold text-red-700 dark:text-red-400">
                      {q.incorrectCount} ({q.incorrectPct}%)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-slate-500 dark:text-slate-400">
                      Unanswered
                    </dt>
                    <dd className="font-semibold text-amber-700 dark:text-amber-400">
                      {q.unansweredCount} ({q.unansweredPct}%)
                    </dd>
                  </div>
                </dl>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="border-t border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                  {q.responses.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No candidate responses recorded for this question under active filters.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                      <table className="min-w-full divide-y divide-slate-200 text-xs dark:divide-slate-800">
                        <thead className="bg-slate-50 text-left text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                          <tr>
                            <th className="px-3.5 py-2.5 font-medium">Candidate Name</th>
                            <th className="px-3.5 py-2.5 font-medium">Submission ID</th>
                            <th className="px-3.5 py-2.5 font-medium">Selected Answer</th>
                            <th className="px-3.5 py-2.5 font-medium">Status</th>
                            <th className="px-3.5 py-2.5 text-right font-medium">Marks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {q.responses.map((resp, i) => {
                            const statusLower = resp.isCorrect.toLowerCase();
                            const tone =
                              statusLower === 'yes'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : statusLower === 'unanswered'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-red-700 dark:text-red-400';

                            return (
                              <tr key={`${resp.submissionId}-${i}`}>
                                <td className="px-3.5 py-2 font-medium text-slate-900 dark:text-slate-100">
                                  {resp.candidateName}
                                </td>
                                <td className="px-3.5 py-2 font-mono text-slate-500 dark:text-slate-400">
                                  {resp.submissionId}
                                </td>
                                <td className="px-3.5 py-2 text-slate-700 dark:text-slate-300">
                                  {resp.selectedAnswer}
                                </td>
                                <td className={`px-3.5 py-2 font-semibold ${tone}`}>
                                  {statusLower === 'yes'
                                    ? 'Correct'
                                    : statusLower === 'unanswered'
                                    ? 'Unanswered'
                                    : 'Incorrect'}
                                </td>
                                <td className="px-3.5 py-2 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                                  {resp.marksObtained}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          );
        })}
      </section>
    </div>
  );
}
