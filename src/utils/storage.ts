import type { PersistedAssessmentState } from '../types/assessment';

const STORAGE_KEY = 'proctorsheet_assessment_state_v1';

export const INITIAL_ASSESSMENT_STATE: PersistedAssessmentState = {
  stage: 'registration',
  candidate: {
    fullName: '',
    email: '',
    mobileNumber: '',
  },
  submissionId: null,
  testConfig: null,
  questions: [],
  answers: {},
  currentQuestionIndex: 0,
  startTimeIso: null,
  deadlineClientMs: null,
  activityLogs: [],
  tabSwitchCount: 0,
  rightClickCount: 0,
  result: null,
};

export function loadAssessmentState(): PersistedAssessmentState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_ASSESSMENT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedAssessmentState>;

    // If the user refreshed on instructions (before starting a session), return to password gate
    // because we intentionally never persist the raw test password in localStorage.
    let stage = parsed.stage ?? 'registration';
    if (stage === 'instructions' && !parsed.submissionId) {
      stage = 'password';
    }

    return {
      ...INITIAL_ASSESSMENT_STATE,
      ...parsed,
      stage,
      candidate: {
        ...INITIAL_ASSESSMENT_STATE.candidate,
        ...(parsed.candidate || {}),
      },
      answers: parsed.answers || {},
      questions: Array.isArray(parsed.questions) ? parsed.questions : [],
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
    };
  } catch {
    return INITIAL_ASSESSMENT_STATE;
  }
}

export function saveAssessmentState(state: PersistedAssessmentState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearAssessmentState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
