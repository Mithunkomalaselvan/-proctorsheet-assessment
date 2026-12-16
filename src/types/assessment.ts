export type AssessmentStage =
  | 'registration'
  | 'password'
  | 'instructions'
  | 'quiz'
  | 'review'
  | 'completed'
  | 'finished';

export interface CandidateInfo {
  fullName: string;
  email: string;
  mobileNumber: string;
}

export interface TestConfig {
  testTitle: string;
  description: string;
  totalQuestions: number;
  durationSeconds: number;
  totalMarks: number;
  marksPerCorrect: number;
}

export interface SanitizedQuestion {
  id: number;
  number: number;
  question: string;
  options: string[];
}

export type ActivityEventType =
  | 'TEST_STARTED'
  | 'TAB_SWITCH'
  | 'WINDOW_BLUR'
  | 'RIGHT_CLICK_ATTEMPT'
  | 'DEVTOOLS_SHORTCUT';

export interface ActivityLogEntry {
  id: string;
  eventType: ActivityEventType;
  timestamp: string;
  description: string;
}

export interface SubmissionResult {
  submissionId: string;
  testTitle: string;
  candidateName: string;
  email: string;
  mobileNumber: string;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  unansweredQuestions: number;
  totalMarks: number;
  maxMarks: number;
  percentage: number;
  timeTakenSeconds: number;
  tabSwitchCount: number;
  rightClickCount: number;
  submissionTimeIso: string;
  submissionType: 'Manual' | 'Automatic';
  testStatus: string;
}

export interface PersistedAssessmentState {
  stage: AssessmentStage;
  candidate: CandidateInfo;
  submissionId: string | null;
  testConfig: TestConfig | null;
  questions: SanitizedQuestion[];
  answers: Record<string, number>;
  currentQuestionIndex: number;
  startTimeIso: string | null;
  deadlineClientMs: number | null;
  activityLogs: ActivityLogEntry[];
  tabSwitchCount: number;
  rightClickCount: number;
  result: SubmissionResult | null;
}
