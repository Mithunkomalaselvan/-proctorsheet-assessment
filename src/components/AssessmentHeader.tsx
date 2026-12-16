import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, Globe, LayoutDashboard, Terminal } from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import type { AssessmentStage } from '../types/assessment';

interface AssessmentHeaderProps {
  stage: AssessmentStage;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onOpenAdminPortal?: () => void;
  testTitle?: string;
  remainingSeconds?: number;
  totalDuration?: number;
  currentQuestionIndex?: number;
  totalQuestions?: number;
}

export function AssessmentHeader({
  stage,
  language,
  onChangeLanguage,
  onOpenAdminPortal,
  testTitle,
  remainingSeconds = 0,
  totalDuration = 30,
  currentQuestionIndex = 0,
  totalQuestions = 5,
}: AssessmentHeaderProps) {
  const t = TRANSLATIONS[language].nav;
  const isTimedStage = stage === 'quiz' || stage === 'review';
  const isUrgent = isTimedStage && remainingSeconds <= 10;

  const formattedTime = `00:${String(Math.max(0, remainingSeconds)).padStart(2, '0')}`;
  const timerRatio =
    totalDuration > 0
      ? Math.max(0, Math.min(1, remainingSeconds / totalDuration))
      : 0;

  const preTestSteps: Array<{ key: AssessmentStage; num: string; label: string }> = [
    { key: 'registration', num: '01', label: t.stepReg },
    { key: 'password', num: '02', label: t.stepPass },
    { key: 'instructions', num: '03', label: t.stepBrief },
  ];

  const preTestIndex = preTestSteps.findIndex((s) => s.key === stage);

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-30 px-4 pt-3 sm:px-6"
    >
      <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-950/95 text-white shadow-xl shadow-slate-950/15 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          {/* Left: Brand TEST */}
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.span
              whileHover={{ rotate: -6, scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-900 text-blue-400"
            >
              <Terminal className="h-4 w-4" />
            </motion.span>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              {t.brand}
            </span>
          </div>

          {/* Center: Step indicators or active quiz progress */}
          {preTestIndex >= 0 ? (
            <nav
              aria-label="Assessment setup progress"
              className="hidden lg:flex items-center gap-2 text-xs font-medium whitespace-nowrap"
            >
              {preTestSteps.map((step, idx) => {
                const isCompleted = idx < preTestIndex;
                const isActive = idx === preTestIndex;
                return (
                  <div key={step.key} className="flex items-center gap-2">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-zinc-700">
                        /
                      </span>
                    )}
                    <div className="relative px-2.5 py-1">
                      {isActive && (
                        <motion.span
                          layoutId="header-active-step"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg border border-zinc-700/80 bg-zinc-900"
                        />
                      )}
                      <span
                        className={`relative z-10 inline-flex items-center gap-1.5 transition-colors duration-200 ${
                          isActive
                            ? 'font-semibold text-white'
                            : isCompleted
                            ? 'text-emerald-400'
                            : 'text-zinc-400'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <span
                            className={`font-mono tabular-nums ${
                              isActive ? 'text-blue-400' : 'text-zinc-500'
                            }`}
                          >
                            {step.num}
                          </span>
                        )}
                        <span>{step.label}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </nav>
          ) : (
            <div className="hidden lg:flex items-center gap-3 text-xs text-zinc-300 whitespace-nowrap">
              <span className="max-w-[260px] truncate font-medium">
                {testTitle || t.assessmentSummary}
              </span>
              <AnimatePresence mode="wait">
                {stage === 'quiz' && (
                  <motion.span
                    key={`q-${currentQuestionIndex}`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex items-center gap-2.5"
                  >
                    <span aria-hidden="true" className="text-zinc-600">
                      /
                    </span>
                    <span className="font-mono tabular-nums text-blue-300">
                      {t.questionOf(currentQuestionIndex + 1, totalQuestions)}
                    </span>
                  </motion.span>
                )}
                {stage === 'review' && (
                  <motion.span
                    key="reviewing"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex items-center gap-2.5"
                  >
                    <span aria-hidden="true" className="text-zinc-600">
                      /
                    </span>
                    <span className="font-medium text-blue-300">
                      {t.reviewingAll}
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Right: Language Toggle, Timer, Admin Portal */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div
              role="group"
              aria-label={t.languageLabel}
              className="inline-flex items-center rounded-xl border border-zinc-800 bg-zinc-900/90 p-0.5"
            >
              <Globe
                aria-hidden="true"
                className="mx-1.5 hidden h-3.5 w-3.5 text-zinc-400 sm:block"
              />
              {(['en', 'ta'] as const).map((langOption) => {
                const isCurrent = language === langOption;
                return (
                  <button
                    key={langOption}
                    type="button"
                    onClick={() => onChangeLanguage(langOption)}
                    aria-pressed={isCurrent}
                    className={`relative rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                      isCurrent ? 'text-zinc-950' : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {isCurrent && (
                      <motion.span
                        layoutId="lang-switch-pill"
                        transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">
                      {langOption === 'en' ? 'English' : 'தமிழ்'}
                    </span>
                  </button>
                );
              })}
            </div>

            {isTimedStage && (
              <motion.div
                key={isUrgent ? 'urgent' : 'normal'}
                animate={isUrgent ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                transition={
                  isUrgent
                    ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.2 }
                }
                role="timer"
                aria-live="polite"
                aria-label={`Time remaining: ${remainingSeconds} seconds`}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isUrgent
                    ? 'border-red-500/60 bg-red-950/80 text-red-200'
                    : 'border-zinc-700 bg-zinc-900 text-white'
                }`}
              >
                <Clock
                  className={`h-4 w-4 transition-colors duration-200 ${
                    isUrgent ? 'text-red-400' : 'text-blue-400'
                  }`}
                />
                <span>{formattedTime}</span>
              </motion.div>
            )}

            {!isTimedStage && onOpenAdminPortal && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenAdminPortal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:border-zinc-500 hover:bg-zinc-800 whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-blue-400" />
                <span>{t.adminPortal}</span>
              </motion.button>
            )}
          </div>
        </div>

        {isTimedStage && (
          <div
            aria-hidden="true"
            className="h-0.5 w-full overflow-hidden bg-zinc-800"
          >
            <motion.div
              animate={{ scaleX: timerRatio }}
              transition={{ duration: 0.25, ease: 'linear' }}
              className={`h-full w-full origin-left ${
                isUrgent ? 'bg-red-500' : 'bg-blue-500'
              }`}
            />
          </div>
        )}
      </div>
    </motion.header>
  );
}
