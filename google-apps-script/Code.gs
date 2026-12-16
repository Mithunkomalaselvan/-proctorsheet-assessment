/**
 * ============================================================================
 * ProctorSheet Assessment — Google Apps Script Web App Backend
 * ============================================================================
 * Architecture:
 * - Google Sheets is the sole database (no external backend server).
 * - Candidate test password, admin password, and answer key remain strictly
 *   inside Google Apps Script.
 * - Candidates never receive direct access to the Google Spreadsheet or admin
 *   endpoints.
 * - Admin endpoints require a server-issued, expiring session token.
 *
 * Updating Existing Deployment (Preserves Existing Spreadsheet & Data):
 * 1. Open your existing Google Apps Script project at https://script.google.com.
 * 2. Replace Code.gs with this updated script and save (Ctrl+S / Cmd+S).
 * 3. (Optional) Set ADMIN_PASSWORD in Project Settings -> Script Properties
 *    (or run `updateAdminPassword` after editing DEFAULT_ADMIN_PASSWORD below).
 * 4. Click Deploy -> Manage deployments -> Edit (pencil icon) -> Version:
 *    "New version" -> Deploy.
 *    This keeps your exact existing Web App URL and existing Google Spreadsheet!
 * ============================================================================
 */

var CONFIG = {
  SPREADSHEET_NAME: 'Timed Quiz Assessment Database',
  DEFAULT_PASSWORD: 'QUIZ2026', // Candidate test password fallback (stored in Script Property 'ASSESSMENT_PASSWORD')
  DEFAULT_ADMIN_PASSWORD: '1234', // Admin password fallback (stored in Script Property 'ADMIN_PASSWORD')
  ADMIN_SESSION_TTL_SECONDS: 3600, // 1 hour session expiry
  TABS: {
    RESULTS: 'Candidate Results',
    ANSWERS: 'Candidate Answers',
    LOGS: 'Activity Logs'
  }
};

var TEST_CONFIG = {
  testTitle: 'Web & Computer Science Fundamentals Assessment',
  description:
    'A timed 5-question multiple-choice assessment evaluating core web protocols, JavaScript behavior, data structures, and database concepts.',
  totalQuestions: 5,
  durationSeconds: 30,
  totalMarks: 5,
  marksPerCorrect: 1
};

/**
 * Server-side Question Bank & Answer Key.
 * `correctIndex` is NEVER sent to candidate endpoints.
 */
var QUESTIONS_BANK = [
  {
    id: 1,
    number: 1,
    question: 'Which HTTP status code indicates that a request succeeded and a new resource was created?',
    options: ['200 OK', '201 Created', '204 No Content', '302 Found'],
    correctIndex: 1
  },
  {
    id: 2,
    number: 2,
    question: 'In a relational database, which SQL constraint uniquely identifies each record in a table and cannot contain NULL values?',
    options: ['FOREIGN KEY', 'INDEX', 'PRIMARY KEY', 'CHECK'],
    correctIndex: 2
  },
  {
    id: 3,
    number: 3,
    question: 'Which data structure follows the Last-In, First-Out (LIFO) principle?',
    options: ['Queue', 'Stack', 'Hash Table', 'Binary Search Tree'],
    correctIndex: 1
  },
  {
    id: 4,
    number: 4,
    question: 'In browser storage, which mechanism persists data across browser restarts until explicitly cleared?',
    options: ['sessionStorage', 'localStorage', 'In-memory JavaScript variable', 'History state'],
    correctIndex: 1
  },
  {
    id: 5,
    number: 5,
    question: 'What is the average time complexity of looking up a value by key in a well-distributed hash table?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 0
  }
];

/**
 * Initializes spreadsheet tabs and passwords if not already configured.
 * Safe to run on an existing spreadsheet — never overwrites existing records.
 */
function setupSpreadsheet() {
  var ss = getOrCreateSpreadsheet_();
  var props = PropertiesService.getScriptProperties();

  if (!props.getProperty('ASSESSMENT_PASSWORD')) {
    props.setProperty('ASSESSMENT_PASSWORD', CONFIG.DEFAULT_PASSWORD);
  }
  if (!props.getProperty('ADMIN_PASSWORD')) {
    props.setProperty('ADMIN_PASSWORD', CONFIG.DEFAULT_ADMIN_PASSWORD);
  }

  Logger.log('====================================================');
  Logger.log('Setup complete!');
  Logger.log('Spreadsheet Name: ' + ss.getName());
  Logger.log('Spreadsheet URL: ' + ss.getUrl());
  Logger.log('Spreadsheet ID: ' + ss.getId());
  Logger.log('Assessment Password configured: ' + (props.getProperty('ASSESSMENT_PASSWORD') ? 'Yes' : 'No'));
  Logger.log('Admin Password configured: ' + (props.getProperty('ADMIN_PASSWORD') ? 'Yes' : 'No'));
  Logger.log('====================================================');

  return {
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    tabs: [CONFIG.TABS.RESULTS, CONFIG.TABS.ANSWERS, CONFIG.TABS.LOGS]
  };
}

/**
 * Helper to update the candidate assessment password from the Apps Script editor.
 */
function updateAssessmentPassword() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('ASSESSMENT_PASSWORD', CONFIG.DEFAULT_PASSWORD);
  Logger.log('Updated ASSESSMENT_PASSWORD in Script Properties.');
}

/**
 * Helper to update the admin dashboard password from the Apps Script editor.
 */
function updateAdminPassword() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('ADMIN_PASSWORD', CONFIG.DEFAULT_ADMIN_PASSWORD);
  Logger.log('Updated ADMIN_PASSWORD in Script Properties.');
}

/**
 * HTTP GET handler — lightweight health endpoint (exposes no sensitive data).
 */
function doGet(e) {
  return jsonResponse_({
    ok: true,
    service: 'ProctorSheet Assessment Web App',
    testTitle: TEST_CONFIG.testTitle,
    timestamp: new Date().toISOString()
  });
}

/**
 * HTTP POST handler — routes candidate and protected admin actions using
 * text/plain JSON payloads (CORS simple request compatible with Apps Script).
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Empty request payload.' });
    }

    var payload = JSON.parse(e.postData.contents);
    var action = payload && payload.action ? String(payload.action) : '';

    switch (action) {
      // Candidate Portal Actions (Preserved)
      case 'verifyPassword':
        return jsonResponse_(handleVerifyPassword_(payload));
      case 'startTest':
        return jsonResponse_(handleStartTest_(payload));
      case 'submitTest':
        return jsonResponse_(handleSubmitTest_(payload));
      case 'checkSession':
        return jsonResponse_(handleCheckSession_(payload));

      // Admin Portal Actions (Password-Protected + Expiring Session Token)
      case 'adminLogin':
        return jsonResponse_(handleAdminLogin_(payload));
      case 'verifyAdminSession':
        return jsonResponse_(handleVerifyAdminSession_(payload));
      case 'adminLogout':
        return jsonResponse_(handleAdminLogout_(payload));
      case 'getAdminDashboardData':
        return jsonResponse_(handleGetAdminDashboardData_(payload));
      case 'updateAdminPasswords':
        return jsonResponse_(handleUpdateAdminPasswords_(payload));

      default:
        return jsonResponse_({ ok: false, error: 'Unsupported action: ' + action });
    }
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: 'Server error processing request: ' + (err && err.message ? err.message : String(err))
    });
  }
}

/* ============================================================================
 * Candidate Portal Handlers (Preserved Intact)
 * ============================================================================ */

function handleVerifyPassword_(payload) {
  var candidateCheck = validateCandidate_(payload);
  if (!candidateCheck.valid) {
    return { ok: false, error: candidateCheck.error };
  }

  if (!isPasswordValid_(payload.password)) {
    return {
      ok: false,
      error: 'Incorrect test password. Please verify the password with your test administrator.'
    };
  }

  return {
    ok: true,
    testConfig: TEST_CONFIG
  };
}

function handleStartTest_(payload) {
  var candidateCheck = validateCandidate_(payload);
  if (!candidateCheck.valid) {
    return { ok: false, error: candidateCheck.error };
  }

  if (!isPasswordValid_(payload.password)) {
    return { ok: false, error: 'Invalid test password. Access denied.' };
  }

  getOrCreateSpreadsheet_();

  var nowMs = Date.now();
  var startTimeIso = new Date(nowMs).toISOString();
  var deadlineMs = nowMs + TEST_CONFIG.durationSeconds * 1000;
  var submissionId =
    'SUB-' +
    Utilities.formatDate(new Date(nowMs), 'UTC', 'yyyyMMddHHmmss') +
    '-' +
    Utilities.getUuid().slice(0, 6).toUpperCase();

  var session = {
    submissionId: submissionId,
    candidateName: candidateCheck.candidateName,
    email: candidateCheck.email,
    mobileNumber: candidateCheck.mobileNumber,
    startTimeMs: nowMs,
    startTimeIso: startTimeIso,
    deadlineMs: deadlineMs,
    submitted: false
  };

  saveSession_(session);

  return {
    ok: true,
    submissionId: submissionId,
    startTimeIso: startTimeIso,
    serverNowMs: nowMs,
    deadlineMs: deadlineMs,
    durationSeconds: TEST_CONFIG.durationSeconds,
    testConfig: TEST_CONFIG,
    questions: getSanitizedQuestions_()
  };
}

function handleCheckSession_(payload) {
  var submissionId = payload && payload.submissionId ? String(payload.submissionId).trim() : '';
  if (!submissionId) {
    return { ok: false, error: 'Missing submissionId.' };
  }

  var ss = getOrCreateSpreadsheet_();
  var alreadyInSheet = isSubmissionInResultsSheet_(ss, submissionId);
  var session = loadSession_(submissionId);
  var nowMs = Date.now();

  return {
    ok: true,
    submissionId: submissionId,
    alreadySubmitted: alreadyInSheet || (session ? Boolean(session.submitted) : false),
    isExpired: session ? nowMs > session.deadlineMs : false,
    remainingSeconds: session ? Math.max(0, Math.ceil((session.deadlineMs - nowMs) / 1000)) : 0
  };
}

function handleSubmitTest_(payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    var submissionId = payload && payload.submissionId ? String(payload.submissionId).trim() : '';
    if (!submissionId) {
      return { ok: false, error: 'Missing Submission ID.' };
    }

    var ss = getOrCreateSpreadsheet_();

    if (isSubmissionInResultsSheet_(ss, submissionId)) {
      return {
        ok: false,
        duplicate: true,
        error: 'This assessment has already been submitted. Duplicate submissions are not permitted.'
      };
    }

    var session = loadSession_(submissionId);
    if (session && session.submitted) {
      return {
        ok: false,
        duplicate: true,
        error: 'This assessment has already been submitted.'
      };
    }

    var candidateName = session
      ? session.candidateName
      : sanitizeText_(payload.candidateName, 120);
    var email = session ? session.email : sanitizeText_(payload.email, 160);
    var mobileNumber = session
      ? session.mobileNumber
      : sanitizeText_(payload.mobileNumber, 40);

    if (!candidateName) {
      return { ok: false, error: 'Candidate name is required.' };
    }

    var nowMs = Date.now();
    var submissionTimeIso = new Date(nowMs).toISOString();
    var startTimeMs = session ? session.startTimeMs : nowMs - TEST_CONFIG.durationSeconds * 1000;
    var startTimeIso = session ? session.startTimeIso : new Date(startTimeMs).toISOString();
    var deadlineMs = session ? session.deadlineMs : nowMs;

    var serverExpired = nowMs > deadlineMs + 4000;
    var requestedType = payload.submissionType === 'Automatic' ? 'Automatic' : 'Manual';
    var finalSubmissionType = serverExpired || requestedType === 'Automatic' ? 'Automatic' : 'Manual';
    var testStatus =
      finalSubmissionType === 'Automatic' ? 'Expired (Auto-Submitted)' : 'Completed';

    var rawElapsedSeconds = Math.round((nowMs - startTimeMs) / 1000);
    var timeTakenSeconds = Math.min(
      TEST_CONFIG.durationSeconds,
      Math.max(0, rawElapsedSeconds)
    );

    var clientAnswers = payload && typeof payload.answers === 'object' && payload.answers !== null
      ? payload.answers
      : {};

    var correctCount = 0;
    var wrongCount = 0;
    var unansweredCount = 0;
    var totalMarks = 0;
    var answerRows = [];

    for (var i = 0; i < QUESTIONS_BANK.length; i++) {
      var q = QUESTIONS_BANK[i];
      var rawChoice = clientAnswers[String(q.id)];
      var hasValidChoice =
        rawChoice !== null &&
        rawChoice !== undefined &&
        rawChoice !== '' &&
        !isNaN(Number(rawChoice)) &&
        Number(rawChoice) >= 0 &&
        Number(rawChoice) < q.options.length;

      var selectedIndex = hasValidChoice ? Math.floor(Number(rawChoice)) : -1;
      var selectedAnswerText =
        selectedIndex >= 0 ? q.options[selectedIndex] : 'Unanswered';
      var correctAnswerText = q.options[q.correctIndex];

      var isCorrectLabel = 'Unanswered';
      var marksObtained = 0;

      if (selectedIndex === -1) {
        unansweredCount++;
        isCorrectLabel = 'Unanswered';
      } else if (selectedIndex === q.correctIndex) {
        correctCount++;
        marksObtained = TEST_CONFIG.marksPerCorrect;
        totalMarks += marksObtained;
        isCorrectLabel = 'Yes';
      } else {
        wrongCount++;
        isCorrectLabel = 'No';
      }

      answerRows.push([
        submissionId,
        candidateName,
        q.number,
        q.question,
        selectedAnswerText,
        correctAnswerText,
        isCorrectLabel,
        marksObtained
      ]);
    }

    var percentageValue = Math.round((totalMarks / TEST_CONFIG.totalMarks) * 100);
    var percentageLabel = percentageValue + '%';

    var rawLogs = Array.isArray(payload.activityLogs) ? payload.activityLogs : [];
    var tabSwitchCountFromLogs = 0;
    var rightClickCountFromLogs = 0;
    var logRows = [];

    for (var j = 0; j < rawLogs.length; j++) {
      var ev = rawLogs[j] || {};
      var evType = sanitizeText_(ev.eventType, 60) || 'ACTIVITY';
      var evTimestamp = sanitizeText_(ev.timestamp, 60) || submissionTimeIso;
      var evDesc = sanitizeText_(ev.description, 300) || '';
      var evId =
        sanitizeText_(ev.id, 60) ||
        'EVT-' + Utilities.getUuid().slice(0, 8).toUpperCase();

      if (evType === 'TAB_SWITCH') {
        tabSwitchCountFromLogs++;
      } else if (evType === 'RIGHT_CLICK_ATTEMPT') {
        rightClickCountFromLogs++;
      }

      logRows.push([
        evId,
        submissionId,
        candidateName,
        evType,
        evTimestamp,
        evDesc
      ]);
    }

    logRows.push([
      'EVT-' + Utilities.getUuid().slice(0, 8).toUpperCase(),
      submissionId,
      candidateName,
      'TEST_SUBMITTED',
      submissionTimeIso,
      'Assessment submitted (' + finalSubmissionType + ', Status: ' + testStatus + ')'
    ]);

    var tabSwitchCount = Math.max(
      tabSwitchCountFromLogs,
      parseInt(payload.tabSwitchCount, 10) || 0
    );
    var rightClickCount = Math.max(
      rightClickCountFromLogs,
      parseInt(payload.rightClickCount, 10) || 0
    );

    var resultsSheet = ss.getSheetByName(CONFIG.TABS.RESULTS);
    resultsSheet.appendRow([
      submissionId,
      candidateName,
      email || '-',
      mobileNumber || '-',
      TEST_CONFIG.testTitle,
      startTimeIso,
      submissionTimeIso,
      timeTakenSeconds + 's',
      TEST_CONFIG.totalQuestions,
      correctCount,
      wrongCount,
      unansweredCount,
      totalMarks,
      percentageLabel,
      tabSwitchCount,
      rightClickCount,
      finalSubmissionType,
      testStatus
    ]);

    if (answerRows.length > 0) {
      var answersSheet = ss.getSheetByName(CONFIG.TABS.ANSWERS);
      var answersStartRow = answersSheet.getLastRow() + 1;
      answersSheet
        .getRange(answersStartRow, 1, answerRows.length, answerRows[0].length)
        .setValues(answerRows);
    }

    if (logRows.length > 0) {
      var logsSheet = ss.getSheetByName(CONFIG.TABS.LOGS);
      var logsStartRow = logsSheet.getLastRow() + 1;
      logsSheet
        .getRange(logsStartRow, 1, logRows.length, logRows[0].length)
        .setValues(logRows);
    }

    if (session) {
      session.submitted = true;
      session.submissionTimeIso = submissionTimeIso;
      CacheService.getScriptCache().put(
        'SESSION_' + submissionId,
        JSON.stringify(session),
        21600
      );
    }
    PropertiesService.getScriptProperties().deleteProperty('SESSION_' + submissionId);

    return {
      ok: true,
      result: {
        submissionId: submissionId,
        testTitle: TEST_CONFIG.testTitle,
        candidateName: candidateName,
        email: email,
        mobileNumber: mobileNumber,
        totalQuestions: TEST_CONFIG.totalQuestions,
        correctAnswers: correctCount,
        wrongAnswers: wrongCount,
        unansweredQuestions: unansweredCount,
        totalMarks: totalMarks,
        maxMarks: TEST_CONFIG.totalMarks,
        percentage: percentageValue,
        timeTakenSeconds: timeTakenSeconds,
        tabSwitchCount: tabSwitchCount,
        rightClickCount: rightClickCount,
        submissionTimeIso: submissionTimeIso,
        submissionType: finalSubmissionType,
        testStatus: testStatus
      }
    };
  } finally {
    lock.releaseLock();
  }
}

/* ============================================================================
 * Admin Portal Handlers (Password-Protected + Expiring Session Tokens)
 * ============================================================================ */

function handleAdminLogin_(payload) {
  var password =
    payload && payload.password !== null && payload.password !== undefined
      ? String(payload.password)
      : '';

  if (!password) {
    return { ok: false, error: 'Please enter the administrator password.' };
  }

  if (!isAdminPasswordValid_(password)) {
    return {
      ok: false,
      error: 'Incorrect administrator password. Access denied.'
    };
  }

  var nowMs = Date.now();
  var expiresAtMs = nowMs + CONFIG.ADMIN_SESSION_TTL_SECONDS * 1000;
  var rawToken = 'ADM-' + Utilities.getUuid() + '-' + Utilities.getUuid();
  var tokenKey = getAdminSessionCacheKey_(rawToken);

  var sessionObj = {
    createdAtMs: nowMs,
    expiresAtMs: expiresAtMs
  };

  CacheService.getScriptCache().put(
    tokenKey,
    JSON.stringify(sessionObj),
    CONFIG.ADMIN_SESSION_TTL_SECONDS
  );

  return {
    ok: true,
    token: rawToken,
    expiresAtIso: new Date(expiresAtMs).toISOString(),
    ttlSeconds: CONFIG.ADMIN_SESSION_TTL_SECONDS
  };
}

function handleVerifyAdminSession_(payload) {
  var check = verifyAdminToken_(payload && payload.adminToken);
  if (!check.valid) {
    return {
      ok: false,
      unauthorized: true,
      error: check.error
    };
  }
  return {
    ok: true,
    expiresAtIso: new Date(check.session.expiresAtMs).toISOString()
  };
}

function handleAdminLogout_(payload) {
  var token = payload && payload.adminToken ? String(payload.adminToken).trim() : '';
  if (token) {
    CacheService.getScriptCache().remove(getAdminSessionCacheKey_(token));
  }
  return { ok: true };
}

/**
 * Protected Read-Only Admin Endpoint:
 * Reads actual data from the existing Google Spreadsheet without altering or
 * duplicating any existing tabs or records.
 */
function handleGetAdminDashboardData_(payload) {
  var authCheck = verifyAdminToken_(payload && payload.adminToken);
  if (!authCheck.valid) {
    return {
      ok: false,
      unauthorized: true,
      error: authCheck.error
    };
  }

  var ss = getExistingSpreadsheetOnly_();
  if (!ss) {
    return {
      ok: true,
      syncedAtIso: new Date().toISOString(),
      expiresAtIso: new Date(authCheck.session.expiresAtMs).toISOString(),
      spreadsheetName: CONFIG.SPREADSHEET_NAME,
      tabsFound: [],
      results: [],
      answers: [],
      activityLogs: [],
      questionBank: QUESTIONS_BANK.slice()
    };
  }

  var resultsSheet = ss.getSheetByName(CONFIG.TABS.RESULTS);
  var answersSheet = ss.getSheetByName(CONFIG.TABS.ANSWERS);
  var logsSheet = ss.getSheetByName(CONFIG.TABS.LOGS);

  var tabsFound = [];
  if (resultsSheet) tabsFound.push(CONFIG.TABS.RESULTS);
  if (answersSheet) tabsFound.push(CONFIG.TABS.ANSWERS);
  if (logsSheet) tabsFound.push(CONFIG.TABS.LOGS);

  var results = mapCandidateResultsRows_(readSheetRecords_(resultsSheet));
  var answers = mapCandidateAnswerRows_(readSheetRecords_(answersSheet));
  var activityLogs = mapActivityLogRows_(readSheetRecords_(logsSheet));

  return {
    ok: true,
    syncedAtIso: new Date().toISOString(),
    expiresAtIso: new Date(authCheck.session.expiresAtMs).toISOString(),
    spreadsheetName: ss.getName(),
    tabsFound: tabsFound,
    results: results,
    answers: answers,
    activityLogs: activityLogs,
    questionBank: QUESTIONS_BANK.slice()
  };
}

/**
 * Protected Admin Settings Endpoint:
 * Allows authenticated administrator to update candidate test password or admin
 * password securely inside Script Properties.
 */
function handleUpdateAdminPasswords_(payload) {
  var authCheck = verifyAdminToken_(payload && payload.adminToken);
  if (!authCheck.valid) {
    return {
      ok: false,
      unauthorized: true,
      error: authCheck.error
    };
  }

  var props = PropertiesService.getScriptProperties();
  var updatedFields = [];

  if (payload && payload.newAssessmentPassword !== undefined && payload.newAssessmentPassword !== '') {
    var nextTestPass = String(payload.newAssessmentPassword).trim();
    if (nextTestPass.length < 4) {
      return { ok: false, error: 'Assessment password must be at least 4 characters.' };
    }
    props.setProperty('ASSESSMENT_PASSWORD', nextTestPass);
    updatedFields.push('Candidate Test Password');
  }

  if (payload && payload.newAdminPassword !== undefined && payload.newAdminPassword !== '') {
    var currentAdminPass = payload.currentAdminPassword ? String(payload.currentAdminPassword) : '';
    if (!isAdminPasswordValid_(currentAdminPass)) {
      return { ok: false, error: 'Current administrator password is incorrect.' };
    }
    var nextAdminPass = String(payload.newAdminPassword).trim();
    if (nextAdminPass.length < 4) {
      return { ok: false, error: 'New administrator password must be at least 4 characters.' };
    }
    props.setProperty('ADMIN_PASSWORD', nextAdminPass);
    updatedFields.push('Administrator Password');
  }

  if (updatedFields.length === 0) {
    return { ok: false, error: 'No password changes were provided.' };
  }

  return {
    ok: true,
    message: 'Updated: ' + updatedFields.join(' and ') + '.'
  };
}

/* ============================================================================
 * Spreadsheet Dynamic Header Readers (Non-Destructive)
 * ============================================================================ */

function getExistingSpreadsheetOnly_() {
  var props = PropertiesService.getScriptProperties();
  var ssId = props.getProperty('SPREADSHEET_ID');
  if (ssId) {
    try {
      return SpreadsheetApp.openById(ssId);
    } catch (e) {
      return null;
    }
  }
  return null;
}

function readSheetRecords_(sheet) {
  if (!sheet) return [];
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];

  var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  if (!values || values.length < 2) return [];

  var rawHeaders = values[0];
  var headers = [];
  for (var c = 0; c < rawHeaders.length; c++) {
    headers.push(normalizeHeader_(rawHeaders[c]));
  }

  var records = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var isEmpty = true;
    var obj = {};
    for (var col = 0; col < headers.length; col++) {
      var key = headers[col];
      var cell = row[col];
      if (cell !== '' && cell !== null && cell !== undefined) {
        isEmpty = false;
      }
      if (key) {
        obj[key] = cell;
      }
    }
    if (!isEmpty) {
      records.push(obj);
    }
  }
  return records;
}

function normalizeHeader_(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function pickField_(obj, aliases, fallback) {
  for (var i = 0; i < aliases.length; i++) {
    var k = aliases[i];
    if (Object.prototype.hasOwnProperty.call(obj, k)) {
      var v = obj[k];
      if (v !== '' && v !== null && v !== undefined) {
        return v;
      }
    }
  }
  return fallback !== undefined ? fallback : '';
}

function toIsoStringSafe_(val) {
  if (val === '' || val === null || val === undefined) return '';
  if (val instanceof Date) {
    return isNaN(val.getTime()) ? '' : val.toISOString();
  }
  var s = String(val).trim();
  if (!s) return '';
  var parsed = new Date(s);
  return isNaN(parsed.getTime()) ? s : parsed.toISOString();
}

function parseNumberSafe_(val, defaultVal) {
  if (val === '' || val === null || val === undefined) return defaultVal || 0;
  if (typeof val === 'number') return isNaN(val) ? (defaultVal || 0) : val;
  var cleaned = String(val).replace(/[^0-9.-]/g, '');
  var num = parseFloat(cleaned);
  return isNaN(num) ? (defaultVal || 0) : num;
}

function mapCandidateResultsRows_(rows) {
  var list = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var submissionId = String(pickField_(r, ['submission id', 'id'], '')).trim();
    if (!submissionId) {
      submissionId = 'ROW-' + (i + 2);
    }

    var emailVal = String(pickField_(r, ['email', 'email address'], '')).trim();
    var mobileVal = String(pickField_(r, ['mobile number', 'mobile', 'phone', 'phone number'], '')).trim();

    var totalQuestions = parseNumberSafe_(pickField_(r, ['total questions'], 5), 5);
    var totalMarks = parseNumberSafe_(pickField_(r, ['total marks', 'total score', 'score'], 0), 0);
    var pctRaw = pickField_(r, ['percentage'], '');
    var percentage =
      pctRaw !== ''
        ? parseNumberSafe_(pctRaw, 0)
        : totalQuestions > 0
        ? Math.round((totalMarks / totalQuestions) * 100)
        : 0;

    list.push({
      submissionId: submissionId,
      candidateName: String(pickField_(r, ['candidate name', 'name', 'full name'], 'Unknown Candidate')).trim(),
      email: emailVal === '-' ? '' : emailVal,
      mobileNumber: mobileVal === '-' ? '' : mobileVal,
      testTitle: String(pickField_(r, ['test title', 'assessment'], TEST_CONFIG.testTitle)).trim(),
      startTime: toIsoStringSafe_(pickField_(r, ['start time', 'start timestamp'], '')),
      submissionTime: toIsoStringSafe_(pickField_(r, ['submission time', 'submission timestamp'], '')),
      timeTakenSeconds: parseNumberSafe_(pickField_(r, ['time taken'], 0), 0),
      totalQuestions: totalQuestions,
      correctAnswers: parseNumberSafe_(pickField_(r, ['correct answers'], 0), 0),
      wrongAnswers: parseNumberSafe_(pickField_(r, ['wrong answers'], 0), 0),
      unansweredQuestions: parseNumberSafe_(pickField_(r, ['unanswered questions'], 0), 0),
      totalMarks: totalMarks,
      percentage: percentage,
      tabSwitchCount: parseNumberSafe_(pickField_(r, ['tab switch count', 'tab switches'], 0), 0),
      rightClickAttempts: parseNumberSafe_(pickField_(r, ['right click attempts', 'right clicks'], 0), 0),
      submissionType: String(pickField_(r, ['submission type'], 'Manual')).trim(),
      testStatus: String(pickField_(r, ['test status', 'status'], 'Completed')).trim()
    });
  }
  return list;
}

function mapCandidateAnswerRows_(rows) {
  var list = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    list.push({
      submissionId: String(pickField_(r, ['submission id'], '')).trim(),
      candidateName: String(pickField_(r, ['candidate name'], '')).trim(),
      questionNumber: parseNumberSafe_(pickField_(r, ['question number'], 0), 0),
      question: String(pickField_(r, ['question'], '')).trim(),
      selectedAnswer: String(pickField_(r, ['selected answer'], 'Unanswered')).trim(),
      correctAnswer: String(pickField_(r, ['correct answer'], '')).trim(),
      isCorrect: String(pickField_(r, ['is correct'], 'Unanswered')).trim(),
      marksObtained: parseNumberSafe_(pickField_(r, ['marks obtained'], 0), 0),
      answerTimestamp: toIsoStringSafe_(pickField_(r, ['answer timestamp', 'timestamp'], ''))
    });
  }
  return list;
}

function mapActivityLogRows_(rows) {
  var list = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    list.push({
      eventId: String(pickField_(r, ['event id'], 'EVT-ROW-' + (i + 2))).trim(),
      submissionId: String(pickField_(r, ['submission id'], '')).trim(),
      candidateName: String(pickField_(r, ['candidate name'], '')).trim(),
      eventType: String(pickField_(r, ['event type'], 'ACTIVITY')).trim(),
      eventTimestamp: toIsoStringSafe_(pickField_(r, ['event timestamp', 'timestamp'], '')),
      eventDescription: String(pickField_(r, ['event description', 'description'], '')).trim()
    });
  }
  return list;
}

/* ============================================================================
 * Internal Auth & Session Helpers
 * ============================================================================ */

function getAdminSessionCacheKey_(rawToken) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(rawToken),
    Utilities.Charset.UTF_8
  );
  var hex = [];
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i] & 0xff;
    hex.push((b < 16 ? '0' : '') + b.toString(16));
  }
  return 'ADM_SESS_' + hex.join('').slice(0, 48);
}

function verifyAdminToken_(rawToken) {
  var token = rawToken !== null && rawToken !== undefined ? String(rawToken).trim() : '';
  if (!token) {
    return { valid: false, error: 'Authentication required. Please log in.' };
  }

  var cached = CacheService.getScriptCache().get(getAdminSessionCacheKey_(token));
  if (!cached) {
    return { valid: false, error: 'Admin session expired or invalid. Please log in again.' };
  }

  try {
    var session = JSON.parse(cached);
    if (!session || !session.expiresAtMs || Date.now() > session.expiresAtMs) {
      CacheService.getScriptCache().remove(getAdminSessionCacheKey_(token));
      return { valid: false, error: 'Admin session has expired. Please log in again.' };
    }
    return { valid: true, session: session };
  } catch (e) {
    return { valid: false, error: 'Invalid admin session.' };
  }
}

function isAdminPasswordValid_(inputPassword) {
  var props = PropertiesService.getScriptProperties();
  var expected = props.getProperty('ADMIN_PASSWORD') || CONFIG.DEFAULT_ADMIN_PASSWORD;
  var provided = inputPassword !== null && inputPassword !== undefined ? String(inputPassword) : '';
  return safeEqual_(provided, expected);
}

function getSanitizedQuestions_() {
  var list = [];
  for (var i = 0; i < QUESTIONS_BANK.length; i++) {
    var q = QUESTIONS_BANK[i];
    list.push({
      id: q.id,
      number: q.number,
      question: q.question,
      options: q.options.slice()
    });
  }
  return list;
}

function validateCandidate_(payload) {
  var candidateName = sanitizeText_(payload && payload.candidateName, 120);
  var email = sanitizeText_(payload && payload.email, 160);
  var mobileNumber = sanitizeText_(payload && payload.mobileNumber, 40);

  if (!candidateName || candidateName.length < 2) {
    return { valid: false, error: 'Full Name is required (minimum 2 characters).' };
  }
  if (!email && !mobileNumber) {
    return { valid: false, error: 'Please provide at least an Email Address or a Mobile Number.' };
  }
  return {
    valid: true,
    candidateName: candidateName,
    email: email,
    mobileNumber: mobileNumber
  };
}

function isPasswordValid_(inputPassword) {
  var props = PropertiesService.getScriptProperties();
  var expected = props.getProperty('ASSESSMENT_PASSWORD') || CONFIG.DEFAULT_PASSWORD;
  var provided = inputPassword !== null && inputPassword !== undefined ? String(inputPassword) : '';
  return safeEqual_(provided, expected);
}

function safeEqual_(a, b) {
  if (a.length !== b.length) {
    return false;
  }
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function sanitizeText_(val, maxLen) {
  if (val === null || val === undefined) {
    return '';
  }
  return String(val).trim().slice(0, maxLen || 200);
}

function saveSession_(session) {
  var json = JSON.stringify(session);
  CacheService.getScriptCache().put('SESSION_' + session.submissionId, json, 21600);
  PropertiesService.getScriptProperties().setProperty('SESSION_' + session.submissionId, json);
}

function loadSession_(submissionId) {
  var key = 'SESSION_' + submissionId;
  var cached = CacheService.getScriptCache().get(key);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {}
  }
  var stored = PropertiesService.getScriptProperties().getProperty(key);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {}
  }
  return null;
}

function isSubmissionInResultsSheet_(ss, submissionId) {
  var sheet = ss.getSheetByName(CONFIG.TABS.RESULTS);
  if (!sheet) return false;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;

  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === submissionId) {
      return true;
    }
  }
  return false;
}

function getOrCreateSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var ssId = props.getProperty('SPREADSHEET_ID');
  var ss = null;

  if (ssId) {
    try {
      ss = SpreadsheetApp.openById(ssId);
    } catch (e) {
      ss = null;
    }
  }

  if (!ss) {
    ss = SpreadsheetApp.create(CONFIG.SPREADSHEET_NAME);
    props.setProperty('SPREADSHEET_ID', ss.getId());
  }

  ensureTab_(ss, CONFIG.TABS.RESULTS, [
    'Submission ID',
    'Candidate Name',
    'Email',
    'Mobile Number',
    'Test Title',
    'Start Time',
    'Submission Time',
    'Time Taken',
    'Total Questions',
    'Correct Answers',
    'Wrong Answers',
    'Unanswered Questions',
    'Total Marks',
    'Percentage',
    'Tab Switch Count',
    'Right Click Attempts',
    'Submission Type',
    'Test Status'
  ]);

  ensureTab_(ss, CONFIG.TABS.ANSWERS, [
    'Submission ID',
    'Candidate Name',
    'Question Number',
    'Question',
    'Selected Answer',
    'Correct Answer',
    'Is Correct',
    'Marks Obtained'
  ]);

  ensureTab_(ss, CONFIG.TABS.LOGS, [
    'Event ID',
    'Submission ID',
    'Candidate Name',
    'Event Type',
    'Event Timestamp',
    'Event Description'
  ]);

  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 3 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  return ss;
}

function ensureTab_(ss, tabName, headers) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#0F172A');
    headerRange.setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    for (var i = 1; i <= headers.length; i++) {
      sheet.autoResizeColumn(i);
    }
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
