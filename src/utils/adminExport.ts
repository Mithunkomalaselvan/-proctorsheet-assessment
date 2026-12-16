
import ExcelJS from 'exceljs';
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

async function downloadExcel(
  workbook: ExcelJS.Workbook,
  filename: string
): Promise<void> {
  const buffer = await workbook.xlsx.writeBuffer();

  downloadBlob(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    filename
  );
}

function addSheet(
  workbook: ExcelJS.Workbook,
  name: string,
  rows: unknown[][]
): void {
  const sheet = workbook.addWorksheet(name);
  sheet.addRows(rows as any[][]);

  if (sheet.rowCount > 0) {
    const header = sheet.getRow(1);
    header.font = { bold: true };
    header.alignment = { vertical: 'middle', wrapText: true };
  }

  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  sheet.columns.forEach((column) => {
    column.width = 20;
  });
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

export async function exportCandidateResultsXlsx(
  results: SheetCandidateResult[],
  passingPercentage: number
): Promise<void> {
  const { headers, rows } = buildCandidateResultRows(results, passingPercentage);
  const workbook = new ExcelJS.Workbook();

  addSheet(workbook, 'Candidate Results', [headers, ...rows]);

  await downloadExcel(
    workbook,
    `candidate-results-${formatDateTag()}.xlsx`
  );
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

export async function exportIndividualCandidateReportXlsx(
  candidate: SheetCandidateResult,
  answers: SheetCandidateAnswer[],
  logs: SheetActivityLog[],
  passingPercentage: number
): Promise<void> {
  const safeName = candidate.candidateName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const workbook = new ExcelJS.Workbook();

  addSheet(workbook, 'Candidate Summary', [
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

  addSheet(workbook, 'Question Review', [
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

  addSheet(workbook, 'Activity Logs', [
    ['Event ID', 'Event Type', 'Event Timestamp', 'Event Description'],
    ...logs.map((l) => [
      l.eventId,
      l.eventType,
      l.eventTimestamp,
      l.eventDescription,
    ]),
  ]);

  await downloadExcel(
    workbook,
    `candidate-report-${safeName || candidate.submissionId}.xlsx`
  );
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

export async function exportQuestionAnalyticsXlsx(
  questionStats: QuestionAnalyticsRow[]
): Promise<void> {
  const { headers, rows } = buildQuestionStatsRows(questionStats);
  const workbook = new ExcelJS.Workbook();

  addSheet(workbook, 'Question Analytics', [headers, ...rows]);

  await downloadExcel(
    workbook,
    `question-analytics-${formatDateTag()}.xlsx`
  );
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

export async function exportActivityLogsXlsx(
  logs: SheetActivityLog[]
): Promise<void> {
  const { headers, rows } = buildActivityLogRows(logs);
  const workbook = new ExcelJS.Workbook();

  addSheet(workbook, 'Activity Logs', [headers, ...rows]);

  await downloadExcel(
    workbook,
    `activity-logs-${formatDateTag()}.xlsx`
  );
}

/* ============================================================================
 * 5. Consolidated Assessment Report (Multi-sheet XLSX)
 * ============================================================================ */

export async function exportConsolidatedReportXlsx(params: {
  kpis: OverviewKpis;
  results: SheetCandidateResult[];
  answers: SheetCandidateAnswer[];
  logs: SheetActivityLog[];
  questionStats: QuestionAnalyticsRow[];
  passingPercentage: number;
  syncedAtIso: string;
}): Promise<void> {
  const {
    kpis,
    results,
    answers,
    logs,
    questionStats,
    passingPercentage,
    syncedAtIso,
  } = params;

  const workbook = new ExcelJS.Workbook();

  addSheet(workbook, 'Executive KPIs', [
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

  const resultData = buildCandidateResultRows(results, passingPercentage);
  addSheet(workbook, 'Candidate Results', [
    resultData.headers,
    ...resultData.rows,
  ]);

  const questionData = buildQuestionStatsRows(questionStats);
  addSheet(workbook, 'Question Analytics', [
    questionData.headers,
    ...questionData.rows,
  ]);

  addSheet(workbook, 'Candidate Answers', [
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
  addSheet(workbook, 'Activity Logs', [
    logData.headers,
    ...logData.rows,
  ]);

  await downloadExcel(
    workbook,
    `consolidated-assessment-report-${formatDateTag()}.xlsx`
  );
}
