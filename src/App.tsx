import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import {
  ActivityWarningModal,
  type ActivityWarningPopup,
} from './components/ActivityWarningModal';
import { AnswerReview } from './components/AnswerReview';
import { AssessmentHeader } from './components/AssessmentHeader';
import { CandidateRegistration } from './components/CandidateRegistration';
import { CompletionSummary } from './components/CompletionSummary';
import { PasswordGate } from './components/PasswordGate';
import { QuizStage } from './components/QuizStage';
import { SetupGuideModal } from './components/SetupGuideModal';
import { TestInstructions } from './components/TestInstructions';
import { AdminPortal } from './components/admin/AdminPortal';
import { useBrowserActivityMonitor } from './hooks/useBrowserActivityMonitor';
import {
  getLocalizedTestConfig,
  TRANSLATIONS,
  type Language,
} from './i18n/translations';
import {
  checkAssessmentSession,
  getActiveAppsScriptUrl,
  isValidAppsScriptUrl,
  startAssessmentSession,
  submitAssessment,
} from './services/appsScriptClient';
import type {
  ActivityLogEntry,
  CandidateInfo,
  PersistedAssessmentState,
  TestConfig,
} from './types/assessment';
import {
  clearAssessmentState,
  INITIAL_ASSESSMENT_STATE,
  loadAssessmentState,
  saveAssessmentState,
} from './utils/storage';

function isAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    path === '/admin' ||
    path.endsWith('/admin') ||
    hash === '#/admin' ||
    hash === '#admin'
  );
}

const LANGUAGE_STORAGE_KEY = 'proctorsheet_language_v1';

function loadLanguage(): Language {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'ta' ? 'ta' : 'en';
  } catch {
    return 'en';
  }
}

export default function App() {
  const [portalMode, setPortalMode] = useState<'candidate' | 'admin'>(() =>
    isAdminUrl() ? 'admin' : 'candidate'
  );
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const [state, setState] = useState<PersistedAssessmentState>(() =>
    loadAssessmentState()
  );
  // Keep password strictly in memory (never persisted to localStorage)
  const [verifiedPassword, setVerifiedPassword] = useState<string>('');
  const [setupOpen, setSetupOpen] = useState(false);
  const [, setConfigRevision] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage restriction
    }
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const syncRoute = () => {
      setPortalMode(isAdminUrl() ? 'admin' : 'candidate');
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateToAdmin = useCallback(() => {
    window.history.pushState(null, '', '#/admin');
    setPortalMode('admin');
  }, []);

  const navigateToCandidate = useCallback(() => {
    if (window.location.pathname.toLowerCase().endsWith('/admin')) {
      window.history.pushState(null, '', '/');
    } else {
      window.history.pushState(null, '', window.location.pathname || '/');
    }
    setPortalMode('candidate');
  }, []);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    const initial = loadAssessmentState();
    if (
      (initial.stage === 'quiz' || initial.stage === 'review') &&
      initial.deadlineClientMs
    ) {
      return Math.max(0, Math.ceil((initial.deadlineClientMs - Date.now()) / 1000));
    }
    return 30;
  });

  const [warningPopup, setWarningPopup] = useState<ActivityWarningPopup | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingAutoSubmitRetry, setPendingAutoSubmitRetry] = useState(false);

  const submittingLockRef = useRef(false);
  const latestStateRef = useRef(state);
  latestStateRef.current = state;

  const isConfigured = isValidAppsScriptUrl(getActiveAppsScriptUrl());
  const isMonitoringActive =
    portalMode === 'candidate' &&
    (state.stage === 'quiz' || state.stage === 'review');

  // Persist assessment state to localStorage whenever it changes
  useEffect(() => {
    saveAssessmentState(state);
  }, [state]);

  const executeSubmission = useCallback(
    async (submissionType: 'Manual' | 'Automatic') => {
      const current = latestStateRef.current;
      if (
        !current.submissionId ||
        submittingLockRef.current ||
        current.stage === 'completed' ||
        current.stage === 'finished'
      ) {
        return;
      }

      submittingLockRef.current = true;
      setIsSubmitting(true);
      setSubmitError(null);

      try {
        const response = await submitAssessment({
          submissionId: current.submissionId,
          candidate: current.candidate,
          answers: current.answers,
          activityLogs: current.activityLogs,
          tabSwitchCount: current.tabSwitchCount,
          rightClickCount: current.rightClickCount,
          submissionType,
        });

        if (!response.ok || !response.result) {
          if (response.duplicate) {
            // Already recorded on server; prevent duplicate retry loop
            setSubmitError(
              response.error ||
                'This assessment has already been submitted.'
            );
            setPendingAutoSubmitRetry(false);
            return;
          }
          throw new Error(
            response.error || 'Failed to record submission in Google Sheets.'
          );
        }

        setPendingAutoSubmitRetry(false);
        setWarningPopup(null);
        setState((prev) => ({
          ...prev,
          stage: 'completed',
          result: response.result!,
        }));
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Network error while submitting assessment. Please retry.';
        setSubmitError(msg);
        if (submissionType === 'Automatic') {
          setPendingAutoSubmitRetry(true);
        }
      } finally {
        submittingLockRef.current = false;
        setIsSubmitting(false);
      }
    },
    []
  );

  // Continuous countdown timer across quiz & review; automatically submits at 0
  useEffect(() => {
    if (
      (state.stage !== 'quiz' && state.stage !== 'review') ||
      !state.deadlineClientMs
    ) {
      return;
    }

    const tick = () => {
      const diffMs = (state.deadlineClientMs ?? 0) - Date.now();
      const secs = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSeconds(secs);

      if (diffMs <= 0 && !submittingLockRef.current && !pendingAutoSubmitRetry) {
        void executeSubmission('Automatic');
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [
    state.stage,
    state.deadlineClientMs,
    pendingAutoSubmitRetry,
    executeSubmission,
  ]);

  // Verify active session status with server on initial load if resuming
  useEffect(() => {
    if (
      (state.stage === 'quiz' || state.stage === 'review') &&
      state.submissionId
    ) {
      void checkAssessmentSession(state.submissionId)
        .then((res) => {
          if (res.ok && res.alreadySubmitted && !latestStateRef.current.result) {
            setSubmitError(
              'This assessment session was already submitted on the server. Duplicate submission is blocked.'
            );
          }
        })
        .catch(() => {
          // Ignore transient offline check; timer & submission retry handle recovery
        });
    }
    // Run only once on mount for resume verification
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Browser activity monitoring (active strictly during quiz and review)
  const handleActivityEvent = useCallback(
    (
      entry: ActivityLogEntry,
      warning: { title: string; message: string },
      countsDelta: { tabSwitch?: number; rightClick?: number }
    ) => {
      setWarningPopup(warning);
      setState((prev) => ({
        ...prev,
        tabSwitchCount: prev.tabSwitchCount + (countsDelta.tabSwitch ?? 0),
        rightClickCount: prev.rightClickCount + (countsDelta.rightClick ?? 0),
        activityLogs: [...prev.activityLogs, entry],
      }));
    },
    []
  );

  useBrowserActivityMonitor({
    enabled: isMonitoringActive,
    onActivityEvent: handleActivityEvent,
  });

  // Handlers
  const handleRegistrationComplete = (candidate: CandidateInfo) => {
    setState((prev) => ({
      ...prev,
      candidate,
      stage: 'password',
    }));
  };

  const handlePasswordVerified = (password: string, testConfig: TestConfig) => {
    setVerifiedPassword(password);
    setState((prev) => ({
      ...prev,
      testConfig,
      stage: 'instructions',
    }));
  };

  const handleStartTest = async () => {
    if (!verifiedPassword) {
      setState((prev) => ({ ...prev, stage: 'password' }));
      throw new Error('Please re-verify your assessment password.');
    }

    const response = await startAssessmentSession(
      state.candidate,
      verifiedPassword
    );

    if (
      !response.ok ||
      !response.submissionId ||
      !response.questions ||
      !response.testConfig
    ) {
      throw new Error(response.error || 'Could not initialize test session.');
    }

    const durationSeconds = response.durationSeconds ?? 30;
    const deadlineClientMs = Date.now() + durationSeconds * 1000;
    const startEvent: ActivityLogEntry = {
      id: `EVT-${Date.now().toString(36).toUpperCase()}-START`,
      eventType: 'TEST_STARTED',
      timestamp: new Date().toISOString(),
      description: 'Candidate started the timed assessment.',
    };

    // Clear password from memory once session is created
    setVerifiedPassword('');
    setRemainingSeconds(durationSeconds);
    setWarningPopup(null);
    setSubmitError(null);
    setPendingAutoSubmitRetry(false);

    setState((prev) => ({
      ...prev,
      stage: 'quiz',
      submissionId: response.submissionId!,
      testConfig: response.testConfig!,
      questions: response.questions!,
      answers: {},
      currentQuestionIndex: 0,
      startTimeIso: response.startTimeIso ?? new Date().toISOString(),
      deadlineClientMs,
      activityLogs: [startEvent],
      tabSwitchCount: 0,
      rightClickCount: 0,
      result: null,
    }));
  };

  const handleSelectAnswer = (questionId: number, optionIndex: number) => {
    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [String(questionId)]: optionIndex,
      },
    }));
  };

  const handleClearAnswer = (questionId: number) => {
    setState((prev) => {
      const nextAnswers = { ...prev.answers };
      delete nextAnswers[String(questionId)];
      return {
        ...prev,
        answers: nextAnswers,
      };
    });
  };

  const handleNavigateQuestion = (index: number) => {
    setState((prev) => ({
      ...prev,
      currentQuestionIndex: Math.max(
        0,
        Math.min(prev.questions.length - 1, index)
      ),
    }));
  };

  const handleGoToReview = () => {
    setState((prev) => ({ ...prev, stage: 'review' }));
  };

  const handleEditQuestionFromReview = (index: number) => {
    setState((prev) => ({
      ...prev,
      currentQuestionIndex: index,
      stage: 'quiz',
    }));
  };

  const handleBackToTest = () => {
    setState((prev) => ({ ...prev, stage: 'quiz' }));
  };

  const handleFinish = () => {
    setState((prev) => ({ ...prev, stage: 'finished' }));
  };

  const handleResetForNewCandidate = () => {
    clearAssessmentState();
    setVerifiedPassword('');
    setWarningPopup(null);
    setSubmitError(null);
    setPendingAutoSubmitRetry(false);
    setState(INITIAL_ASSESSMENT_STATE);
  };

  if (portalMode === 'admin') {
    return (
      <MotionConfig reducedMotion="user">
        <AdminPortal onExitToCandidatePortal={navigateToCandidate} />
      </MotionConfig>
    );
  }

  const autoT = TRANSLATIONS[language].autoSubmit;
  const localizedTestTitle = state.testConfig
    ? getLocalizedTestConfig(state.testConfig, language).testTitle
    : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#f5f7fa] bg-[radial-gradient(#dce3ee_1px,transparent_1px)] [background-size:22px_22px] text-slate-900">
        {/* Subtle ambient architectural wash */}
        <div
          aria-hidden="true"
          className="animate-slow-drift pointer-events-none fixed -top-32 right-0 -z-0 h-[420px] w-[520px] rounded-full bg-blue-500/[0.045] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-0 -left-24 -z-0 h-[360px] w-[420px] rounded-full bg-slate-400/[0.06] blur-3xl"
        />

        <div className="relative z-10">
          <AssessmentHeader
            stage={state.stage}
            language={language}
            onChangeLanguage={setLanguage}
            onOpenAdminPortal={navigateToAdmin}
            testTitle={localizedTestTitle}
            remainingSeconds={remainingSeconds}
            totalDuration={state.testConfig?.durationSeconds ?? 30}
            currentQuestionIndex={state.currentQuestionIndex}
            totalQuestions={state.questions.length || 5}
          />

          <main>
            {/* Auto-submission overlay when timer hits 0 during quiz or review */}
            {isMonitoringActive && (isSubmitting || pendingAutoSubmitRetry) && remainingSeconds === 0 ? (
              <div className="mx-auto max-w-lg px-4 py-16">
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-700" />
                      <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
                        {autoT.submittingTitle}
                      </h1>
                      <p className="mt-2 text-sm text-slate-600">
                        {autoT.submittingDesc}
                      </p>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="mx-auto h-8 w-8 text-red-600" />
                      <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
                        {autoT.retryTitle}
                      </h1>
                      <p className="mt-2 text-sm text-red-700">
                        {submitError || autoT.retryFallback}
                      </p>
                      <button
                        type="button"
                        onClick={() => void executeSubmission('Automatic')}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                      >
                        <RefreshCw className="h-4 w-4" />
                        <span>{autoT.retryButton}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <>
                {state.stage === 'registration' && (
                  <CandidateRegistration
                    initialCandidate={state.candidate}
                    isConfigured={isConfigured}
                    language={language}
                    onOpenSetupGuide={() => setSetupOpen(true)}
                    onComplete={handleRegistrationComplete}
                  />
                )}

                {state.stage === 'password' && (
                  <PasswordGate
                    candidate={state.candidate}
                    language={language}
                    onBack={() =>
                      setState((prev) => ({ ...prev, stage: 'registration' }))
                    }
                    onVerified={handlePasswordVerified}
                    onOpenSetupGuide={() => setSetupOpen(true)}
                  />
                )}

                {state.stage === 'instructions' && state.testConfig && (
                  <TestInstructions
                    candidate={state.candidate}
                    testConfig={state.testConfig}
                    language={language}
                    onBack={() =>
                      setState((prev) => ({ ...prev, stage: 'password' }))
                    }
                    onStartTest={handleStartTest}
                  />
                )}

                {state.stage === 'quiz' && (
                  <QuizStage
                    questions={state.questions}
                    currentIndex={state.currentQuestionIndex}
                    answers={state.answers}
                    tabSwitchCount={state.tabSwitchCount}
                    rightClickCount={state.rightClickCount}
                    language={language}
                    isModalOpen={Boolean(warningPopup)}
                    onSelectAnswer={handleSelectAnswer}
                    onClearAnswer={handleClearAnswer}
                    onNavigate={handleNavigateQuestion}
                    onGoToReview={handleGoToReview}
                  />
                )}

                {state.stage === 'review' && (
                  <AnswerReview
                    questions={state.questions}
                    answers={state.answers}
                    language={language}
                    isSubmitting={isSubmitting}
                    submitError={submitError}
                    onEditQuestion={handleEditQuestionFromReview}
                    onBackToTest={handleBackToTest}
                    onFinalSubmit={() => executeSubmission('Manual')}
                  />
                )}

                {(state.stage === 'completed' || state.stage === 'finished') &&
                  state.result && (
                    <CompletionSummary
                      stage={state.stage}
                      result={state.result}
                      language={language}
                      onFinish={handleFinish}
                      onResetForNewCandidate={handleResetForNewCandidate}
                    />
                  )}
              </>
            )}
          </main>
        </div>

        <ActivityWarningModal
          warning={
            isMonitoringActive && remainingSeconds > 0 && !isSubmitting
              ? warningPopup
              : null
          }
          language={language}
          tabSwitchCount={state.tabSwitchCount}
          rightClickCount={state.rightClickCount}
          onAcknowledge={() => setWarningPopup(null)}
        />

        <SetupGuideModal
          isOpen={setupOpen}
          onClose={() => setSetupOpen(false)}
          onUrlUpdated={() => setConfigRevision((r) => r + 1)}
        />
      </div>
    </MotionConfig>
  );
}
