import type {
  AdminDashboardPayload,
  AdminFilterState,
  AdminQuestionDefinition,
  SheetActivityLog,
  SheetCandidateAnswer,
  SheetCandidateResult,
} from '../types/admin';

export const DEFAULT_FILTERS: AdminFilterState = {
  testTitle: 'all',
  dateFrom: '',
  dateTo: '',
  searchQuery: '',
  submissionStatus: 'all',
  submissionType: 'all',
  scoreRange: 'all',
  passFail: 'all',
  activityFilter: 'all',
};

export function isResultIncomplete(r: SheetCandidateResult): boolean {
  const status = r.testStatus.toLowerCase();
  if (
    status.includes('incomplete') ||
    status.includes('in progress') ||
    status.includes('abandoned') ||
    status.includes('not completed')
  ) {
    return true;
  }
  const answered = r.correctAnswers + r.wrongAnswers;
  if (status.includes('expired') && answered === 0 && r.totalQuestions > 0) {
    return true;
  }
  return false;
}

export function isResultPassed(
  r: SheetCandidateResult,
  passingPercentage: number
): boolean {
  return r.percentage >= passingPercentage;
}

export function deduplicateResults(
  results: SheetCandidateResult[]
): SheetCandidateResult[] {
  const seen = new Map<string, SheetCandidateResult>();
  for (const row of results) {
    const id = row.submissionId.trim();
    if (!id) continue;
    // Keep latest occurrence if duplicate submission ID ever exists
    seen.set(id, row);
  }
  return Array.from(seen.values());
}

export function filterResults(
  results: SheetCandidateResult[],
  filters: AdminFilterState,
  passingPercentage: number,
  highActivityThreshold: number
): SheetCandidateResult[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return results.filter((r) => {
    if (filters.testTitle !== 'all' && r.testTitle !== filters.testTitle) {
      return false;
    }

    if (query) {
      const haystack = `${r.candidateName} ${r.email} ${r.mobileNumber} ${r.submissionId}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (filters.submissionStatus !== 'all') {
      const incomplete = isResultIncomplete(r);
      if (filters.submissionStatus === 'completed' && incomplete) return false;
      if (filters.submissionStatus === 'incomplete' && !incomplete) return false;
    }

    if (filters.submissionType !== 'all') {
      if (
        r.submissionType.toLowerCase() !== filters.submissionType.toLowerCase()
      ) {
        return false;
      }
    }

    if (filters.scoreRange !== 'all') {
      const pct = r.percentage;
      if (filters.scoreRange === '0-20' && !(pct >= 0 && pct <= 20)) return false;
      if (filters.scoreRange === '21-40' && !(pct >= 21 && pct <= 40)) return false;
      if (filters.scoreRange === '41-60' && !(pct >= 41 && pct <= 60)) return false;
      if (filters.scoreRange === '61-80' && !(pct >= 61 && pct <= 80)) return false;
      if (filters.scoreRange === '81-100' && !(pct >= 81 && pct <= 100)) return false;
    }

    if (filters.passFail !== 'all') {
      const passed = isResultPassed(r, passingPercentage);
      if (filters.passFail === 'pass' && !passed) return false;
      if (filters.passFail === 'fail' && passed) return false;
    }

    if (filters.activityFilter !== 'all') {
      const switches = r.tabSwitchCount;
      const totalSuspicious = r.tabSwitchCount + r.rightClickAttempts;
      if (filters.activityFilter === 'none' && totalSuspicious !== 0) return false;
      if (filters.activityFilter === 'any' && totalSuspicious === 0) return false;
      if (
        filters.activityFilter === 'high' &&
        switches < highActivityThreshold &&
        totalSuspicious < highActivityThreshold + 1
      ) {
        return false;
      }
    }

    if (filters.dateFrom || filters.dateTo) {
      const dateStr = r.submissionTime || r.startTime;
      if (!dateStr) return false;
      const d = new Date(dateStr);
      if (Number.isNaN(d.getTime())) return false;
      const yyyyMmDd = d.toISOString().slice(0, 10);
      if (filters.dateFrom && yyyyMmDd < filters.dateFrom) return false;
      if (filters.dateTo && yyyyMmDd > filters.dateTo) return false;
    }

    return true;
  });
}

export interface OverviewKpis {
  totalCandidates: number;
  completedAssessments: number;
  incompleteAssessments: number;
  automaticSubmissions: number;
  manualSubmissions: number;
  averageScore: number;
  maxPossibleScore: number;
  averagePercentage: number;
  highestScore: number;
  lowestScore: number;
  passedCount: number;
  failedCount: number;
  passRate: number;
  totalCorrectAnswers: number;
  totalWrongAnswers: number;
  totalUnansweredQuestions: number;
  totalTabSwitches: number;
  totalRightClicks: number;
}

export interface QuestionAnalyticsRow {
  questionNumber: number;
  questionText: string;
  options: string[];
  correctAnswer: string;
  totalRespondents: number;
  totalAnswered: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  correctPct: number;
  incorrectPct: number;
  unansweredPct: number;
  responses: SheetCandidateAnswer[];
}

export interface CandidateActivitySummary {
  submissionId: string;
  candidateName: string;
  email: string;
  mobileNumber: string;
  tabSwitches: number;
  rightClicks: number;
  windowBlurs: number;
  devToolsAttempts: number;
  otherEvents: number;
  totalFlaggedEvents: number;
  isHighActivity: boolean;
  logs: SheetActivityLog[];
}

export interface ComputedDashboardAnalytics {
  kpis: OverviewKpis;
  scoreBands: Array<{ band: string; count: number; percentage: number }>;
  passFailData: Array<{ name: string; value: number; pct: number }>;
  completionData: Array<{ category: string; count: number }>;
  marksHistogram: Array<{ marks: string; count: number }>;
  trendsData: Array<{
    date: string;
    label: string;
    avgPercentage: number;
    avgScore: number;
    submissions: number;
  }>;
  questionStats: QuestionAnalyticsRow[];
  easiestQuestion: QuestionAnalyticsRow | null;
  mostDifficultQuestion: QuestionAnalyticsRow | null;
  highestIncorrectQuestion: QuestionAnalyticsRow | null;
  mostUnansweredQuestion: QuestionAnalyticsRow | null;
  activityTotals: {
    tabSwitches: number;
    rightClicks: number;
    windowBlurs: number;
    devToolsAttempts: number;
    otherEvents: number;
    totalEvents: number;
  };
  candidateActivitySummaries: CandidateActivitySummary[];
  filteredAnswers: SheetCandidateAnswer[];
  filteredLogs: SheetActivityLog[];
}

export function computeDashboardAnalytics(
  payload: AdminDashboardPayload,
  filteredResults: SheetCandidateResult[],
  passingPercentage: number,
  highActivityThreshold: number
): ComputedDashboardAnalytics {
  const allowedIds = new Set(filteredResults.map((r) => r.submissionId));
  const filteredAnswers = payload.answers.filter((a) =>
    allowedIds.has(a.submissionId)
  );
  const filteredLogs = payload.activityLogs.filter((l) =>
    allowedIds.has(l.submissionId)
  );

  const totalCandidates = filteredResults.length;
  let completedAssessments = 0;
  let incompleteAssessments = 0;
  let automaticSubmissions = 0;
  let manualSubmissions = 0;
  let sumMarks = 0;
  let sumPercentage = 0;
  let highestScore = 0;
  let lowestScore = totalCandidates > 0 ? Infinity : 0;
  let maxPossibleScore = 5;
  let passedCount = 0;
  let failedCount = 0;
  let totalCorrectAnswers = 0;
  let totalWrongAnswers = 0;
  let totalUnansweredQuestions = 0;
  let totalTabSwitches = 0;
  let totalRightClicks = 0;

  for (const r of filteredResults) {
    if (isResultIncomplete(r)) {
      incompleteAssessments++;
    } else {
      completedAssessments++;
    }

    if (r.submissionType.toLowerCase() === 'automatic') {
      automaticSubmissions++;
    } else {
      manualSubmissions++;
    }

    if (r.totalQuestions > maxPossibleScore) {
      maxPossibleScore = r.totalQuestions;
    }

    sumMarks += r.totalMarks;
    sumPercentage += r.percentage;
    if (r.totalMarks > highestScore) highestScore = r.totalMarks;
    if (r.totalMarks < lowestScore) lowestScore = r.totalMarks;

    if (isResultPassed(r, passingPercentage)) {
      passedCount++;
    } else {
      failedCount++;
    }

    totalCorrectAnswers += r.correctAnswers;
    totalWrongAnswers += r.wrongAnswers;
    totalUnansweredQuestions += r.unansweredQuestions;
    totalTabSwitches += r.tabSwitchCount;
    totalRightClicks += r.rightClickAttempts;
  }

  if (totalCandidates === 0) {
    lowestScore = 0;
  }

  const averageScore =
    totalCandidates > 0 ? Number((sumMarks / totalCandidates).toFixed(2)) : 0;
  const averagePercentage =
    totalCandidates > 0
      ? Number((sumPercentage / totalCandidates).toFixed(1))
      : 0;
  const passRate =
    totalCandidates > 0
      ? Number(((passedCount / totalCandidates) * 100).toFixed(1))
      : 0;

  // Score Bands: 0-20, 21-40, 41-60, 61-80, 81-100
  const bandDefs = [
    { band: '0–20%', min: 0, max: 20 },
    { band: '21–40%', min: 21, max: 40 },
    { band: '41–60%', min: 41, max: 60 },
    { band: '61–80%', min: 61, max: 80 },
    { band: '81–100%', min: 81, max: 100 },
  ];
  const scoreBands = bandDefs.map((b) => {
    const count = filteredResults.filter(
      (r) => r.percentage >= b.min && r.percentage <= b.max
    ).length;
    return {
      band: b.band,
      count,
      percentage:
        totalCandidates > 0
          ? Number(((count / totalCandidates) * 100).toFixed(1))
          : 0,
    };
  });

  // Pass vs Fail
  const passFailData = [
    {
      name: 'Passed',
      value: passedCount,
      pct:
        totalCandidates > 0
          ? Number(((passedCount / totalCandidates) * 100).toFixed(1))
          : 0,
    },
    {
      name: 'Failed',
      value: failedCount,
      pct:
        totalCandidates > 0
          ? Number(((failedCount / totalCandidates) * 100).toFixed(1))
          : 0,
    },
  ];

  // Assessment Completion & Submission Type
  const completionData = [
    { category: 'Completed', count: completedAssessments },
    { category: 'Incomplete', count: incompleteAssessments },
    { category: 'Manual', count: manualSubmissions },
    { category: 'Automatic', count: automaticSubmissions },
  ];

  // Marks Histogram (0 .. maxPossibleScore)
  const marksHistogram: Array<{ marks: string; count: number }> = [];
  for (let m = 0; m <= maxPossibleScore; m++) {
    marksHistogram.push({
      marks: `${m} ${m === 1 ? 'Mark' : 'Marks'}`,
      count: filteredResults.filter((r) => Math.round(r.totalMarks) === m).length,
    });
  }

  // Performance Trends Over Time (grouped by UTC/local date YYYY-MM-DD)
  const dateBuckets = new Map<
    string,
    { sumPct: number; sumScore: number; count: number }
  >();
  for (const r of filteredResults) {
    const ts = r.submissionTime || r.startTime;
    if (!ts) continue;
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) continue;
    const dateKey = d.toISOString().slice(0, 10);
    const cur = dateBuckets.get(dateKey) || { sumPct: 0, sumScore: 0, count: 0 };
    cur.sumPct += r.percentage;
    cur.sumScore += r.totalMarks;
    cur.count += 1;
    dateBuckets.set(dateKey, cur);
  }
  const trendsData = Array.from(dateBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, agg]) => ({
      date: dateKey,
      label: new Date(dateKey + 'T00:00:00').toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      avgPercentage: Number((agg.sumPct / agg.count).toFixed(1)),
      avgScore: Number((agg.sumScore / agg.count).toFixed(2)),
      submissions: agg.count,
    }));

  // Question-wise Analytics
  const bankByNum = new Map<number, AdminQuestionDefinition>();
  for (const q of payload.questionBank) {
    bankByNum.set(q.number, q);
  }

  const answersByQuestion = new Map<number, SheetCandidateAnswer[]>();
  for (const a of filteredAnswers) {
    const list = answersByQuestion.get(a.questionNumber) || [];
    list.push(a);
    answersByQuestion.set(a.questionNumber, list);
  }

  const allQuestionNumbers = Array.from(
    new Set([
      ...payload.questionBank.map((q) => q.number),
      ...Array.from(answersByQuestion.keys()),
    ])
  ).sort((a, b) => a - b);

  const questionStats: QuestionAnalyticsRow[] = allQuestionNumbers.map(
    (qNum) => {
      const bankItem = bankByNum.get(qNum);
      const responses = answersByQuestion.get(qNum) || [];
      const totalRespondents = responses.length;

      let correctCount = 0;
      let incorrectCount = 0;
      let unansweredCount = 0;

      for (const resp of responses) {
        const flag = resp.isCorrect.trim().toLowerCase();
        const sel = resp.selectedAnswer.trim().toLowerCase();
        if (flag === 'unanswered' || sel === 'unanswered' || sel === '') {
          unansweredCount++;
        } else if (flag === 'yes' || flag === 'true' || resp.marksObtained > 0) {
          correctCount++;
        } else {
          incorrectCount++;
        }
      }

      const totalAnswered = correctCount + incorrectCount;
      const denom = totalRespondents > 0 ? totalRespondents : 1;

      return {
        questionNumber: qNum,
        questionText:
          bankItem?.question ||
          responses[0]?.question ||
          `Question ${qNum}`,
        options: bankItem?.options || [],
        correctAnswer:
          bankItem && bankItem.options[bankItem.correctIndex]
            ? bankItem.options[bankItem.correctIndex]
            : responses[0]?.correctAnswer || '',
        totalRespondents,
        totalAnswered,
        correctCount,
        incorrectCount,
        unansweredCount,
        correctPct:
          totalRespondents > 0
            ? Number(((correctCount / denom) * 100).toFixed(1))
            : 0,
        incorrectPct:
          totalRespondents > 0
            ? Number(((incorrectCount / denom) * 100).toFixed(1))
            : 0,
        unansweredPct:
          totalRespondents > 0
            ? Number(((unansweredCount / denom) * 100).toFixed(1))
            : 0,
        responses,
      };
    }
  );

  const populatedQuestions = questionStats.filter((q) => q.totalRespondents > 0);
  const easiestQuestion =
    populatedQuestions.length > 0
      ? [...populatedQuestions].sort((a, b) => b.correctPct - a.correctPct)[0]
      : null;
  const mostDifficultQuestion =
    populatedQuestions.length > 0
      ? [...populatedQuestions].sort((a, b) => a.correctPct - b.correctPct)[0]
      : null;
  const highestIncorrectQuestion =
    populatedQuestions.length > 0
      ? [...populatedQuestions].sort((a, b) => b.incorrectPct - a.incorrectPct)[0]
      : null;
  const mostUnansweredQuestion =
    populatedQuestions.length > 0
      ? [...populatedQuestions].sort((a, b) => b.unansweredPct - a.unansweredPct)[0]
      : null;

  // Activity Monitoring Totals & Candidate Summaries
  let logTabSwitches = 0;
  let logRightClicks = 0;
  let logWindowBlurs = 0;
  let logDevTools = 0;
  let logOther = 0;

  const logsBySubmission = new Map<string, SheetActivityLog[]>();
  for (const log of filteredLogs) {
    const t = log.eventType.toUpperCase();
    if (t === 'TAB_SWITCH') logTabSwitches++;
    else if (t === 'RIGHT_CLICK_ATTEMPT') logRightClicks++;
    else if (t === 'WINDOW_BLUR') logWindowBlurs++;
    else if (t === 'DEVTOOLS_SHORTCUT') logDevTools++;
    else logOther++;

    const list = logsBySubmission.get(log.submissionId) || [];
    list.push(log);
    logsBySubmission.set(log.submissionId, list);
  }

  const candidateActivitySummaries: CandidateActivitySummary[] = filteredResults
    .map((r) => {
      const logs = logsBySubmission.get(r.submissionId) || [];
      let tabSwitches = 0;
      let rightClicks = 0;
      let windowBlurs = 0;
      let devToolsAttempts = 0;
      let otherEvents = 0;

      for (const l of logs) {
        const t = l.eventType.toUpperCase();
        if (t === 'TAB_SWITCH') tabSwitches++;
        else if (t === 'RIGHT_CLICK_ATTEMPT') rightClicks++;
        else if (t === 'WINDOW_BLUR') windowBlurs++;
        else if (t === 'DEVTOOLS_SHORTCUT') devToolsAttempts++;
        else otherEvents++;
      }

      tabSwitches = Math.max(tabSwitches, r.tabSwitchCount);
      rightClicks = Math.max(rightClicks, r.rightClickAttempts);
      const totalFlaggedEvents =
        tabSwitches + rightClicks + windowBlurs + devToolsAttempts;
      const isHighActivity =
        tabSwitches >= highActivityThreshold ||
        totalFlaggedEvents >= highActivityThreshold + 1;

      return {
        submissionId: r.submissionId,
        candidateName: r.candidateName,
        email: r.email,
        mobileNumber: r.mobileNumber,
        tabSwitches,
        rightClicks,
        windowBlurs,
        devToolsAttempts,
        otherEvents,
        totalFlaggedEvents,
        isHighActivity,
        logs,
      };
    })
    .sort((a, b) => b.totalFlaggedEvents - a.totalFlaggedEvents);

  return {
    kpis: {
      totalCandidates,
      completedAssessments,
      incompleteAssessments,
      automaticSubmissions,
      manualSubmissions,
      averageScore,
      maxPossibleScore,
      averagePercentage,
      highestScore,
      lowestScore,
      passedCount,
      failedCount,
      passRate,
      totalCorrectAnswers,
      totalWrongAnswers,
      totalUnansweredQuestions,
      totalTabSwitches: Math.max(totalTabSwitches, logTabSwitches),
      totalRightClicks: Math.max(totalRightClicks, logRightClicks),
    },
    scoreBands,
    passFailData,
    completionData,
    marksHistogram,
    trendsData,
    questionStats,
    easiestQuestion,
    mostDifficultQuestion,
    highestIncorrectQuestion,
    mostUnansweredQuestion,
    activityTotals: {
      tabSwitches: Math.max(totalTabSwitches, logTabSwitches),
      rightClicks: Math.max(totalRightClicks, logRightClicks),
      windowBlurs: logWindowBlurs,
      devToolsAttempts: logDevTools,
      otherEvents: logOther,
      totalEvents: filteredLogs.length,
    },
    candidateActivitySummaries,
    filteredAnswers,
    filteredLogs,
  };
}
