import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
} from 'lucide-react';
import {
  getLocalizedQuestion,
  TRANSLATIONS,
  type Language,
} from '../i18n/translations';
import type { SanitizedQuestion } from '../types/assessment';

interface QuizStageProps {
  questions: SanitizedQuestion[];
  currentIndex: number;
  answers: Record<string, number>;
  tabSwitchCount: number;
  rightClickCount: number;
  language: Language;
  isModalOpen?: boolean;
  onSelectAnswer: (questionId: number, optionIndex: number) => void;
  onClearAnswer?: (questionId: number) => void;
  onNavigate: (index: number) => void;
  onGoToReview: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizStage({
  questions,
  currentIndex,
  answers,
  tabSwitchCount,
  rightClickCount,
  language,
  isModalOpen = false,
  onSelectAnswer,
  onClearAnswer,
  onNavigate,
  onGoToReview,
}: QuizStageProps) {
  const t = TRANSLATIONS[language].quiz;
  const prevIndexRef = useRef(currentIndex);
  const direction = currentIndex >= prevIndexRef.current ? 1 : -1;

  useEffect(() => {
    prevIndexRef.current = currentIndex;
  }, [currentIndex]);

  const rawQuestion = questions[currentIndex];
  const question = rawQuestion
    ? getLocalizedQuestion(rawQuestion, language)
    : undefined;

  // Keyboard shortcuts: 1-4 / A-D to select an answer, Left/Right arrows to navigate
  // (Ignored when modifiers like Ctrl/Cmd are held so Ctrl+C / Ctrl+V copy-paste stays unaffected)
  useEffect(() => {
    if (!question || isModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (['1', '2', '3', '4'].includes(key)) {
        const idx = Number(key) - 1;
        if (idx < question.options.length) {
          onSelectAnswer(question.id, idx);
        }
      } else if (['a', 'b', 'c', 'd'].includes(key)) {
        const idx = OPTION_LETTERS.indexOf(key.toUpperCase());
        if (idx >= 0 && idx < question.options.length) {
          onSelectAnswer(question.id, idx);
        }
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        onNavigate(currentIndex - 1);
      } else if (
        e.key === 'ArrowRight' &&
        currentIndex < questions.length - 1
      ) {
        e.preventDefault();
        onNavigate(currentIndex + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    question,
    currentIndex,
    questions.length,
    isModalOpen,
    onSelectAnswer,
    onNavigate,
  ]);

  if (!question) return null;

  const selectedOption = answers[String(question.id)];
  const answeredCount = questions.filter(
    (q) => answers[String(q.id)] !== undefined
  ).length;
  const completionRatio =
    questions.length > 0 ? answeredCount / questions.length : 0;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === questions.length - 1;

  // SVG Ring math
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - completionRatio);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6"
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Navigation & Monitoring Rail */}
        <aside className="order-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:sticky lg:top-24 lg:order-1 lg:col-span-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                {t.navigationTitle}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                {t.answeredRatio(answeredCount, questions.length)}
              </p>
            </div>

            {/* Animated SVG Completion Ring */}
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                <circle
                  cx="28"
                  cy="28"
                  r={ringRadius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="4.5"
                />
                <motion.circle
                  cx="28"
                  cy="28"
                  r={ringRadius}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="absolute font-mono text-[11px] font-bold text-slate-900 tabular-nums">
                {Math.round(completionRatio * 100)}%
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-5 gap-2.5">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[String(q.id)] !== undefined;
              return (
                <motion.button
                  key={q.id}
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onNavigate(idx)}
                  aria-label={`Question ${q.number} (${isAnswered ? 'Answered' : 'Unanswered'})${isCurrent ? ', current' : ''}`}
                  className={`relative flex h-11 items-center justify-center rounded-xl border font-mono text-sm font-semibold tabular-nums transition-colors duration-150 ${
                    isCurrent
                      ? 'border-zinc-950 text-white'
                      : isAnswered
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="quiz-active-palette"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-[11px] bg-zinc-950 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{q.number}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-b border-slate-100 pb-4 text-xs text-slate-500">
            <span>{t.currentBlue.replace('Solid Blue', 'Dark')}</span>
            <span aria-hidden="true">·</span>
            <span>{t.answeredGreen}</span>
            <span aria-hidden="true">·</span>
            <span>{t.unansweredGray}</span>
          </div>

          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">{t.tabSwitches}</dt>
              <motion.dd
                key={`tab-${tabSwitchCount}`}
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
                className={`font-mono font-semibold tabular-nums transition-colors ${
                  tabSwitchCount > 0 ? 'text-amber-700' : 'text-slate-900'
                }`}
              >
                {tabSwitchCount}
              </motion.dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">{t.rightClicks}</dt>
              <motion.dd
                key={`rc-${rightClickCount}`}
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
                className={`font-mono font-semibold tabular-nums transition-colors ${
                  rightClickCount > 0 ? 'text-amber-700' : 'text-slate-900'
                }`}
              >
                {rightClickCount}
              </motion.dd>
            </div>
          </dl>

          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={onGoToReview}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-100"
          >
            <ClipboardCheck className="h-4 w-4 text-slate-600" />
            <span>{t.reviewSubmit}</span>
          </motion.button>
        </aside>

        {/* Right Focal Question Stage */}
        <div className="order-1 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:order-2 lg:col-span-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${language}-${question.id}`}
              initial={{ opacity: 0, x: direction * 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -20 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <span className="font-mono text-xs font-bold text-blue-700 tabular-nums">
                  {t.questionOf(question.number, questions.length)}
                </span>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{t.singleChoice}</span>
                  {selectedOption !== undefined && onClearAnswer && (
                    <button
                      type="button"
                      onClick={() => onClearAnswer(question.id)}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 transition-colors hover:text-slate-900"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{t.clear}</span>
                    </button>
                  )}
                </div>
              </div>

              <h2 className="mt-5 select-text font-display text-xl font-semibold leading-snug text-slate-900 sm:text-2xl text-balance">
                {question.question}
              </h2>

              <fieldset
                className="mt-6 space-y-3"
                aria-label={`Options for Question ${question.number}`}
              >
                <legend className="sr-only">Choose one answer</legend>
                {question.options.map((optionText, optionIndex) => {
                  const isSelected = selectedOption === optionIndex;
                  return (
                    <motion.button
                      key={optionIndex}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.18,
                        delay: optionIndex * 0.035,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => onSelectAnswer(question.id, optionIndex)}
                      className={`group flex w-full items-center gap-4 rounded-xl border px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50/85 text-slate-950 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/80'
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-all duration-150 ${
                          isSelected
                            ? 'scale-105 border-blue-700 bg-blue-700 text-white'
                            : 'border-slate-300 bg-slate-50 text-slate-700 group-hover:border-slate-400'
                        }`}
                      >
                        {OPTION_LETTERS[optionIndex]}
                      </span>
                      <span className="flex-1 select-text text-sm font-medium leading-relaxed sm:text-base">
                        {optionText}
                      </span>
                      <AnimatePresence>
                        {isSelected && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            transition={{
                              type: 'spring',
                              stiffness: 500,
                              damping: 25,
                            }}
                          >
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-700" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}
              </fieldset>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate(currentIndex - 1)}
              disabled={isFirst}
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
              <span>{t.previous}</span>
            </motion.button>

            <span className="hidden text-xs text-slate-400 sm:inline">
              {t.shortcutHint}
            </span>

            <div className="flex items-center gap-3">
              {!isLast ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigate(currentIndex + 1)}
                  className="group inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700"
                >
                  <span>{t.next}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onGoToReview}
                  className="group inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800"
                >
                  <ClipboardCheck className="h-4 w-4 transition-transform duration-150 group-hover:scale-105" />
                  <span>{t.reviewAnswers}</span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
