import type { SanitizedQuestion, TestConfig } from '../types/assessment';

export type Language = 'en' | 'ta';

export interface Translations {
  nav: {
    brand: string;
    stepReg: string;
    stepPass: string;
    stepBrief: string;
    assessmentSummary: string;
    questionOf: (current: number, total: number) => string;
    reviewingAll: string;
    adminPortal: string;
    languageLabel: string;
  };
  registration: {
    stepTag: string;
    title: string;
    subtitle: string;
    totalQuestions: string;
    questionsCount: string;
    timeLimit: string;
    durationText: string;
    maxScore: string;
    marksText: string;
    resultDelivery: string;
    instantLogged: string;
    guideTitle: string;
    tabFormat: string;
    tabScoring: string;
    tabMonitoring: string;
    formatHeading: string;
    formatPoints: string[];
    scoringHeading: string;
    scoringPoints: string[];
    monitoringHeading: string;
    monitoringPoints: string[];
    privacyNote: string;
    formTitle: string;
    readyBadge: string;
    formSubtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    contactRequirement: string;
    submitButton: string;
    errName: string;
    errContactMissing: string;
    errEmailInvalid: string;
    errMobileInvalid: string;
  };
  passwordGate: {
    stepTag: string;
    title: string;
    editDetails: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    serverNote: string;
    openSetupGuide: string;
    backButton: string;
    verifying: string;
    verifyButton: string;
    errEmpty: string;
    errInvalid: string;
  };
  instructions: {
    stepTag: string;
    candidateLabel: string;
    totalQuestions: string;
    totalDuration: string;
    secondsUnit: string;
    totalMarks: string;
    markingScheme: string;
    markingSchemeValue: string;
    scoringTitle: string;
    scoringRule1: (marks: number) => string;
    scoringRule2: string;
    scoringRule3: string;
    scoringRule4: string;
    scoringRule5: string;
    timerTitle: string;
    timerRule1Prefix: string;
    timerRule1Suffix: string;
    timerRule2: string;
    timerRule3: string;
    monitoringTitle: string;
    monitoringBody: string;
    backButton: string;
    initializing: string;
    startTestButton: string;
  };
  quiz: {
    questionOf: (num: number, total: number) => string;
    singleChoice: string;
    clear: string;
    previous: string;
    shortcutHint: string;
    next: string;
    reviewAnswers: string;
    navigationTitle: string;
    answeredRatio: (answered: number, total: number) => string;
    currentBlue: string;
    answeredGreen: string;
    unansweredGray: string;
    tabSwitches: string;
    rightClicks: string;
    reviewSubmit: string;
  };
  review: {
    title: string;
    subtitle: string;
    answeredCount: (answered: number, total: number) => string;
    unansweredCount: (count: number) => string;
    allAnswered: string;
    filterAll: (n: number) => string;
    filterAnswered: (n: number) => string;
    filterUnanswered: (n: number) => string;
    emptyUnanswered: string;
    emptyAnswered: string;
    answeredLabel: string;
    unansweredLabel: string;
    selectedPrefix: string;
    noneSelected: string;
    modifyAnswer: string;
    answerQuestion: string;
    backToTest: string;
    submitting: string;
    finalSubmit: string;
    confirmTitle: string;
    confirmBody: (answered: number, total: number, unanswered: number) => string;
    cancel: string;
    confirmSubmit: string;
  };
  completion: {
    finishedTitle: string;
    finishedBodyPrefix: string;
    finishedBodyMiddle: string;
    finishedBodySuffix: string;
    duplicateLocked: string;
    registerAnother: string;
    completedBanner: string;
    submissionId: string;
    verifiedScore: string;
    correctAnswers: string;
    wrongAnswers: string;
    unanswered: string;
    tabSwitches: string;
    totalQuestions: string;
    timeTaken: string;
    secondsUnit: string;
    submissionType: string;
    testStatus: string;
    rightClicksLogged: string;
    submissionTimestamp: string;
    finishButton: string;
  };
  warning: {
    tabSwitchesLogged: string;
    rightClicksLogged: string;
    acknowledge: string;
    titles: Record<string, string>;
    messages: Record<string, string>;
  };
  autoSubmit: {
    submittingTitle: string;
    submittingDesc: string;
    retryTitle: string;
    retryFallback: string;
    retryButton: string;
  };
}

const TAMIL_TEST_META = {
  testTitle: 'வலை & கணினி அறிவியல் அடிப்படைத் தேர்வு',
  description:
    'முக்கிய வலை நெறிமுறைகள், JavaScript செயல்பாடு, தரவு அமைப்புகள் மற்றும் தரவுத்தளக் கருத்துகளை மதிப்பிடும் 5 பல்தேர்வு கேள்விகள் கொண்ட நேர வரம்புள்ள தேர்வு.',
};

const TAMIL_QUESTIONS_BY_ID: Record<
  number,
  { question: string; options: string[] }
> = {
  1: {
    question:
      'ஒரு கோரிக்கை வெற்றிகரமாக முடிந்து புதிய வளம் (Resource) உருவாக்கப்பட்டதைக் குறிக்கும் HTTP நிலைக் குறியீடு எது?',
    options: [
      '200 OK (சரி)',
      '201 Created (உருவாக்கப்பட்டது)',
      '204 No Content (உள்ளடக்கம் இல்லை)',
      '302 Found (கண்டுபிடிக்கப்பட்டது)',
    ],
  },
  2: {
    question:
      'தொடர்புடைய தரவுத்தளத்தில் (Relational Database), ஒரு அட்டவணையில் உள்ள ஒவ்வொரு பதிவையும் தனித்துவமாக அடையாளம் கண்டு NULL மதிப்புகளை அனுமதிக்காத SQL கட்டுப்பாடு எது?',
    options: [
      'FOREIGN KEY (அந்நியத் திறவுகோல்)',
      'INDEX (அட்டவணைச் சுட்டி)',
      'PRIMARY KEY (முதன்மைத் திறவுகோல்)',
      'CHECK (சரிபார்ப்பு)',
    ],
  },
  3: {
    question:
      'கடைசியாக உள்ளே சென்றது முதலில் வெளியே வரும் (LIFO) கொள்கையைப் பின்பற்றும் தரவு அமைப்பு (Data Structure) எது?',
    options: [
      'Queue (வரிசை)',
      'Stack (அடுக்கு)',
      'Hash Table (ஹாஷ் அட்டவணை)',
      'Binary Search Tree (இருமத் தேடல் மரம்)',
    ],
  },
  4: {
    question:
      'உலாவி சேமிப்பகத்தில் (Browser Storage), பயனர் அழிக்கும் வரை உலாவியை மூடித் திறந்த பிறகும் தரவைத் தொடர்ந்து சேமித்து வைக்கும் முறை எது?',
    options: [
      'sessionStorage (அமர்வு சேமிப்பகம்)',
      'localStorage (உள்ளூர் சேமிப்பகம்)',
      'நினைவக JavaScript மாறி (In-memory variable)',
      'History state (வரலாற்று நிலை)',
    ],
  },
  5: {
    question:
      'நன்கு பகிரப்பட்ட ஹாஷ் அட்டவணையில் (Hash Table) ஒரு திறவுகோல் (Key) மூலம் மதிப்பைத் தேடும் சராசரி நேர சிக்கல்தன்மை (Time Complexity) என்ன?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
  },
};

export function getLocalizedTestConfig(
  testConfig: TestConfig,
  language: Language
): TestConfig {
  if (language !== 'ta') return testConfig;
  return {
    ...testConfig,
    testTitle: TAMIL_TEST_META.testTitle,
    description: TAMIL_TEST_META.description,
  };
}

export function getLocalizedQuestion(
  question: SanitizedQuestion,
  language: Language
): SanitizedQuestion {
  if (language !== 'ta') return question;
  const localized = TAMIL_QUESTIONS_BY_ID[question.id] || TAMIL_QUESTIONS_BY_ID[question.number];
  if (!localized) return question;
  return {
    ...question,
    question: localized.question,
    options:
      localized.options.length === question.options.length
        ? localized.options
        : question.options,
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    nav: {
      brand: 'TEST',
      stepReg: 'Registration',
      stepPass: 'Password',
      stepBrief: 'Briefing',
      assessmentSummary: 'Assessment Summary',
      questionOf: (current, total) => `Question ${current} of ${total}`,
      reviewingAll: 'Reviewing All Questions',
      adminPortal: 'Admin Portal',
      languageLabel: 'Switch language',
    },
    registration: {
      stepTag: 'Timed Candidate Evaluation · Step 1 of 3',
      title: 'Online Assessment Portal',
      subtitle:
        'Register your candidate details to unlock password verification and review the assessment rules before the timer begins.',
      totalQuestions: 'Total Questions',
      questionsCount: '5 MCQs',
      timeLimit: 'Time Limit',
      durationText: '30 Seconds',
      maxScore: 'Maximum Score',
      marksText: '5 Marks',
      resultDelivery: 'Result Delivery',
      instantLogged: 'Instant & Logged',
      guideTitle: 'Assessment Guide',
      tabFormat: 'Format',
      tabScoring: 'Scoring',
      tabMonitoring: 'Monitoring',
      formatHeading: 'Timed Single-Question Format',
      formatPoints: [
        '5 multiple-choice questions presented one at a time.',
        'Continuous 30-second countdown across all questions and review.',
        'Selections are preserved as you move back and forth.',
      ],
      scoringHeading: 'Transparent Marking Breakdown',
      scoringPoints: [
        '1 mark awarded for every correct answer.',
        '0 marks for wrong or unanswered questions (no negative marking).',
        'Results are calculated and verified on the server upon submission.',
      ],
      monitoringHeading: 'Fair Activity Monitoring',
      monitoringPoints: [
        'Tab switches and right-click attempts trigger a warning popup.',
        'Keyboard copy and paste shortcuts remain allowed during the test.',
        'Activity logs are recorded alongside your final submission.',
      ],
      privacyNote:
        "Your responses and detectable browser activity events are synchronized directly to the administrator's private Google Sheet upon completion.",
      formTitle: 'Candidate Registration',
      readyBadge: 'Ready to proceed',
      formSubtitle:
        'Enter your full name and at least one contact method (email address or mobile number).',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'candidate@example.com',
      mobileLabel: 'Mobile Number',
      mobilePlaceholder: '+1 555 010 2030',
      contactRequirement:
        'At least one of Email Address or Mobile Number is required to identify your submission.',
      submitButton: 'Continue to Password',
      errName: 'Please enter your full name (at least 2 characters).',
      errContactMissing:
        'Please provide at least an Email Address or a Mobile Number.',
      errEmailInvalid: 'Please enter a valid email address.',
      errMobileInvalid: 'Please enter a valid mobile number (7 to 15 digits).',
    },
    passwordGate: {
      stepTag: 'Access Verification · Step 2 of 3',
      title: 'Enter Assessment Password',
      editDetails: 'Edit Details',
      passwordLabel: 'Assessment Password',
      passwordPlaceholder: 'Enter password provided by your administrator',
      serverNote:
        'Password verification is performed securely through the Google Apps Script server endpoint.',
      openSetupGuide: 'Open Setup Guide to connect Google Apps Script',
      backButton: 'Back',
      verifying: 'Verifying...',
      verifyButton: 'Verify Password',
      errEmpty: 'Please enter the assessment password.',
      errInvalid: 'Incorrect test password. Please try again.',
    },
    instructions: {
      stepTag: 'Assessment Briefing · Step 3 of 3',
      candidateLabel: 'Candidate',
      totalQuestions: 'Total Questions',
      totalDuration: 'Total Duration',
      secondsUnit: 'seconds',
      totalMarks: 'Total Marks',
      markingScheme: 'Marking Scheme',
      markingSchemeValue: '+1 Correct · 0 Wrong',
      scoringTitle: 'Scoring & Question Navigation',
      scoringRule1: (marks) => `Each correct answer awards ${marks} mark.`,
      scoringRule2: 'Wrong answers receive 0 marks (no negative marking).',
      scoringRule3: 'Unanswered questions receive 0 marks.',
      scoringRule4:
        'One question is shown at a time. Your selections are saved immediately as you navigate using Previous, Next, or the question palette.',
      scoringRule5:
        'Before final submission, you can review all 5 questions, spot unanswered items, and modify any answer.',
      timerTitle: 'Timer & Automatic Submission',
      timerRule1Prefix: 'The 30-second countdown starts immediately when you click',
      timerRule1Suffix:
        'and continues across all questions and the review screen.',
      timerRule2:
        'Refreshing or reloading the browser page will not reset the countdown timer.',
      timerRule3:
        'If the timer reaches zero, your current answers will be submitted automatically without a confirmation prompt.',
      monitoringTitle: 'Browser Activity Monitoring Notice',
      monitoringBody:
        'During the assessment, detectable browser events—including tab switches (Page Visibility), window focus loss, right-click attempts (context menu is disabled during the test), and detectable developer-tools keyboard shortcuts—trigger a warning popup and are counted, timestamped, and recorded to the assessment log alongside your submission. Copy and paste via keyboard shortcuts remain allowed. While detectable browser activity is monitored, external applications, OS-level screenshots, or system tools cannot be completely blocked by a web browser.',
      backButton: 'Back',
      initializing: 'Initializing Session...',
      startTestButton: 'START TEST',
    },
    quiz: {
      questionOf: (num, total) => `Question ${num} of ${total}`,
      singleChoice: 'Single Choice · 1 Mark',
      clear: 'Clear',
      previous: 'Previous',
      shortcutHint: 'Press 1–4 or A–D to select · ← → to switch',
      next: 'Next',
      reviewAnswers: 'Review Answers',
      navigationTitle: 'Question Navigation',
      answeredRatio: (answered, total) => `${answered}/${total} Answered`,
      currentBlue: 'Current: Solid Blue',
      answeredGreen: 'Answered: Green',
      unansweredGray: 'Unanswered: Gray',
      tabSwitches: 'Detected Tab Switches',
      rightClicks: 'Right-Click Attempts',
      reviewSubmit: 'Review & Submit',
    },
    review: {
      title: 'Review Your Answers',
      subtitle:
        'Verify all five questions before final submission. Click any question to modify your selection.',
      answeredCount: (answered, total) => `${answered} of ${total} Answered`,
      unansweredCount: (count) => `${count} Unanswered`,
      allAnswered: 'All Questions Answered',
      filterAll: (n) => `All (${n})`,
      filterAnswered: (n) => `Answered (${n})`,
      filterUnanswered: (n) => `Unanswered (${n})`,
      emptyUnanswered: 'Great — every question has an answer selected.',
      emptyAnswered: 'No questions have been answered yet.',
      answeredLabel: 'Answered',
      unansweredLabel: 'Unanswered',
      selectedPrefix: 'Selected:',
      noneSelected: 'No option selected yet',
      modifyAnswer: 'Modify Answer',
      answerQuestion: 'Answer Question',
      backToTest: 'BACK TO TEST',
      submitting: 'Submitting to Google Sheets...',
      finalSubmit: 'FINAL SUBMIT',
      confirmTitle: 'Confirm Final Submission',
      confirmBody: (answered, total, unanswered) =>
        `You have answered ${answered} of ${total} questions.${
          unanswered > 0
            ? ` ${unanswered} question${unanswered > 1 ? 's remain' : ' remains'} unanswered.`
            : ''
        } Once submitted, your answers cannot be changed.`,
      cancel: 'Cancel',
      confirmSubmit: 'Confirm & Submit',
    },
    completion: {
      finishedTitle: 'Assessment Session Finished',
      finishedBodyPrefix: 'Thank you,',
      finishedBodyMiddle: '. Your assessment record (',
      finishedBodySuffix:
        ') has been permanently saved to Google Sheets. You may now close this browser window.',
      duplicateLocked: 'Duplicate submissions for this session are locked',
      registerAnother: 'Register Another Candidate',
      completedBanner: 'TEST COMPLETED SUCCESSFULLY',
      submissionId: 'Submission ID:',
      verifiedScore: 'Verified Score',
      correctAnswers: 'Correct Answers',
      wrongAnswers: 'Wrong Answers',
      unanswered: 'Unanswered',
      tabSwitches: 'Tab Switches',
      totalQuestions: 'Total Questions',
      timeTaken: 'Time Taken',
      secondsUnit: 'seconds',
      submissionType: 'Submission Type',
      testStatus: 'Test Status',
      rightClicksLogged: 'Right-Click Attempts Logged',
      submissionTimestamp: 'Submission Timestamp',
      finishButton: 'FINISH',
    },
    warning: {
      tabSwitchesLogged: 'Tab Switches Logged',
      rightClicksLogged: 'Right-Clicks Logged',
      acknowledge: 'Acknowledge & Continue',
      titles: {
        'Tab Switch Warning': 'Tab Switch Warning',
        'Window Focus Warning': 'Window Focus Warning',
        'Right-Click Disabled': 'Right-Click Disabled',
        'Restricted Shortcut Detected': 'Restricted Shortcut Detected',
      },
      messages: {
        'Tab Switch Warning':
          'You switched away from the assessment tab. This event has been recorded to your activity log. Please stay on this tab.',
        'Window Focus Warning':
          'The assessment window lost focus. This activity has been recorded. Keep focus on the assessment window.',
        'Right-Click Disabled':
          'Right-click is disabled during the assessment and this attempt has been logged. Copy and paste via keyboard shortcuts (Ctrl+C / Ctrl+V) remain allowed.',
      },
    },
    autoSubmit: {
      submittingTitle: 'Time Expired — Submitting Assessment',
      submittingDesc:
        'Your answers and activity records are being synchronized to Google Sheets. Please do not close this tab.',
      retryTitle: 'Submission Retry Required',
      retryFallback:
        'A network interruption occurred while saving your results to Google Sheets.',
      retryButton: 'Retry Submission',
    },
  },
  ta: {
    nav: {
      brand: 'TEST',
      stepReg: 'பதிவு',
      stepPass: 'கடவுச்சொல்',
      stepBrief: 'விதிமுறைகள்',
      assessmentSummary: 'தேர்வு சுருக்கம்',
      questionOf: (current, total) => `கேள்வி ${current} / ${total}`,
      reviewingAll: 'அனைத்து கேள்விகளும் சரிபார்க்கப்படுகின்றன',
      adminPortal: 'நிர்வாக தளம்',
      languageLabel: 'மொழியை மாற்றவும்',
    },
    registration: {
      stepTag: 'நேர வரம்புள்ள தேர்வு · படி 1 / 3',
      title: 'ஆன்லைன் தேர்வு தளம்',
      subtitle:
        'கடவுச்சொல் சரிபார்ப்புக்குச் செல்லவும், தேர்வு தொடங்குவதற்கு முன் விதிகளைப் பார்க்கவும் உங்கள் விவரங்களைப் பதிவு செய்யவும்.',
      totalQuestions: 'மொத்த கேள்விகள்',
      questionsCount: '5 கேள்விகள்',
      timeLimit: 'நேர வரம்பு',
      durationText: '30 வினாடிகள்',
      maxScore: 'மொத்த மதிப்பெண்கள்',
      marksText: '5 மதிப்பெண்கள்',
      resultDelivery: 'முடிவு அறிவிப்பு',
      instantLogged: 'உடனடி & பதிவு',
      guideTitle: 'தேர்வு வழிகாட்டி',
      tabFormat: 'வடிவம்',
      tabScoring: 'மதிப்பெண்',
      tabMonitoring: 'கண்காணிப்பு',
      formatHeading: 'ஒரு கேள்வி நேர முறை',
      formatPoints: [
        'ஒவ்வொரு நேரத்திலும் ஒரு கேள்வி என 5 பல்தேர்வு கேள்விகள் வழங்கப்படும்.',
        'அனைத்து கேள்விகளுக்கும் சரிபார்ப்புக்கும் சேர்த்து 30 வினாடிகள் தொடர் நேரம்.',
        'முன்னும் பின்னும் செல்லும்போது உங்கள் பதில்கள் பாதுகாக்கப்படும்.',
      ],
      scoringHeading: 'தெளிவான மதிப்பெண் விவரம்',
      scoringPoints: [
        'ஒவ்வொரு சரியான பதிலுக்கும் 1 மதிப்பெண் வழங்கப்படும்.',
        'தவறான அல்லது பதிலளிக்காத கேள்விகளுக்கு 0 மதிப்பெண் (எதிர்மறை மதிப்பெண் இல்லை).',
        'சமர்ப்பித்தவுடன் சேவையகத்தில் மதிப்பெண்கள் கணக்கிடப்படும்.',
      ],
      monitoringHeading: 'நியாயமான செயல்பாட்டு கண்காணிப்பு',
      monitoringPoints: [
        'தாவல் மாற்றம் மற்றும் வலது கிளிக் முயற்சிகளுக்கு எச்சரிக்கை தோன்றும்.',
        'தேர்வின் போது விசைப்பலகை நகல்-ஒட்டு (Copy/Paste) அனுமதிக்கப்படும்.',
        'செயல்பாட்டு பதிவுகள் உங்கள் இறுதித் தேர்வுடன் சேமிக்கப்படும்.',
      ],
      privacyNote:
        'உங்கள் பதில்களும் கண்டறியப்பட்ட உலாவி செயல்பாடுகளும் தேர்வு முடிந்ததும் நிர்வாகியின் தனிப்பட்ட Google Sheet-இல் நேரடியாகப் பதிவு செய்யப்படும்.',
      formTitle: 'விண்ணப்பதாரர் பதிவு',
      readyBadge: 'தொடரத் தயார்',
      formSubtitle:
        'உங்கள் முழுப் பெயரையும், மின்னஞ்சல் அல்லது கைபேசி எண்ணில் குறைந்தது ஒன்றையும் உள்ளிடவும்.',
      fullNameLabel: 'முழுப் பெயர்',
      fullNamePlaceholder: 'உங்கள் முழுப் பெயரை உள்ளிடவும்',
      emailLabel: 'மின்னஞ்சல் முகவரி',
      emailPlaceholder: 'candidate@example.com',
      mobileLabel: 'கைபேசி எண்',
      mobilePlaceholder: '+91 98765 43210',
      contactRequirement:
        'உங்கள் தேர்வை அடையாளம் காண மின்னஞ்சல் அல்லது கைபேசி எண் அவசியம்.',
      submitButton: 'கடவுச்சொல்லுக்குச் செல்லவும்',
      errName: 'உங்கள் முழுப் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துகள்).',
      errContactMissing:
        'மின்னஞ்சல் முகவரி அல்லது கைபேசி எண்ணில் ஒன்றையாவது வழங்கவும்.',
      errEmailInvalid: 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
      errMobileInvalid:
        'சரியான கைபேசி எண்ணை உள்ளிடவும் (7 முதல் 15 இலக்கங்கள்).',
    },
    passwordGate: {
      stepTag: 'அணுகல் சரிபார்ப்பு · படி 2 / 3',
      title: 'தேர்வு கடவுச்சொல்லை உள்ளிடவும்',
      editDetails: 'விவரங்களைத் திருத்து',
      passwordLabel: 'தேர்வு கடவுச்சொல்',
      passwordPlaceholder: 'நிர்வாகி வழங்கிய கடவுச்சொல்லை உள்ளிடவும்',
      serverNote:
        'கடவுச்சொல் சரிபார்ப்பு Google Apps Script சேவையகம் மூலம் பாதுகாப்பாக நடைபெறுகிறது.',
      openSetupGuide: 'Google Apps Script இணைப்பு வழிகாட்டியைத் திறக்கவும்',
      backButton: 'பின்செல்',
      verifying: 'சரிபார்க்கிறது...',
      verifyButton: 'கடவுச்சொல்லைச் சரிபார்',
      errEmpty: 'தேர்வு கடவுச்சொல்லை உள்ளிடவும்.',
      errInvalid: 'தவறான தேர்வு கடவுச்சொல். மீண்டும் முயற்சிக்கவும்.',
    },
    instructions: {
      stepTag: 'தேர்வு அறிவுறுத்தல்கள் · படி 3 / 3',
      candidateLabel: 'விண்ணப்பதாரர்',
      totalQuestions: 'மொத்த கேள்விகள்',
      totalDuration: 'மொத்த நேரம்',
      secondsUnit: 'வினாடிகள்',
      totalMarks: 'மொத்த மதிப்பெண்',
      markingScheme: 'மதிப்பெண் முறை',
      markingSchemeValue: '+1 சரி · 0 தவறு',
      scoringTitle: 'மதிப்பெண் & கேள்வி வழிசெலுத்தல்',
      scoringRule1: (marks) => `ஒவ்வொரு சரியான பதிலுக்கும் ${marks} மதிப்பெண்.`,
      scoringRule2: 'தவறான பதில்களுக்கு 0 மதிப்பெண் (எதிர்மறை மதிப்பெண் இல்லை).',
      scoringRule3: 'பதிலளிக்காத கேள்விகளுக்கு 0 மதிப்பெண்.',
      scoringRule4:
        'ஒரு நேரத்தில் ஒரு கேள்வி மட்டுமே காட்டப்படும். முந்தைய, அடுத்த அல்லது கேள்வி எண் பொத்தான்களைப் பயன்படுத்தும்போது பதில்கள் உடனடியாக சேமிக்கப்படும்.',
      scoringRule5:
        'இறுதிச் சமர்ப்பிப்புக்கு முன் அனைத்து 5 கேள்விகளையும் சரிபார்த்து மாற்றலாம்.',
      timerTitle: 'நேரக்கணிப்பு & தானியங்கி சமர்ப்பிப்பு',
      timerRule1Prefix: 'நீங்கள்',
      timerRule1Suffix:
        'பொத்தானை அழுத்தியவுடன் 30 வினாடி நேரக்கணிப்பு தொடங்கி அனைத்து கேள்விகளுக்கும் சரிபார்ப்புக்கும் தொடரும்.',
      timerRule2: 'பக்கத்தை மீண்டும் ஏற்றினாலும் (Refresh) நேரக்கணிப்பு மீட்டமைக்கப்படாது.',
      timerRule3:
        'நேரம் பூஜ்ஜியத்தை அடைந்தால், உறுதிப்படுத்தல் இன்றி உங்கள் பதில்கள் தானாக சமர்ப்பிக்கப்படும்.',
      monitoringTitle: 'உலாவி செயல்பாட்டு கண்காணிப்பு அறிவிப்பு',
      monitoringBody:
        'தேர்வின் போது, தாவல் மாற்றம் (Tab Switch), சாளர கவனம் இழப்பு, வலது கிளிக் முயற்சி (வலது கிளிக் மெனு முடக்கப்பட்டுள்ளது), மற்றும் Developer Tools குறுக்குவழி முயற்சிகள் எச்சரிக்கை காட்டி நேரம் மற்றும் எண்ணிக்கையுடன் பதிவு செய்யப்படும். விசைப்பலகை நகல்-ஒட்டு (Copy/Paste) அனுமதிக்கப்படும். வெளிப்புற செயலிகள் அல்லது OS திரைப்பிடிப்புகளை உலாவியால் முழுமையாகத் தடுக்க முடியாது.',
      backButton: 'பின்செல்',
      initializing: 'அமர்வைத் தொடங்குகிறது...',
      startTestButton: 'தேர்வைத் தொடங்கு',
    },
    quiz: {
      questionOf: (num, total) => `கேள்வி ${num} / ${total}`,
      singleChoice: 'ஒற்றைத் தேர்வு · 1 மதிப்பெண்',
      clear: 'அழி',
      previous: 'முந்தையது',
      shortcutHint: 'தேர்வுக்கு 1–4 அல்லது A–D · நகர ← →',
      next: 'அடுத்தது',
      reviewAnswers: 'பதில்களைச் சரிபார்',
      navigationTitle: 'கேள்வி வழிசெலுத்தல்',
      answeredRatio: (answered, total) => `${answered}/${total} பதிலளித்தது`,
      currentBlue: 'தற்போதையது: நீலம்',
      answeredGreen: 'பதிலளித்தது: பச்சை',
      unansweredGray: 'பதிலளிக்காதது: சாம்பல்',
      tabSwitches: 'தாவல் மாற்றங்கள்',
      rightClicks: 'வலது கிளிக் முயற்சிகள்',
      reviewSubmit: 'சரிபார்த்து சமர்ப்பி',
    },
    review: {
      title: 'உங்கள் பதில்களைச் சரிபார்க்கவும்',
      subtitle:
        'இறுதிச் சமர்ப்பிப்புக்கு முன் ஐந்து கேள்விகளையும் சரிபார்க்கவும். மாற்ற விரும்பும் கேள்வியைக் கிளிக் செய்யவும்.',
      answeredCount: (answered, total) => `${answered} / ${total} பதிலளித்தது`,
      unansweredCount: (count) => `${count} பதிலளிக்கவில்லை`,
      allAnswered: 'அனைத்து கேள்விகளுக்கும் பதிலளிக்கப்பட்டது',
      filterAll: (n) => `அனைத்தும் (${n})`,
      filterAnswered: (n) => `பதிலளித்தவை (${n})`,
      filterUnanswered: (n) => `பதிலளிக்காதவை (${n})`,
      emptyUnanswered:
        'சிறப்பு — அனைத்து கேள்விகளுக்கும் பதில் தேர்ந்தெடுக்கப்பட்டுள்ளது.',
      emptyAnswered: 'இன்னும் எந்தக் கேள்விக்கும் பதிலளிக்கவில்லை.',
      answeredLabel: 'பதிலளித்தது',
      unansweredLabel: 'பதிலளிக்கவில்லை',
      selectedPrefix: 'தேர்ந்தெடுத்தது:',
      noneSelected: 'இன்னும் பதில் தேர்ந்தெடுக்கப்படவில்லை',
      modifyAnswer: 'பதிலை மாற்று',
      answerQuestion: 'பதிலளிக்கவும்',
      backToTest: 'தேர்வுக்குத் திரும்பு',
      submitting: 'Google Sheets-இல் சமர்ப்பிக்கிறது...',
      finalSubmit: 'இறுதிச் சமர்ப்பிப்பு',
      confirmTitle: 'இறுதிச் சமர்ப்பிப்பை உறுதிப்படுத்து',
      confirmBody: (answered, total, unanswered) =>
        `நீங்கள் ${total} கேள்விகளில் ${answered} கேள்விகளுக்குப் பதிலளித்துள்ளீர்கள்.${
          unanswered > 0 ? ` ${unanswered} கேள்விகளுக்குப் பதிலளிக்கவில்லை.` : ''
        } சமர்ப்பித்த பிறகு பதில்களை மாற்ற முடியாது.`,
      cancel: 'ரத்து செய்',
      confirmSubmit: 'உறுதிசெய்து சமர்ப்பி',
    },
    completion: {
      finishedTitle: 'தேர்வு அமர்வு முடிந்தது',
      finishedBodyPrefix: 'நன்றி,',
      finishedBodyMiddle: '. உங்கள் தேர்வு பதிவு (',
      finishedBodySuffix:
        ') Google Sheets-இல் நிரந்தரமாக சேமிக்கப்பட்டுள்ளது. இப்போது இந்த உலாவி சாளரத்தை மூடலாம்.',
      duplicateLocked: 'இந்த அமர்விற்கான இரட்டை சமர்ப்பிப்பு பூட்டப்பட்டுள்ளது',
      registerAnother: 'மற்றொரு விண்ணப்பதாரரைப் பதிவு செய்',
      completedBanner: 'தேர்வு வெற்றிகரமாக முடிந்தது',
      submissionId: 'சமர்ப்பிப்பு எண்:',
      verifiedScore: 'சரிபார்க்கப்பட்ட மதிப்பெண்',
      correctAnswers: 'சரியான பதில்கள்',
      wrongAnswers: 'தவறான பதில்கள்',
      unanswered: 'பதிலளிக்காதவை',
      tabSwitches: 'தாவல் மாற்றங்கள்',
      totalQuestions: 'மொத்த கேள்விகள்',
      timeTaken: 'எடுத்த நேரம்',
      secondsUnit: 'வினாடிகள்',
      submissionType: 'சமர்ப்பிப்பு வகை',
      testStatus: 'தேர்வு நிலை',
      rightClicksLogged: 'பதிவான வலது கிளிக்குகள்',
      submissionTimestamp: 'சமர்ப்பிப்பு நேரம்',
      finishButton: 'முடி',
    },
    warning: {
      tabSwitchesLogged: 'பதிவான தாவல் மாற்றங்கள்',
      rightClicksLogged: 'பதிவான வலது கிளிக்குகள்',
      acknowledge: 'ஏற்றுத் தொடரவும்',
      titles: {
        'Tab Switch Warning': 'தாவல் மாற்ற எச்சரிக்கை',
        'Window Focus Warning': 'சாளர கவனம் இழப்பு எச்சரிக்கை',
        'Right-Click Disabled': 'வலது கிளிக் முடக்கப்பட்டுள்ளது',
        'Restricted Shortcut Detected': 'தடைசெய்யப்பட்ட குறுக்குவழி கண்டறியப்பட்டது',
      },
      messages: {
        'Tab Switch Warning':
          'நீங்கள் தேர்வுத் தாவலை விட்டு வெளியேறினீர்கள். இந்த நிகழ்வு உங்கள் செயல்பாட்டுப் பதிவில் சேர்க்கப்பட்டுள்ளது. தயவுசெய்து இதே தாவலில் இருக்கவும்.',
        'Window Focus Warning':
          'தேர்வுச் சாளரத்தின் கவனம் இழக்கப்பட்டது. இந்தச் செயல்பாடு பதிவு செய்யப்பட்டுள்ளது. தேர்வுச் சாளரத்திலேயே கவனம் செலுத்தவும்.',
        'Right-Click Disabled':
          'தேர்வின் போது வலது கிளிக் முடக்கப்பட்டுள்ளது மற்றும் இந்த முயற்சி பதிவு செய்யப்பட்டது. விசைப்பலகை மூலம் Copy/Paste (Ctrl+C / Ctrl+V) அனுமதிக்கப்படுகிறது.',
      },
    },
    autoSubmit: {
      submittingTitle: 'நேரம் முடிந்தது — தேர்வு சமர்ப்பிக்கப்படுகிறது',
      submittingDesc:
        'உங்கள் பதில்களும் செயல்பாட்டுப் பதிவுகளும் Google Sheets-க்கு அனுப்பப்படுகின்றன. இந்தத் தாவலை மூட வேண்டாம்.',
      retryTitle: 'மீண்டும் சமர்ப்பிக்க வேண்டும்',
      retryFallback:
        'Google Sheets-இல் முடிவுகளைச் சேமிக்கும்போது இணையத் தடை ஏற்பட்டது.',
      retryButton: 'மீண்டும் சமர்ப்பி',
    },
  },
};
