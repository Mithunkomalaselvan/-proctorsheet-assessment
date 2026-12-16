import type {
  AdminDashboardPayload,
} from '../types/admin';
import type {
  ActivityLogEntry,
  CandidateInfo,
  SanitizedQuestion,
  SubmissionResult,
  TestConfig,
} from '../types/assessment';

const OVERRIDE_URL_KEY = 'proctorsheet_apps_script_url_override';

export function getEnvAppsScriptUrl(): string {
  const raw = import.meta.env.VITE_APPS_SCRIPT_URL;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function getOverrideAppsScriptUrl(): string {
  try {
    return (localStorage.getItem(OVERRIDE_URL_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setOverrideAppsScriptUrl(url: string): void {
  try {
    const cleaned = url.trim();
    if (cleaned) {
      localStorage.setItem(OVERRIDE_URL_KEY, cleaned);
    } else {
      localStorage.removeItem(OVERRIDE_URL_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

export function getActiveAppsScriptUrl(): string {
  return getEnvAppsScriptUrl() || getOverrideAppsScriptUrl();
}

export function isValidAppsScriptUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface BaseResponse {
  ok: boolean;
  error?: string;
}

export interface VerifyPasswordResponse extends BaseResponse {
  testConfig?: TestConfig;
}

export interface StartTestResponse extends BaseResponse {
  submissionId?: string;
  startTimeIso?: string;
  serverNowMs?: number;
  deadlineMs?: number;
  durationSeconds?: number;
  testConfig?: TestConfig;
  questions?: SanitizedQuestion[];
}

export interface SubmitTestResponse extends BaseResponse {
  duplicate?: boolean;
  result?: SubmissionResult;
}

export interface CheckSessionResponse extends BaseResponse {
  submissionId?: string;
  alreadySubmitted?: boolean;
  isExpired?: boolean;
  remainingSeconds?: number;
}

export interface AdminLoginResponse extends BaseResponse {
  token?: string;
  expiresAtIso?: string;
  ttlSeconds?: number;
}

export interface VerifyAdminSessionResponse extends BaseResponse {
  unauthorized?: boolean;
  expiresAtIso?: string;
}

export interface AdminDashboardResponse extends BaseResponse, Partial<AdminDashboardPayload> {
  unauthorized?: boolean;
}

export interface UpdatePasswordsResponse extends BaseResponse {
  unauthorized?: boolean;
  message?: string;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function postToAppsScript<T extends BaseResponse>(
  payload: Record<string, unknown>,
  options: { maxAttempts?: number; timeoutMs?: number } = {}
): Promise<T> {
  const endpoint = getActiveAppsScriptUrl();
  if (!isValidAppsScriptUrl(endpoint)) {
    throw new Error(
      'Google Apps Script Web App URL is not configured. Please check VITE_APPS_SCRIPT_URL.'
    );
  }

  const maxAttempts = options.maxAttempts ?? 3;
  const timeoutMs = options.timeoutMs ?? 15000;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      // Use text/plain to send a CORS simple request (Google Apps Script does not handle OPTIONS preflight)
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to reach Google Apps Script Web App.`);
      }

      const text = await response.text();
      let parsed: T;
      try {
        parsed = JSON.parse(text) as T;
      } catch {
        throw new Error(
          'Received an unexpected non-JSON response from Google Apps Script. Ensure the Web App is deployed with access set to "Anyone".'
        );
      }

      return parsed;
    } catch (err) {
      clearTimeout(timer);
      const message =
        err instanceof Error
          ? err.name === 'AbortError'
            ? 'Request timed out while contacting Google Sheets.'
            : err.message
          : 'Network error contacting Google Apps Script.';
      lastError = new Error(message);

      if (attempt < maxAttempts) {
        await sleep(600 * attempt);
      }
    }
  }

  throw lastError ?? new Error('Unable to connect to Google Apps Script.');
}

export async function testAppsScriptConnection(urlOverride?: string): Promise<{
  ok: boolean;
  message: string;
}> {
  const target = (urlOverride ?? getActiveAppsScriptUrl()).trim();
  if (!isValidAppsScriptUrl(target)) {
    return {
      ok: false,
      message: 'Please enter a valid HTTPS Google Apps Script Web App URL ending in /exec.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(target, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      return {
        ok: false,
        message: `Endpoint returned HTTP ${res.status}. Verify Web App deployment permissions ("Anyone").`,
      };
    }
    const data = (await res.json()) as { ok?: boolean; service?: string };
    if (data && data.ok) {
      return {
        ok: true,
        message: `Connected successfully to ${data.service || 'Google Apps Script Web App'}.`,
      };
    }
    return {
      ok: false,
      message: 'Endpoint responded, but returned an unexpected status payload.',
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : 'Failed to reach endpoint. Verify URL and deployment access.',
    };
  }
}

export async function verifyTestPassword(
  candidate: CandidateInfo,
  password: string
): Promise<VerifyPasswordResponse> {
  return postToAppsScript<VerifyPasswordResponse>({
    action: 'verifyPassword',
    candidateName: candidate.fullName,
    email: candidate.email,
    mobileNumber: candidate.mobileNumber,
    password,
  });
}

export async function startAssessmentSession(
  candidate: CandidateInfo,
  password: string
): Promise<StartTestResponse> {
  return postToAppsScript<StartTestResponse>({
    action: 'startTest',
    candidateName: candidate.fullName,
    email: candidate.email,
    mobileNumber: candidate.mobileNumber,
    password,
  });
}

export async function checkAssessmentSession(
  submissionId: string
): Promise<CheckSessionResponse> {
  return postToAppsScript<CheckSessionResponse>(
    {
      action: 'checkSession',
      submissionId,
    },
    { maxAttempts: 2, timeoutMs: 10000 }
  );
}

export async function submitAssessment(params: {
  submissionId: string;
  candidate: CandidateInfo;
  answers: Record<string, number>;
  activityLogs: ActivityLogEntry[];
  tabSwitchCount: number;
  rightClickCount: number;
  submissionType: 'Manual' | 'Automatic';
}): Promise<SubmitTestResponse> {
  return postToAppsScript<SubmitTestResponse>(
    {
      action: 'submitTest',
      submissionId: params.submissionId,
      candidateName: params.candidate.fullName,
      email: params.candidate.email,
      mobileNumber: params.candidate.mobileNumber,
      answers: params.answers,
      activityLogs: params.activityLogs,
      tabSwitchCount: params.tabSwitchCount,
      rightClickCount: params.rightClickCount,
      submissionType: params.submissionType,
    },
    { maxAttempts: 3, timeoutMs: 20000 }
  );
}

/* ============================================================================
 * Protected Admin API Calls
 * ============================================================================ */

export async function adminLogin(password: string): Promise<AdminLoginResponse> {
  return postToAppsScript<AdminLoginResponse>(
    {
      action: 'adminLogin',
      password,
    },
    { maxAttempts: 2, timeoutMs: 12000 }
  );
}

export async function verifyAdminSession(
  adminToken: string
): Promise<VerifyAdminSessionResponse> {
  return postToAppsScript<VerifyAdminSessionResponse>(
    {
      action: 'verifyAdminSession',
      adminToken,
    },
    { maxAttempts: 1, timeoutMs: 10000 }
  );
}

export async function adminLogout(adminToken: string): Promise<BaseResponse> {
  return postToAppsScript<BaseResponse>(
    {
      action: 'adminLogout',
      adminToken,
    },
    { maxAttempts: 1, timeoutMs: 8000 }
  );
}

export async function fetchAdminDashboardData(
  adminToken?: string
): Promise<AdminDashboardResponse> {
  return postToAppsScript<AdminDashboardResponse>(
    {
      action: 'getAdminDashboardData',
      ...(adminToken ? { adminToken } : {}),
    },
    { maxAttempts: 2, timeoutMs: 25000 }
  );
}

export async function updateAdminPasswords(params: {
  adminToken?: string;
  newAssessmentPassword?: string;
  currentAdminPassword?: string;
  newAdminPassword?: string;
}): Promise<UpdatePasswordsResponse> {
  return postToAppsScript<UpdatePasswordsResponse>(
    {
      action: 'updateAdminPasswords',
      ...(params.adminToken ? { adminToken: params.adminToken } : {}),
      newAssessmentPassword: params.newAssessmentPassword,
      currentAdminPassword: params.currentAdminPassword,
      newAdminPassword: params.newAdminPassword,
    },
    { maxAttempts: 1, timeoutMs: 15000 }
  );
}
