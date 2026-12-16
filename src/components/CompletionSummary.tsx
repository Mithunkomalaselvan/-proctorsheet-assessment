import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import type { AssessmentStage, SubmissionResult } from '../types/assessment';

interface CompletionSummaryProps {
  stage: Extract<AssessmentStage, 'completed' | 'finished'>;
  result: SubmissionResult;
  language: Language;
  onFinish: () => void;
  onResetForNewCandidate: () => void;
}

export function CompletionSummary({
  stage,
  result,
  language,
  onFinish,
  onResetForNewCandidate,
}: CompletionSummaryProps) {
  const t = TRANSLATIONS[language].completion;

  const localizedTitle =
    language === 'ta'
      ? 'வலை & கணினி அறிவியல் அடிப்படைத் தேர்வு'
      : result.testTitle;

  const pct = Math.max(0, Math.min(100, result.percentage));
  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - pct / 100);

  if (stage === 'finished') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-xl px-4 py-16 sm:px-6"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24, delay: 0.08 }}
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700"
          >
            <CheckCircle2 className="h-7 w-7" />
          </motion.div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            {t.finishedTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {t.finishedBodyPrefix}{' '}
            <span className="font-semibold text-slate-900">
              {result.candidateName}
            </span>
            {t.finishedBodyMiddle}
            <span className="font-mono text-xs text-slate-800">
              {result.submissionId}
            </span>
            {t.finishedBodySuffix}
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5" />
            <span>{t.duplicateLocked}</span>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onResetForNewCandidate}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.registerAnother}</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  const statTiles = [
    {
      label: t.correctAnswers,
      value: result.correctAnswers,
      icon: CheckCircle2,
      textTone: 'text-emerald-700',
      hoverTone: 'hover:border-emerald-300',
    },
    {
      label: t.wrongAnswers,
      value: result.wrongAnswers,
      icon: XCircle,
      textTone: 'text-red-700',
      hoverTone: 'hover:border-red-300',
    },
    {
      label: t.unanswered,
      value: result.unansweredQuestions,
      icon: AlertCircle,
      textTone: 'text-amber-700',
      hoverTone: 'hover:border-amber-300',
    },
    {
      label: t.tabSwitches,
      value: result.tabSwitchCount,
      icon: Eye,
      textTone: 'text-slate-900',
      hoverTone: 'hover:border-slate-300',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-3xl px-4 py-10 sm:px-6"
    >
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-6 bg-zinc-950 p-7 text-white sm:p-8">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.28, delay: 0.06 }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>{t.completedBanner}</span>
            </motion.div>
            <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              {result.candidateName}
            </h1>
            <p className="mt-1.5 text-xs text-zinc-400">
              {localizedTitle} · {t.submissionId}{' '}
              <span className="font-mono text-zinc-200">{result.submissionId}</span>
            </p>
          </div>

          {/* Animated SVG Radial Score Gauge */}
          <div className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-5 py-3.5">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  stroke="#27272a"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={{ strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                />
              </svg>
              <span className="absolute font-mono text-sm font-bold text-white tabular-nums">
                {pct}%
              </span>
            </div>

            <div className="text-right">
              <p className="text-xs text-zinc-400">{t.verifiedScore}</p>
              <p className="mt-0.5 font-mono text-2xl font-bold text-white tabular-nums">
                {result.totalMarks}/{result.maxMarks}
              </p>
            </div>
          </div>
        </div>

        <div className="p-7 sm:p-8">
          {/* Breakdown Metrics */}
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {statTiles.map((tile, idx) => {
              const Icon = tile.icon;
              return (
                <motion.div
                  key={tile.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: 0.12 + idx * 0.05 }}
                  whileHover={{ y: -2 }}
                  className={`rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors duration-150 ${tile.hoverTone}`}
                >
                  <dt className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Icon className={`h-3.5 w-3.5 ${tile.textTone}`} />
                    <span>{tile.label}</span>
                  </dt>
                  <dd className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${tile.textTone}`}>
                    {tile.value}
                  </dd>
                </motion.div>
              );
            })}
          </dl>

          {/* Submission Details Table */}
          <dl className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 text-sm">
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-slate-600">{t.totalQuestions}</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums">
                {result.totalQuestions}
              </dd>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-slate-600">{t.timeTaken}</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums">
                {result.timeTakenSeconds} {t.secondsUnit}
              </dd>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-slate-600">{t.submissionType}</dt>
              <dd className="font-medium text-slate-900">{result.submissionType}</dd>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-slate-600">{t.testStatus}</dt>
              <dd className="font-medium text-slate-900">{result.testStatus}</dd>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-slate-600">{t.rightClicksLogged}</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums">
                {result.rightClickCount}
              </dd>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <dt className="text-slate-600">{t.submissionTimestamp}</dt>
              <dd className="font-mono text-xs text-slate-700 tabular-nums">
                {new Date(result.submissionTimeIso).toLocaleString()}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex items-center justify-end border-t border-slate-100 pt-6">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onFinish}
              className="rounded-xl bg-zinc-950 px-8 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700"
            >
              {t.finishButton}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
