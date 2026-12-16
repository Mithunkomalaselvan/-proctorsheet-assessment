import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Eye,
  FileCheck2,
  Loader2,
  Play,
} from 'lucide-react';
import {
  getLocalizedTestConfig,
  TRANSLATIONS,
  type Language,
} from '../i18n/translations';
import type { CandidateInfo, TestConfig } from '../types/assessment';

interface TestInstructionsProps {
  candidate: CandidateInfo;
  testConfig: TestConfig;
  language: Language;
  onBack: () => void;
  onStartTest: () => Promise<void>;
}

export function TestInstructions({
  candidate,
  testConfig,
  language,
  onBack,
  onStartTest,
}: TestInstructionsProps) {
  const t = TRANSLATIONS[language].instructions;
  const localizedConfig = getLocalizedTestConfig(testConfig, language);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = async () => {
    setError(null);
    setStarting(true);
    try {
      await onStartTest();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to start the assessment. Please try again.'
      );
      setStarting(false);
    }
  };

  const metrics = [
    { label: t.totalQuestions, value: String(testConfig.totalQuestions), mono: true },
    {
      label: t.totalDuration,
      value: `${testConfig.durationSeconds} ${t.secondsUnit}`,
      mono: true,
    },
    { label: t.totalMarks, value: String(testConfig.totalMarks), mono: true },
    { label: t.markingScheme, value: t.markingSchemeValue, mono: false },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10"
    >
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Obsidian Briefing Banner */}
        <div className="bg-zinc-950 p-7 text-white sm:p-9">
          <p className="text-xs font-semibold text-blue-400">{t.stepTag}</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl text-balance">
            {localizedConfig.testTitle}
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-zinc-300">
            {localizedConfig.description}
          </p>
          <p className="mt-4 text-xs text-zinc-400">
            {t.candidateLabel}:{' '}
            <span className="font-semibold text-white">{candidate.fullName}</span>
            {' · '}
            {[candidate.email, candidate.mobileNumber].filter(Boolean).join(' · ')}
          </p>
        </div>

        <div className="p-7 sm:p-8">
          {/* 4-Column Metric Strip */}
          <dl className="grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 sm:grid-cols-4 sm:divide-y-0">
            {metrics.map((m, idx) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.06 + idx * 0.05 }}
                className="p-4 sm:p-5"
              >
                <dt className="text-xs text-slate-500">{m.label}</dt>
                <dd
                  className={`mt-1 font-bold text-slate-900 ${
                    m.mono
                      ? 'font-mono text-xl tabular-nums'
                      : 'text-sm'
                  }`}
                >
                  {m.value}
                </dd>
              </motion.div>
            ))}
          </dl>

          {/* Rule Cards */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.14 }}
              whileHover={{ y: -2 }}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-slate-300"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <FileCheck2 className="h-4 w-4 text-blue-700" />
                <span>{t.scoringTitle}</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>{t.scoringRule1(testConfig.marksPerCorrect)}</li>
                <li>{t.scoringRule2}</li>
                <li>{t.scoringRule3}</li>
                <li>{t.scoringRule4}</li>
                <li>{t.scoringRule5}</li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.2 }}
              whileHover={{ y: -2 }}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-slate-300"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Clock className="h-4 w-4 text-blue-700" />
                <span>{t.timerTitle}</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  {t.timerRule1Prefix}{' '}
                  <strong className="font-semibold text-slate-800">
                    {t.startTestButton}
                  </strong>{' '}
                  {t.timerRule1Suffix}
                </li>
                <li>{t.timerRule2}</li>
                <li>{t.timerRule3}</li>
              </ul>
            </motion.div>
          </div>

          {/* Browser Activity Monitoring Notice */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.25 }}
            className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Eye className="h-4 w-4 text-blue-700" />
              <span>{t.monitoringTitle}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {t.monitoringBody}
            </p>
          </motion.div>

          <AnimatePresence>
            {error && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onBack}
              disabled={starting}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.backButton}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStart}
              disabled={starting}
              className="group inline-flex items-center gap-2 rounded-xl bg-blue-700 px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.initializing}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  <span>{t.startTestButton}</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
