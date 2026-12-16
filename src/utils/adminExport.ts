import * as XLSX from 'xlsx';
import type {
  SheetActivityLog,
  SheetCandidateAnswer,
  SheetCandidateResult,
} from '../types/admin';
import {
  isResultPassed,
  type OverviewKpis,
  type QuestionAnalyticsRow,
} from './adminAnalytics';

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function writeCsv(headers: string[], rows: unknown[][], filename: string): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  const csvContent = '\uFEFF' + lines.join('\r\n');
  downloadBlob(
    new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }),
    filename
  );
}

function formatDateTag(): string {
  return new Date().toISOString().slice(0, 10);
}

/* ============================================================================
 * 1. Candidate Results Export (CSV + XLSX)
 * ============================================================================ */

function buildCandidateResultRows(
  results: SheetCandidateResult[],
  passingPercentage: number
) {
  const headers = [
    'Submission ID',
    'Candidate Name',
    'Email Address',
    'Mobile Number',
    'Test Title',
    'Total Score',
    'Total Questions',
    'Percentage',
    'Pass/Fail',
    'Correct Answers',
    'Wrong Answers',
    'Unanswered Questions',
    'Time Taken (s)',
    'Tab Switch Count',
    'Right Click Attempts',
    'Submission Type',
    'Test Status',
    'Start Time',
    'Submission Time',
  ];

  const rows = results.map((r) => [
    r.submissionId,
    r.candidateName,
    r.email || '-',
    r.mobileNumber || '-',
    r.testTitle,
    r.totalMarks,
    r.totalQuestions,
    `${r.percentage}%`,
    isResultPassed(r, passingPercentage) ? 'Pass' : 'Fail',
    r.correctAnswers,
    r.wrongAnswers,
    r.unansweredQuestions,
    r.timeTakenSeconds,
    r.tabSwitchCount,
    r.rightClickAttempts,
    r.submissionType,
    r.testStatus,
    r.startTime,
    r.submissionTime,
  ]);

  return { headers, rows };
}

export function exportCandidateResultsCsv(
  results: SheetCandidateResult[],
  passingPercentage: number
): void {
  const { headers, rows } = buildCandidateResultRows(results, passingPercentage);
  writeCsv(headers, rows, `candidate-results-${formatDateTag()}.csv`);
}

export function exportCandidateResultsXlsx(
  results: SheetCandidateResult[],
  passingPercentage: number
): void {
  const { headers, rows } = buildCandidateResultRows(results, passingPercentage);
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  XLSX.utils.book_append_sheet(wb, ws, 'Candidate Results');
  XLSX.writeFile(wb, `candidate-results-${formatDateTag()}.xlsx`);
}

/* ============================================================================
 * 2. Individual Candidate Report Export (CSV + XLSX)
 * ============================================================================ */

export function exportIndividualCandidateReportCsv(
  candidate: SheetCandidateResult,
  answers: SheetCandidateAnswer[],
  logs: SheetActivityLog[],
  passingPercentage: number
): void {
  const safeName = candidate.candidateName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const summaryRows: unknown[][] = [
    ['INDIVIDUAL CANDIDATE REPORT'],
    ['Submission ID', candidate.submissionId],
    ['Full Name', candidate.candidateName],
    ['Email', candidate.email || '-'],
    ['Mobile Number', candidate.mobileNumber || '-'],
    ['Test Title', candidate.testTitle],
    ['Start Timestamp', candidate.startTime],
    ['Submission Timestamp', candidate.submissionTime],
    ['Time Taken (s)', candidate.timeTakenSeconds],
    ['Total Marks', `${candidate.totalMarks} / ${candidate.totalQuestions}`],
    ['Percentage', `${candidate.percentage}%`],
    [
      'Pass / Fail Status',
      isResultPassed(candidate, passingPercentage) ? 'Pass' : 'Fail',
    ],
    ['Tab Switch Count', candidate.tabSwitchCount],
    ['Right Click Attempts', candidate.rightClickAttempts],
    ['Submission Type', candidate.submissionType],
    ['Test Status', candidate.testStatus],
    [],
    ['QUESTION-WISE REVIEW'],
    [
      'Question Number',
      'Question',
      'Selected Answer',
      'Correct Answer',
      'Status',
      'Marks Obtained',
    ],
    ...answers.map((a) => [
      a.questionNumber,
      a.question,
      a.selectedAnswer,
      a.correctAnswer,
      a.isCorrect,
      a.marksObtained,
    ]),
    [],
    ['ACTIVITY LOGS'],
    ['Event ID', 'Event Type', 'Timestamp', 'Description'],
    ...logs.map((l) => [
      l.eventId,
      l.eventType,
      l.eventTimestamp,
      l.eventDescription,
    ]),
  ];

  const csvContent =
    '\uFEFF' + summaryRows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  downloadBlob(
    new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }),
    `candidate-report-${safeName || candidate.submissionId}.csv`
  );
}

export function exportIndividualCandidateReportXlsx(
  candidate: SheetCandidateResult,
  answers: SheetCandidateAnswer[],
  logs: SheetActivityLog[],
  passingPercentage: number
): void {
  const safeName = candidate.candidateName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const wb = XLSX.utils.book_new();
  const profileSheet = XLSX.utils.aoa_to_sheet([
    ['Field', 'Value'],
    ['Submission ID', candidate.submissionId],
    ['Full Name', candidate.candidateName],
    ['Email', candidate.email || '-'],
    ['Mobile Number', candidate.mobileNumber || '-'],
    ['Test Title', candidate.testTitle],
    ['Start Timestamp', candidate.startTime],
    ['Submission Timestamp', candidate.submissionTime],
    ['Time Taken (s)', candidate.timeTakenSeconds],
    ['Correct Answers', candidate.correctAnswers],
    ['Wrong Answers', candidate.wrongAnswers],
    ['Unanswered Questions', candidate.unansweredQuestions],
    ['Total Marks', candidate.totalMarks],
    ['Total Questions', candidate.totalQuestions],
    ['Percentage', `${candidate.percentage}%`],
    [
      'Pass / Fail Status',
      isResultPassed(candidate, passingPercentage) ? 'Pass' : 'Fail',
    ],
    ['Tab Switch Count', candidate.tabSwitchCount],
    ['Right Click Attempts', candidate.rightClickAttempts],
    ['Submission Type', candidate.submissionType],
    ['Test Status', candidate.testStatus],
  ]);

  const answersSheet = XLSX.utils.aoa_to_sheet([
    [
      'Question Number',
      'Question',
      'Selected Answer',
      'Correct Answer',
      'Status',
      'Marks Obtained',
    ],
    ...answers.map((a) => [
      a.questionNumber,
      a.question,
      a.selectedAnswer,
      a.correctAnswer,
      a.isCorrect,
      a.marksObtained,
    ]),
  ]);

  const logsSheet = XLSX.utils.aoa_to_sheet([
    ['Event ID', 'Event Type', 'Event Timestamp', 'Event Description'],
    ...logs.map((l) => [
      l.eventId,
      l.eventType,
      l.eventTimestamp,
      l.eventDescription,
    ]),
  ]);

  XLSX.utils.book_append_sheet(wb, profileSheet, 'Candidate Summary');
  XLSX.utils.book_append_sheet(wb, answersSheet, 'Question Review');
  XLSX.utils.book_append_sheet(wb, logsSheet, 'Activity Logs');
  XLSX.writeFile(wb, `candidate-report-${safeName || candidate.submissionId}.xlsx`);
}

/* ============================================================================
 * 3. Question-Wise Performance Export (CSV + XLSX)
 * ============================================================================ */

function buildQuestionStatsRows(questionStats: QuestionAnalyticsRow[]) {
  const headers = [
    'Question Number',
    'Question',
    'Correct Answer',
    'Total Respondents',
    'Total Answered',
    'Correct Responses',
    'Incorrect Responses',
    'Unanswered Responses',
    'Correct %',
    'Incorrect %',
    'Unanswered %',
  ];

  const rows = questionStats.map((q) => [
    q.questionNumber,
    q.questionText,
    q.correctAnswer,
    q.totalRespondents,
    q.totalAnswered,
    q.correctCount,
    q.incorrectCount,
    q.unansweredCount,
    `${q.correctPct}%`,
    `${q.incorrectPct}%`,
    `${q.unansweredPct}%`,
  ]);

  return { headers, rows };
}

export function exportQuestionAnalyticsCsv(
  questionStats: QuestionAnalyticsRow[]
): void {
  const { headers, rows } = buildQuestionStatsRows(questionStats);
  writeCsv(headers, rows, `question-analytics-${formatDateTag()}.csv`);
}

export function exportQuestionAnalyticsXlsx(
  questionStats: QuestionAnalyticsRow[]
): void {
  const { headers, rows } = buildQuestionStatsRows(questionStats);
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  XLSX.utils.book_append_sheet(wb, ws, 'Question Analytics');
  XLSX.writeFile(wb, `question-analytics-${formatDateTag()}.xlsx`);
}

/* ============================================================================
 * 4. Activity Logs Export (CSV + XLSX)
 * ============================================================================ */

function buildActivityLogRows(logs: SheetActivityLog[]) {
  const headers = [
    'Event ID',
    'Submission ID',
    'Candidate Name',
    'Event Type',
    'Event Timestamp',
    'Event Description',
  ];
  const rows = logs.map((l) => [
    l.eventId,
    l.submissionId,
    l.candidateName,
    l.eventType,
    l.eventTimestamp,
    l.eventDescription,
  ]);
  return { headers, rows };
}

export function exportActivityLogsCsv(logs: SheetActivityLog[]): void {
  const { headers, rows } = buildActivityLogRows(logs);
  writeCsv(headers, rows, `activity-logs-${formatDateTag()}.csv`);
}

export function exportActivityLogsXlsx(logs: SheetActivityLog[]): void {
  const { headers, rows } = buildActivityLogRows(logs);
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  XLSX.utils.book_append_sheet(wb, ws, 'Activity Logs');
  XLSX.writeFile(wb, `activity-logs-${formatDateTag()}.xlsx`);
}

/* ============================================================================
 * 5. Consolidated Assessment Report (Multi-sheet XLSX + CSV)
 * ============================================================================ */

export function exportConsolidatedReportXlsx(params: {
  kpis: OverviewKpis;
  results: SheetCandidateResult[];
  answers: SheetCandidateAnswer[];
  logs: SheetActivityLog[];
  questionStats: QuestionAnalyticsRow[];
  passingPercentage: number;
  syncedAtIso: string;
}): void {
  const { kpis, results, answers, logs, questionStats, passingPercentage, syncedAtIso } = params;
  const wb = XLSX.utils.book_new();

  const kpiSheet = XLSX.utils.aoa_to_sheet([
    ['Metric', 'Value'],
    ['Synced At', syncedAtIso],
    ['Passing Percentage Threshold', `${passingPercentage}%`],
    ['Total Candidates', kpis.totalCandidates],
    ['Completed Assessments', kpis.completedAssessments],
    ['Incomplete Assessments', kpis.incompleteAssessments],
    ['Manual Submissions', kpis.manualSubmissions],
    ['Automatic Submissions', kpis.automaticSubmissions],
    ['Average Score', `${kpis.averageScore} / ${kpis.maxPossibleScore}`],
    ['Average Percentage', `${kpis.averagePercentage}%`],
    ['Highest Score', kpis.highestScore],
    ['Lowest Score', kpis.lowestScore],
    ['Pass Rate', `${kpis.passRate}%`],
    ['Total Correct Answers', kpis.totalCorrectAnswers],
    ['Total Wrong Answers', kpis.totalWrongAnswers],
    ['Total Unanswered Questions', kpis.totalUnansweredQuestions],
    ['Total Tab Switches', kpis.totalTabSwitches],
    ['Total Right Click Attempts', kpis.totalRightClicks],
  ]);

  const resData = buildCandidateResultRows(results, passingPercentage);
  const resSheet = XLSX.utils.aoa_to_sheet([resData.headers, ...resData.rows]);

  const qData = buildQuestionStatsRows(questionStats);
  const qSheet = XLSX.utils.aoa_to_sheet([qData.headers, ...qData.rows]);

  const ansSheet = XLSX.utils.aoa_to_sheet([
    [
      'Submission ID',
      'Candidate Name',
      'Question Number',
      'Question',
      'Selected Answer',
      'Correct Answer',
      'Is Correct',
      'Marks Obtained',
    ],
    ...answers.map((a) => [
      a.submissionId,
      a.candidateName,
      a.questionNumber,
      a.question,
      a.selectedAnswer,
      a.correctAnswer,
      a.isCorrect,
      a.marksObtained,
    ]),
  ]);

  const logData = buildActivityLogRows(logs);
  const logSheet = XLSX.utils.aoa_to_sheet([logData.headers, ...logData.rows]);

  XLSX.utils.book_append_sheet(wb, kpiSheet, 'Executive KPIs');
  XLSX.utils.book_append_sheet(wb, resSheet, 'Candidate Results');
  XLSX.utils.book_append_sheet(wb, qSheet, 'Question Analytics');
  XLSX.utils.book_append_sheet(wb, ansSheet, 'Candidate Answers');
  XLSX.utils.book_append_sheet(wb, logSheet, 'Activity Logs');

  XLSX.writeFile(wb, `consolidated-assessment-report-${formatDateTag()}.xlsx`);
}
