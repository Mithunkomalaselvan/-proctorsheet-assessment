export type AdminSection =
  | 'overview'
  | 'candidates'
  | 'questions'
  | 'activity'
  | 'reports'
  | 'settings';

export interface SheetCandidateResult {
  submissionId: string;
  candidateName: string;
  email: string;
  mobileNumber: string;
  testTitle: string;
  startTime: string;
  submissionTime: string;
  timeTakenSeconds: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  unansweredQuestions: number;
  totalMarks: number;
  percentage: number;
  tabSwitchCount: number;
  rightClickAttempts: number;
  submissionType: string;
  testStatus: string;
}

export interface SheetCandidateAnswer {
  submissionId: string;
  candidateName: string;
  questionNumber: number;
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: string;
  marksObtained: number;
  answerTimestamp?: string;
}

export interface SheetActivityLog {
  eventId: string;
  submissionId: string;
  candidateName: string;
  eventType: string;
  eventTimestamp: string;
  eventDescription: string;
}

export interface AdminQuestionDefinition {
  id: number;
  number: number;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface AdminDashboardPayload {
  syncedAtIso: string;
  expiresAtIso: string;
  spreadsheetName: string;
  tabsFound: string[];
  results: SheetCandidateResult[];
  answers: SheetCandidateAnswer[];
  activityLogs: SheetActivityLog[];
  questionBank: AdminQuestionDefinition[];
}

export type ScoreBandFilter =
  | 'all'
  | '0-20'
  | '21-40'
  | '41-60'
  | '61-80'
  | '81-100';

export interface AdminFilterState {
  testTitle: string;
  dateFrom: string;
  dateTo: string;
  searchQuery: string;
  submissionStatus: 'all' | 'completed' | 'incomplete';
  submissionType: 'all' | 'Manual' | 'Automatic';
  scoreRange: ScoreBandFilter;
  passFail: 'all' | 'pass' | 'fail';
  activityFilter: 'all' | 'none' | 'any' | 'high';
}

export interface AdminSettingsConfig {
  passingPercentage: number;
  autoRefreshSeconds: 0 | 30 | 60;
  theme: 'light' | 'dark';
  highActivityThreshold: number;
}
