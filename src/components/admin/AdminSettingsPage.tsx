import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { updateAdminPasswords } from '../../services/appsScriptClient';
import type {
  AdminDashboardPayload,
  AdminSettingsConfig,
} from '../../types/admin';

interface AdminSettingsPageProps {
  adminToken: string;
  settings: AdminSettingsConfig;
  payload: AdminDashboardPayload | null;
  onUpdateSettings: (next: AdminSettingsConfig) => void;
  onResetSettings: () => void;
  onUnauthorized: (message: string) => void;
}

export function AdminSettingsPage({
  adminToken,
  settings,
  payload,
  onUpdateSettings,
  onResetSettings,
  onUnauthorized,
}: AdminSettingsPageProps) {
  // Candidate Test Password form state
  const [newTestPassword, setNewTestPassword] = useState('');
  const [showTestPassword, setShowTestPassword] = useState(false);
  const [savingTestPassword, setSavingTestPassword] = useState(false);
  const [testPwdNotice, setTestPwdNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Admin Password form state
  const [currentAdminPassword, setCurrentAdminPassword] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [showAdminPasswords, setShowAdminPasswords] = useState(false);
  const [savingAdminPassword, setSavingAdminPassword] = useState(false);
  const [adminPwdNotice, setAdminPwdNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSaveTestPassword = async (e: FormEvent) => {
    e.preventDefault();
    setTestPwdNotice(null);

    if (newTestPassword.trim().length < 4) {
      setTestPwdNotice({
        type: 'error',
        text: 'Candidate test password must be at least 4 characters.',
      });
      return;
    }

    setSavingTestPassword(true);
    try {
      const res = await updateAdminPasswords({
        adminToken,
        newAssessmentPassword: newTestPassword.trim(),
      });

      if (res.unauthorized) {
        onUnauthorized(
          res.error || 'Your admin session expired. Please log in again.'
        );
        return;
      }

      if (!res.ok) {
        setTestPwdNotice({
          type: 'error',
          text: res.error || 'Failed to update candidate test password.',
        });
        return;
      }

      setNewTestPassword('');
      setTestPwdNotice({
        type: 'success',
        text:
          res.message ||
          'Candidate assessment password updated in Google Apps Script Properties.',
      });
    } catch (err) {
      setTestPwdNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Network error updating candidate test password.',
      });
    } finally {
      setSavingTestPassword(false);
    }
  };

  const handleSaveAdminPassword = async (e: FormEvent) => {
    e.preventDefault();
    setAdminPwdNotice(null);

    if (!currentAdminPassword.trim()) {
      setAdminPwdNotice({
        type: 'error',
        text: 'Please enter your current administrator password.',
      });
      return;
    }

    if (newAdminPassword.trim().length < 4) {
      setAdminPwdNotice({
        type: 'error',
        text: 'New administrator password must be at least 4 characters.',
      });
      return;
    }

    if (newAdminPassword !== confirmAdminPassword) {
      setAdminPwdNotice({
        type: 'error',
        text: 'New administrator password and confirmation do not match.',
      });
      return;
    }

    setSavingAdminPassword(true);
    try {
      const res = await updateAdminPasswords({
        adminToken,
        currentAdminPassword: currentAdminPassword.trim(),
        newAdminPassword: newAdminPassword.trim(),
      });

      if (res.unauthorized) {
        onUnauthorized(
          res.error || 'Your admin session expired. Please log in again.'
        );
        return;
      }

      if (!res.ok) {
        setAdminPwdNotice({
          type: 'error',
          text: res.error || 'Failed to update administrator password.',
        });
        return;
      }

      setCurrentAdminPassword('');
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      setAdminPwdNotice({
        type: 'success',
        text:
          res.message ||
          'Administrator password updated securely in Google Apps Script Properties.',
      });
    } catch (err) {
      setAdminPwdNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Network error updating administrator password.',
      });
    } finally {
      setSavingAdminPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Analytics Preferences */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Dashboard Evaluation &amp; Display Settings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure pass criteria, monitoring sensitivity, automatic synchronization, and dashboard theme.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetSettings}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Reset Defaults
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Passing Percentage */}
          <div>
            <label
              htmlFor="setting-pass-pct"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Passing Percentage Threshold (%)
            </label>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Used for Pass/Fail KPIs, charts, filters, and candidate reports.
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <input
                id="setting-pass-pct"
                type="number"
                min={1}
                max={100}
                value={settings.passingPercentage}
                onChange={(e) => {
                  const val = Math.max(
                    1,
                    Math.min(100, Number(e.target.value) || 1)
                  );
                  onUpdateSettings({ ...settings, passingPercentage: val });
                }}
                className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <div className="flex flex-wrap gap-1.5">
                {[40, 50, 60, 75, 80].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        ...settings,
                        passingPercentage: preset,
                      })
                    }
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                      settings.passingPercentage === preset
                        ? 'border-blue-600 bg-blue-50 font-semibold text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {preset}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* High Activity Threshold */}
          <div>
            <label
              htmlFor="setting-activity-threshold"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              High Activity Warning Threshold
            </label>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Minimum tab switches to flag a candidate with a High Activity warning.
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <input
                id="setting-activity-threshold"
                type="number"
                min={1}
                max={20}
                value={settings.highActivityThreshold}
                onChange={(e) => {
                  const val = Math.max(
                    1,
                    Math.min(20, Number(e.target.value) || 1)
                  );
                  onUpdateSettings({
                    ...settings,
                    highActivityThreshold: val,
                  });
                }}
                className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                tab switches
              </span>
            </div>
          </div>

          {/* Auto Refresh Interval */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Auto-Refresh Sync Interval
            </label>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Automatically pulls updated rows from Google Sheets while dashboard is open.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(
                [
                  { value: 0, label: 'Manual Only' },
                  { value: 30, label: 'Every 30s' },
                  { value: 60, label: 'Every 60s' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      autoRefreshSeconds: opt.value,
                    })
                  }
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    settings.autoRefreshSeconds === opt.value
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dashboard Theme */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Admin Dashboard Theme
            </label>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Applies strictly to the Admin Analytics Portal without affecting the Candidate Portal.
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  settings.theme === 'light'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Light Mode</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  settings.theme === 'dark'
                    ? 'border-blue-500 bg-blue-950/60 text-blue-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Dark Mode</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Server-Side Password Management */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Candidate Test Password */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4 dark:border-slate-800">
            <KeyRound className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Candidate Test Password
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Updates <code className="font-mono">ASSESSMENT_PASSWORD</code> in Google Apps Script Properties.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveTestPassword} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="new-test-password"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                New Candidate Test Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="new-test-password"
                  type={showTestPassword ? 'text' : 'password'}
                  value={newTestPassword}
                  onChange={(e) => setNewTestPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowTestPassword((v) => !v)}
                  aria-label={
                    showTestPassword ? 'Hide test password' : 'Show test password'
                  }
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  {showTestPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {testPwdNotice && (
              <div
                role={testPwdNotice.type === 'error' ? 'alert' : 'status'}
                className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                  testPwdNotice.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                }`}
              >
                {testPwdNotice.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span>{testPwdNotice.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingTestPassword}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50"
            >
              {savingTestPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Update Candidate Password</span>
            </button>
          </form>
        </section>

        {/* Administrator Password */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-slate-700 dark:text-slate-300" />
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Administrator Password
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Updates <code className="font-mono">ADMIN_PASSWORD</code> in Google Apps Script Properties.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAdminPasswords((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              {showAdminPasswords ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Show</span>
                </>
              )}
            </button>
          </div>

          <form onSubmit={handleSaveAdminPassword} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="current-admin-password"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Current Administrator Password
              </label>
              <input
                id="current-admin-password"
                type={showAdminPasswords ? 'text' : 'password'}
                value={currentAdminPassword}
                onChange={(e) => setCurrentAdminPassword(e.target.value)}
                placeholder="Enter current admin password"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="new-admin-password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  New Password
                </label>
                <input
                  id="new-admin-password"
                  type={showAdminPasswords ? 'text' : 'password'}
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="Min 4 characters"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-admin-password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-admin-password"
                  type={showAdminPasswords ? 'text' : 'password'}
                  value={confirmAdminPassword}
                  onChange={(e) => setConfirmAdminPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            {adminPwdNotice && (
              <div
                role={adminPwdNotice.type === 'error' ? 'alert' : 'status'}
                className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                  adminPwdNotice.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
                }`}
              >
                {adminPwdNotice.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span>{adminPwdNotice.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingAdminPassword}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              {savingAdminPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Update Administrator Password</span>
            </button>
          </form>
        </section>
      </div>

      {/* Connected Google Sheet Metadata */}
      {payload && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Connected Google Spreadsheet Source
              </p>
              <p className="mt-1">
                Workbook: <span className="font-medium">{payload.spreadsheetName}</span>{' '}
                · Tabs detected:{' '}
                <span className="font-mono">
                  {payload.tabsFound.length > 0
                    ? payload.tabsFound.join(', ')
                    : 'None'}
                </span>
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
