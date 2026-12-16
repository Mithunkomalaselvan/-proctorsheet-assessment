import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  HelpCircle,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AdminQuestionDefinition,
  SheetActivityLog,
  SheetCandidateAnswer,
  SheetCandidateResult,
} from '../../types/admin';
import { isResultPassed } from '../../utils/adminAnalytics';
import {
  exportIndividualCandidateReportCsv,
  exportIndividualCandidateReportXlsx,
} from '../../utils/adminExport';

interface CandidateReportModalProps {
  candidate: SheetCandidateResult | null;
  answers: SheetCandidateAnswer[];
  logs: SheetActivityLog[];
  questionBank: AdminQuestionDefinition[];
  passingPercentage: number;
  highActivityThreshold: number;
  onClose: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function CandidateReportModal({
  candidate,
  answers,
  logs,
  questionBank,
  passingPercentage,
  highActivityThreshold,
  onClose,
}: CandidateReportModalProps) {
  if (!candidate) return null;

  const passed = isResultPassed(candidate, passingPercentage);
  const bankByNum = new Map<number, AdminQuestionDefinition>();
  for (const q of questionBank) {
    bankByNum.set(q.number, q);
  }

  const answersByNum = new Map<number, SheetCandidateAnswer>();
  for (const a of answers) {
    answersByNum.set(a.questionNumber, a);
  }

  const questionNumbers = Array.from(
    new Set([
      ...questionBank.map((q) => q.number),
      ...answers.map((a) => a.questionNumber),
    ])
  ).sort((a, b) => a - b);

  const highActivity =
    candidate.tabSwitchCount >= highActivityThreshold ||
    candidate.tabSwitchCount + candidate.rightClickAttempts >=
      highActivityThreshold + 1;

  return (
    <AnimatePresence>
      {candidate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-report-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              Individual Candidate Report · {candidate.submissionId}
            </p>
            <h2
              id="candidate-report-title"
              className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              {candidate.candidateName}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                exportIndividualCandidateReportCsv(
                  candidate,
                  answers,
                  logs,
                  passingPercentage
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportIndividualCandidateReportXlsx(
                  candidate,
                  answers,
                  logs,
                  passingPercentage
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-800"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Export Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Candidate Info & Performance Summary */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-6 dark:border-slate-800 dark:bg-slate-950/60">
              <h3 className="font-display text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Candidate Information
              </h3>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Full Name</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                    {candidate.candidateName}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Submission ID</dt>
                  <dd className="mt-0.5 font-mono text-slate-900 dark:text-slate-100">
                    {candidate.submissionId}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Email</dt>
                  <dd className="mt-0.5 break-all text-slate-900 dark:text-slate-100">
                    {candidate.email || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Mobile Number</dt>
                  <dd className="mt-0.5 font-mono text-slate-900 dark:text-slate-100">
                    {candidate.mobileNumber || '—'}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500 dark:text-slate-400">Test Title</dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                    {candidate.testTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Start Timestamp</dt>
                  <dd className="mt-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    {candidate.startTime
                      ? new Date(candidate.startTime).toLocaleString()
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Submission Timestamp</dt>
                  <dd className="mt-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    {candidate.submissionTime
                      ? new Date(candidate.submissionTime).toLocaleString()
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Time Taken</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                    {candidate.timeTakenSeconds}s
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Submission Mode</dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                    {candidate.submissionType} ({candidate.testStatus})
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-6 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Performance Summary
                </h3>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    passed
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  <span>{passed ? 'PASSED' : 'FAILED'}</span>
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                  <dt className="text-slate-500 dark:text-slate-400">Total Marks</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {candidate.totalMarks}/{candidate.totalQuestions}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                  <dt className="text-slate-500 dark:text-slate-400">Percentage</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-blue-700 tabular-nums dark:text-blue-400">
                    {candidate.percentage}%
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                  <dt className="text-slate-500 dark:text-slate-400">Total Questions</dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                    {candidate.totalQuestions}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                  <dt className="text-slate-500 dark:text-slate-400">Correct</dt>
                  <dd className="mt-0.5 font-mono text-base font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                    {candidate.correctAnswers}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                  <dt className="text-slate-500 dark:text-slate-400">Wrong</dt>
                  <dd className="mt-0.5 font-mono text-base font-semibold text-red-700 tabular-nums dark:text-red-400">
                    {candidate.wrongAnswers}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                  <dt className="text-slate-500 dark:text-slate-400">Unanswered</dt>
                  <dd className="mt-0.5 font-mono text-base font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                    {candidate.unansweredQuestions}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2.5 text-xs dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">
                  Tab Switches:{' '}
                  <strong className="font-mono text-slate-900 dark:text-slate-100">
                    {candidate.tabSwitchCount}
                  </strong>{' '}
                  · Right-Clicks:{' '}
                  <strong className="font-mono text-slate-900 dark:text-slate-100">
                    {candidate.rightClickAttempts}
                  </strong>
                </span>
                {highActivity && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>High Activity</span>
                  </span>
                )}
              </div>
            </section>
          </div>

          {/* Question-Wise Review */}
          <section>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Question-Wise Review
            </h3>
            <div className="mt-3 space-y-3">
              {questionNumbers.map((qNum) => {
                const bankQ = bankByNum.get(qNum);
                const ans = answersByNum.get(qNum);
                const qText = bankQ?.question || ans?.question || `Question ${qNum}`;
                const options = bankQ?.options || [];
                const selectedAnswer = ans?.selectedAnswer || 'Unanswered';
                const correctAnswer =
                  ans?.correctAnswer ||
                  (bankQ ? bankQ.options[bankQ.correctIndex] : '');
                const flag = (ans?.isCorrect || 'Unanswered').toLowerCase();
                const isUnanswered =
                  flag === 'unanswered' ||
                  selectedAnswer.toLowerCase() === 'unanswered' ||
                  !ans;
                const isCorrect = !isUnanswered && (flag === 'yes' || flag === 'true' || (ans?.marksObtained ?? 0) > 0);

                return (
                  <div
                    key={qNum}
                    className={`rounded-xl border p-4 ${
                      isUnanswered
                        ? 'border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-950/20'
                        : isCorrect
                        ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                        : 'border-red-200 bg-red-50/30 dark:border-red-900/50 dark:bg-red-950/20'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                          Question {qNum}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">·</span>
                        {isUnanswered ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-400">
                            <HelpCircle className="h-3.5 w-3.5" />
                            <span>Unanswered</span>
                          </span>
                        ) : isCorrect ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Correct</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-red-700 dark:text-red-400">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Incorrect</span>
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                        Marks Obtained: {ans?.marksObtained ?? 0}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {qText}
                    </p>

                    {options.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {options.map((opt, idx) => {
                          const isSelectedOpt = opt === selectedAnswer;
                          const isCorrectOpt = opt === correctAnswer;
                          return (
                            <div
                              key={idx}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                                isCorrectOpt
                                  ? 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                                  : isSelectedOpt
                                  ? 'border-red-400 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/60 dark:text-red-200'
                                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                              }`}
                            >
                              <span>
                                <strong className="font-mono mr-1.5">
                                  {OPTION_LETTERS[idx]}.
                                </strong>
                                {opt}
                              </span>
                              <span className="font-mono text-[10px] font-semibold uppercase shrink-0">
                                {isSelectedOpt && isCorrectOpt
                                  ? 'Selected · Correct'
                                  : isCorrectOpt
                                  ? 'Correct Key'
                                  : isSelectedOpt
                                  ? 'Candidate Choice'
                                  : ''}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span>
                        Selected:{' '}
                        <strong className="text-slate-900 dark:text-slate-100">
                          {selectedAnswer}
                        </strong>
                      </span>
                      <span>
                        Correct Answer:{' '}
                        <strong className="text-emerald-700 dark:text-emerald-400">
                          {correctAnswer || '—'}
                        </strong>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Activity History */}
          <section>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recorded Browser Activity ({logs.length} events)
            </h3>
            {logs.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                No activity logs recorded for this submission.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="min-w-full divide-y divide-slate-200 text-xs dark:divide-slate-800">
                  <thead className="bg-slate-50 dark:bg-slate-950">
                    <tr className="text-left text-slate-500 dark:text-slate-400">
                      <th className="px-3 py-2 font-medium">Event Type</th>
                      <th className="px-3 py-2 font-medium">Timestamp</th>
                      <th className="px-3 py-2 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                    {logs.map((l) => (
                      <tr key={l.eventId}>
                        <td className="px-3 py-2 font-mono font-medium text-slate-900 whitespace-nowrap dark:text-slate-100">
                          {l.eventType}
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-600 whitespace-nowrap tabular-nums dark:text-slate-400">
                          {l.eventTimestamp
                            ? new Date(l.eventTimestamp).toLocaleString()
                            : '—'}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                          {l.eventDescription}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
