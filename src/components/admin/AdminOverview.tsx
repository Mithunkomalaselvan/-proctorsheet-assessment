import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DatabaseZap } from 'lucide-react';
import type { ComputedDashboardAnalytics } from '../../utils/adminAnalytics';

interface AdminOverviewProps {
  analytics: ComputedDashboardAnalytics;
  passingPercentage: number;
  isDark: boolean;
}

const PASS_FAIL_COLORS = ['#16A34A', '#DC2626'];
const COMPLETION_COLORS = ['#1D4ED8', '#D97706', '#0F766E', '#6366F1'];

export function AdminOverview({
  analytics,
  passingPercentage,
  isDark,
}: AdminOverviewProps) {
  const { kpis } = analytics;
  const total = kpis.totalCandidates;
  const completedPct =
    total > 0 ? ((kpis.completedAssessments / total) * 100).toFixed(1) : '0.0';
  const incompletePct =
    total > 0 ? ((kpis.incompleteAssessments / total) * 100).toFixed(1) : '0.0';
  const totalQuestionResponses =
    kpis.totalCorrectAnswers +
    kpis.totalWrongAnswers +
    kpis.totalUnansweredQuestions;
  const correctRatio =
    totalQuestionResponses > 0
      ? ((kpis.totalCorrectAnswers / totalQuestionResponses) * 100).toFixed(1)
      : '0.0';
  const wrongRatio =
    totalQuestionResponses > 0
      ? ((kpis.totalWrongAnswers / totalQuestionResponses) * 100).toFixed(1)
      : '0.0';
  const unansweredRatio =
    totalQuestionResponses > 0
      ? ((kpis.totalUnansweredQuestions / totalQuestionResponses) * 100).toFixed(1)
      : '0.0';
  const avgTabsPerCandidate =
    total > 0 ? (kpis.totalTabSwitches / total).toFixed(2) : '0.00';

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '0.5rem',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
  };

  const kpiCards = [
    {
      label: 'Total Candidates',
      value: String(kpis.totalCandidates),
      sub: 'Unique submissions',
      tone: 'neutral',
    },
    {
      label: 'Completed Assessments',
      value: String(kpis.completedAssessments),
      sub: `${completedPct}% of candidates`,
      tone: 'positive',
    },
    {
      label: 'Incomplete Assessments',
      value: String(kpis.incompleteAssessments),
      sub: `${incompletePct}% of candidates`,
      tone: kpis.incompleteAssessments > 0 ? 'warning' : 'neutral',
    },
    {
      label: 'Average Score',
      value: `${kpis.averageScore} / ${kpis.maxPossibleScore}`,
      sub: `Marks scale 0–${kpis.maxPossibleScore}`,
      tone: 'accent',
    },
    {
      label: 'Average Percentage',
      value: `${kpis.averagePercentage}%`,
      sub: `Threshold: ${passingPercentage}%`,
      tone:
        kpis.averagePercentage >= passingPercentage ? 'positive' : 'warning',
    },
    {
      label: 'Highest Score',
      value: `${kpis.highestScore} / ${kpis.maxPossibleScore}`,
      sub:
        total > 0
          ? `${Math.round((kpis.highestScore / kpis.maxPossibleScore) * 100)}% peak`
          : 'No attempts yet',
      tone: 'positive',
    },
    {
      label: 'Lowest Score',
      value: `${kpis.lowestScore} / ${kpis.maxPossibleScore}`,
      sub:
        total > 0
          ? `${Math.round((kpis.lowestScore / kpis.maxPossibleScore) * 100)}% floor`
          : 'No attempts yet',
      tone: 'neutral',
    },
    {
      label: 'Pass Rate',
      value: `${kpis.passRate}%`,
      sub: `${kpis.passedCount} passed · ${kpis.failedCount} failed`,
      tone: kpis.passRate >= 50 ? 'positive' : 'danger',
    },
    {
      label: 'Total Correct Answers',
      value: String(kpis.totalCorrectAnswers),
      sub: `${correctRatio}% of all items`,
      tone: 'positive',
    },
    {
      label: 'Total Wrong Answers',
      value: String(kpis.totalWrongAnswers),
      sub: `${wrongRatio}% of all items`,
      tone: 'danger',
    },
    {
      label: 'Total Unanswered',
      value: String(kpis.totalUnansweredQuestions),
      sub: `${unansweredRatio}% skipped`,
      tone: kpis.totalUnansweredQuestions > 0 ? 'warning' : 'neutral',
    },
    {
      label: 'Total Tab Switches',
      value: String(kpis.totalTabSwitches),
      sub: `${avgTabsPerCandidate} avg per candidate`,
      tone: kpis.totalTabSwitches > 0 ? 'warning' : 'neutral',
    },
  ] as const;

  if (total === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <DatabaseZap className="mx-auto h-10 w-10 text-slate-400" />
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          No Matching Assessment Records
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
          Your Google Sheet currently has no submissions matching the active filters. Submit a candidate assessment or clear your filters to populate live KPIs and charts.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 12 Power BI-Style KPI Cards */}
      <section aria-label="Key Performance Indicators">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {kpiCards.map((card, idx) => {
            const valueColor =
              card.tone === 'positive'
                ? 'text-emerald-700 dark:text-emerald-400'
                : card.tone === 'warning'
                ? 'text-amber-700 dark:text-amber-400'
                : card.tone === 'danger'
                ? 'text-red-700 dark:text-red-400'
                : card.tone === 'accent'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-900 dark:text-slate-100';

            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.025 }}
                whileHover={{ y: -2 }}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p
                  className={`mt-1.5 font-mono text-2xl font-bold tracking-tight tabular-nums ${valueColor}`}
                >
                  {card.value}
                </p>
                <p className="mt-1 truncate font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {card.sub}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Row 1 Charts: Performance Distribution + Pass vs Fail + Completion */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* A. Candidate Performance Distribution */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Candidate Performance Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Candidates grouped by percentage score bands
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.scoreBands}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="band"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, _name: unknown, item: { payload?: { percentage?: number } }) => [
                    `${value} candidates (${item?.payload?.percentage ?? 0}%)`,
                    'Count',
                  ]}
                />
                <Bar dataKey="count" fill="#1D4ED8" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* B. Pass vs Fail Analytics */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Pass vs Fail Analytics
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Passing cutoff: {passingPercentage}%
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.passFailData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="46%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {analytics.passFailData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PASS_FAIL_COLORS[idx % PASS_FAIL_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, name: unknown, item: { payload?: { pct?: number } }) => [
                    `${value} (${item?.payload?.pct ?? 0}%)`,
                    String(name),
                  ]}
                />
                <Legend
                  verticalAlign="bottom"
                  height={28}
                  formatter={(value) => (
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* C. Assessment Completion & Submission Mode */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Completion &amp; Submission Mode
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completed vs Incomplete and Manual vs Automatic
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.completionData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={42}>
                  {analytics.completionData.map((entry, idx) => (
                    <Cell
                      key={entry.category}
                      fill={COMPLETION_COLORS[idx % COMPLETION_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2 Charts: Question Accuracy + Performance Trends + Score Histogram */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* D. Question Accuracy */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Question Accuracy (%)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Percentage of correct responses per question
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.questionStats.map((q) => ({
                  name: `Q${q.questionNumber}`,
                  correctPct: q.correctPct,
                  correctCount: q.correctCount,
                  total: q.totalRespondents,
                }))}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, _name: unknown, item: { payload?: { correctCount?: number; total?: number } }) => [
                    `${value}% (${item?.payload?.correctCount ?? 0}/${item?.payload?.total ?? 0})`,
                    'Accuracy',
                  ]}
                />
                <Bar dataKey="correctPct" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* E. Candidate Performance Trends */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Performance Trends Over Time
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Average percentage score by submission date
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analytics.trendsData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, _name: unknown, item: { payload?: { avgScore?: number; submissions?: number } }) => [
                    `${value}% (Avg ${item?.payload?.avgScore ?? 0} marks · ${item?.payload?.submissions ?? 0} attempts)`,
                    'Avg Performance',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="avgPercentage"
                  stroke="#1D4ED8"
                  strokeWidth={2}
                  fill="#3B82F6"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* F. Score Distribution Histogram */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Score Distribution (Marks)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Histogram of candidate marks obtained
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.marksHistogram}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="marks"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown) => [`${value} candidates`, 'Frequency']}
                />
                <Bar dataKey="count" fill="#0284C7" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
