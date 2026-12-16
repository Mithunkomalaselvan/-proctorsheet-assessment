import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Send,
} from 'lucide-react';
import {
  getLocalizedQuestion,
  TRANSLATIONS,
  type Language,
} from '../i18n/translations';
import type { SanitizedQuestion } from '../types/assessment';

interface AnswerReviewProps {
  questions: SanitizedQuestion[];
  answers: Record<string, number>;
  language: Language;
  isSubmitting: boolean;
  submitError: string | null;
  onEditQuestion: (index: number) => void;
  onBackToTest: () => void;
  onFinalSubmit: () => Promise<void>;
}

type ReviewFilter = 'all' | 'answered' | 'unanswered';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function AnswerReview({
  questions,
  answers,
  language,
  isSubmitting,
  submitError,
  onEditQuestion,
  onBackToTest,
  onFinalSubmit,
}: AnswerReviewProps) {
  const t = TRANSLATIONS[language].review;
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const answeredCount = questions.filter(
    (q) => answers[String(q.id)] !== undefined
  ).length;
  const unansweredCount = questions.length - answeredCount;

  const filteredItems = questions
    .map((q, originalIndex) => ({
      q: getLocalizedQuestion(q, language),
      originalIndex,
    }))
    .filter(({ q }) => {
      const isAnswered = answers[String(q.id)] !== undefined;
      if (filter === 'answered') return isAnswered;
      if (filter === 'unanswered') return !isAnswered;
      return true;
    });

  const handleConfirmSubmit = async () => {
    setConfirmOpen(false);
    await onFinalSubmit();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-4xl px-4 py-8 sm:px-6"
    >
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 bg-zinc-950 px-6 py-7 text-white sm:px-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {t.title}
            </h1>
            <p className="mt-1 text-sm text-zinc-300">{t.subtitle}</p>
          </div>
          <div className="text-right font-mono text-xs tabular-nums">
            <p className="font-semibold text-white">
              {t.answeredCount(answeredCount, questions.length)}
            </p>
            {unansweredCount > 0 ? (
              <p className="mt-1 font-medium text-amber-300">
                {t.unansweredCount(unansweredCount)}
              </p>
            ) : (
              <p className="mt-1 font-medium text-emerald-300">
                {t.allAnswered}
              </p>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Interactive Filter Tabs */}
          <div className="flex items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter review questions"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
            >
              {(
                [
                  { id: 'all', label: t.filterAll(questions.length) },
                  { id: 'answered', label: t.filterAnswered(answeredCount) },
                  { id: 'unanswered', label: t.filterUnanswered(unansweredCount) },
                ] as const
              ).map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(tab.id)}
                    className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                      isActive
                        ? 'text-slate-950'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="review-filter-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${language}-${filter}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-5 space-y-3"
            >
              {filteredItems.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-8 text-center text-sm text-slate-600">
                  {filter === 'unanswered' ? t.emptyUnanswered : t.emptyAnswered}
                </div>
              ) : (
                filteredItems.map(({ q, originalIndex }, idx) => {
                  const selectedIdx = answers[String(q.id)];
                  const isAnswered = selectedIdx !== undefined;
                  const selectedText = isAnswered ? q.options[selectedIdx] : null;

                  return (
                    <motion.div
                      key={q.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: idx * 0.035 }}
                      whileHover={{ y: -1 }}
                      className={`flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors duration-150 sm:flex-row sm:items-center ${
                        isAnswered
                          ? 'border-slate-200 bg-white hover:border-slate-300'
                          : 'border-amber-300 bg-amber-50/60 hover:border-amber-400'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5 text-xs">
                          <span className="font-mono font-bold text-slate-500 tabular-nums">
                            Q{q.number}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          {isAnswered ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{t.answeredLabel}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>{t.unansweredLabel}</span>
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 select-text text-sm font-medium text-slate-900">
                          {q.question}
                        </p>
                        <p
                          className={`mt-1.5 select-text text-sm ${
                            isAnswered
                              ? 'font-medium text-blue-800'
                              : 'italic text-amber-900'
                          }`}
                        >
                          {isAnswered
                            ? `${t.selectedPrefix} ${OPTION_LETTERS[selectedIdx]}. ${selectedText}`
                            : t.noneSelected}
                        </p>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onEditQuestion(originalIndex)}
                        disabled={isSubmitting}
                        className="shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-50 disabled:opacity-50"
                      >
                        {isAnswered ? t.modifyAnswer : t.answerQuestion}
                      </motion.button>
                    </motion.div>
                  );
                })
              )}
            </motion.div>
          </AnimatePresence>

          <AnimatePresence>
            {submitError && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{submitError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onBackToTest}
              disabled={isSubmitting}
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
              <span>{t.backToTest}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setConfirmOpen(true)}
              disabled={isSubmitting}
              className="group inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.submitting}</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  <span>{t.finalSubmit}</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmOpen && !isSubmitting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-submit-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            >
              <h2
                id="confirm-submit-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                {t.confirmTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t.confirmBody(answeredCount, questions.length, unansweredCount)}
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  {t.cancel}
                </button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleConfirmSubmit}
                  className="rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800"
                >
                  {t.confirmSubmit}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
