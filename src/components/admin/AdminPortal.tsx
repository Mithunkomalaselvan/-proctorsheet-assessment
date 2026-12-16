import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  FileBarChart2,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  ShieldAlert,
  Sun,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  adminLogout,
  fetchAdminDashboardData,
} from '../../services/appsScriptClient';
import type {
  AdminDashboardPayload,
  AdminFilterState,
  AdminSection,
  AdminSettingsConfig,
  SheetCandidateResult,
} from '../../types/admin';
import {
  computeDashboardAnalytics,
  deduplicateResults,
  DEFAULT_FILTERS,
  filterResults,
} from '../../utils/adminAnalytics';
import { AdminActivityMonitoring } from './AdminActivityMonitoring';
import { AdminCandidatesPage } from './AdminCandidatesPage';
import { AdminFilterBar } from './AdminFilterBar';
import { AdminLogin } from './AdminLogin';
import { AdminOverview } from './AdminOverview';
import { AdminQuestionAnalytics } from './AdminQuestionAnalytics';
import { AdminReportsPage } from './AdminReportsPage';
import { AdminSettingsPage } from './AdminSettingsPage';
import { CandidateReportModal } from './CandidateReportModal';

interface AdminPortalProps {
  onExitToCandidatePortal: () => void;
}

const SETTINGS_STORAGE_KEY = 'proctorsheet_admin_settings_v1';

const DEFAULT_SETTINGS: AdminSettingsConfig = {
  passingPercentage: 60,
  autoRefreshSeconds: 0,
  theme: 'light',
  highActivityThreshold: 2,
};

function loadSettings(): AdminSettingsConfig {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AdminSettingsConfig>;
    return {
      passingPercentage:
        typeof parsed.passingPercentage === 'number' &&
        parsed.passingPercentage >= 1 &&
        parsed.passingPercentage <= 100
          ? parsed.passingPercentage
          : DEFAULT_SETTINGS.passingPercentage,
      autoRefreshSeconds:
        parsed.autoRefreshSeconds === 30 || parsed.autoRefreshSeconds === 60
          ? parsed.autoRefreshSeconds
          : 0,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      highActivityThreshold:
        typeof parsed.highActivityThreshold === 'number' &&
        parsed.highActivityThreshold >= 1 &&
        parsed.highActivityThreshold <= 20
          ? parsed.highActivityThreshold
          : DEFAULT_SETTINGS.highActivityThreshold,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const NAV_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'candidates', label: 'Candidates', icon: Users },
  { id: 'questions', label: 'Question Analytics', icon: HelpCircle },
  { id: 'activity', label: 'Activity Monitoring', icon: ShieldAlert },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminPortal({ onExitToCandidatePortal }: AdminPortalProps) {
  // Admin session token lives strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [expiresAtIso, setExpiresAtIso] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [payload, setPayload] = useState<AdminDashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [filters, setFilters] = useState<AdminFilterState>(DEFAULT_FILTERS);
  const [settings, setSettings] = useState<AdminSettingsConfig>(() =>
    loadSettings()
  );
  const [selectedCandidate, setSelectedCandidate] =
    useState<SheetCandidateResult | null>(null);

  const isDark = Boolean(adminToken && settings.theme === 'dark');

  // Persist non-sensitive UI settings
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage restriction
    }
  }, [settings]);

  // Apply Tailwind dark class strictly while authenticated in Admin Portal
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, [isDark]);

  const handleSessionExpired = useCallback((message: string) => {
    setAdminToken(null);
    setExpiresAtIso(null);
    setPayload(null);
    setSelectedCandidate(null);
    setSessionNotice(message);
  }, []);

  const loadDashboardData = useCallback(
    async (token: string, options: { silent?: boolean } = {}) => {
      if (options.silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setLoadError(null);

      try {
        const res = await fetchAdminDashboardData(token);
        if (res.unauthorized) {
          handleSessionExpired(
            res.error || 'Your admin session has expired. Please log in again.'
          );
          return;
        }

        if (!res.ok) {
          throw new Error(
            res.error || 'Failed to synchronize analytics data from Google Sheets.'
          );
        }

        const normalized: AdminDashboardPayload = {
          syncedAtIso: res.syncedAtIso || new Date().toISOString(),
          expiresAtIso: res.expiresAtIso || expiresAtIso || '',
          spreadsheetName: res.spreadsheetName || 'Connected Assessment Sheet',
          tabsFound: res.tabsFound || [],
          results: res.results || [],
          answers: res.answers || [],
          activityLogs: res.activityLogs || [],
          questionBank: res.questionBank || [],
        };
        setPayload(normalized);
        if (normalized.expiresAtIso) {
          setExpiresAtIso(normalized.expiresAtIso);
        }
      } catch (err) {
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to fetch data from Google Apps Script.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [expiresAtIso, handleSessionExpired]
  );

  // Fetch initial dashboard data when authenticated
  useEffect(() => {
    if (adminToken && !payload && !loading && !loadError) {
      void loadDashboardData(adminToken);
    }
  }, [adminToken, payload, loading, loadError, loadDashboardData]);

  // Optional auto-refresh timer
  useEffect(() => {
    if (!adminToken || settings.autoRefreshSeconds === 0) return;
    const interval = setInterval(() => {
      void loadDashboardData(adminToken, { silent: true });
    }, settings.autoRefreshSeconds * 1000);
    return () => clearInterval(interval);
  }, [adminToken, settings.autoRefreshSeconds, loadDashboardData]);

  const handleLoginSuccess = (token: string, nextExpiresIso: string) => {
    setSessionNotice(null);
    setLoadError(null);
    setPayload(null);
    setAdminToken(token);
    setExpiresAtIso(nextExpiresIso);
    void loadDashboardData(token);
  };

  const handleLogout = async () => {
    const tokenToInvalidate = adminToken;
    setAdminToken(null);
    setExpiresAtIso(null);
    setPayload(null);
    setSelectedCandidate(null);
    setLoadError(null);
    setSessionNotice(null);
    if (tokenToInvalidate) {
      try {
        await adminLogout(tokenToInvalidate);
      } catch {
        // Ignore network errors on logout; client state is already cleared
      }
    }
  };

  const uniqueResults = useMemo(
    () => (payload ? deduplicateResults(payload.results) : []),
    [payload]
  );

  const availableTestTitles = useMemo(
    () =>
      Array.from(
        new Set(uniqueResults.map((r) => r.testTitle).filter(Boolean))
      ).sort(),
    [uniqueResults]
  );

  const filteredResults = useMemo(
    () =>
      filterResults(
        uniqueResults,
        filters,
        settings.passingPercentage,
        settings.highActivityThreshold
      ),
    [
      uniqueResults,
      filters,
      settings.passingPercentage,
      settings.highActivityThreshold,
    ]
  );

  const analytics = useMemo(
    () =>
      payload
        ? computeDashboardAnalytics(
            payload,
            filteredResults,
            settings.passingPercentage,
            settings.highActivityThreshold
          )
        : null,
    [
      payload,
      filteredResults,
      settings.passingPercentage,
      settings.highActivityThreshold,
    ]
  );

  const selectedCandidateAnswers = useMemo(
    () =>
      selectedCandidate && payload
        ? payload.answers.filter(
            (a) => a.submissionId === selectedCandidate.submissionId
          )
        : [],
    [selectedCandidate, payload]
  );

  const selectedCandidateLogs = useMemo(
    () =>
      selectedCandidate && payload
        ? payload.activityLogs.filter(
            (l) => l.submissionId === selectedCandidate.submissionId
          )
        : [],
    [selectedCandidate, payload]
  );

  if (!adminToken) {
    return (
      <AdminLogin
        sessionNotice={sessionNotice}
        onLoginSuccess={handleLoginSuccess}
        onBackToCandidatePortal={onExitToCandidatePortal}
      />
    );
  }

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const lastSyncFormatted = payload?.syncedAtIso
    ? new Date(payload.syncedAtIso).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'Syncing...';

  const showGlobalFilters =
    activeSection === 'overview' ||
    activeSection === 'candidates' ||
    activeSection === 'questions' ||
    activeSection === 'activity';

  return (
    <div className="flex min-h-screen bg-[#f5f7fa] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Left Sidebar Navigation (256px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 text-blue-400 dark:bg-blue-700 dark:text-white">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
                ANALYTICS BI
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Sheets Live Sync
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          aria-label="Admin dashboard navigation"
          className="flex-1 space-y-1 px-3 py-4"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? 'text-blue-700 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-sidebar-active"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-blue-50 dark:bg-blue-950/60"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}

          <div className="my-3 border-t border-slate-200 dark:border-slate-800" />

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </nav>

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={onExitToCandidatePortal}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Candidate Portal</span>
          </motion.button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Assessment Dashboard
                </h1>
                <p className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {todayFormatted} · Last Sync: {lastSyncFormatted}
                  {settings.autoRefreshSeconds > 0
                    ? ` · Auto (${settings.autoRefreshSeconds}s)`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() =>
                  adminToken && void loadDashboardData(adminToken, { silent: true })
                }
                disabled={loading || refreshing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    loading || refreshing ? 'animate-spin' : ''
                  }`}
                />
                <span>{refreshing ? 'Syncing...' : 'Refresh Data'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    theme: prev.theme === 'dark' ? 'light' : 'dark',
                  }))
                }
                aria-label="Toggle Light/Dark theme"
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </motion.button>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <UserCheck className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span>Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* Workspace Body */}
        <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-6 px-4 py-6 sm:px-6">
          {loadError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                <div>
                  <p className="font-semibold">
                    Unable to load spreadsheet analytics
                  </p>
                  <p className="mt-0.5">{loadError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => adminToken && void loadDashboardData(adminToken)}
                className="rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
              >
                Retry Sync
              </button>
            </div>
          )}

          {loading && !payload ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ))}
              </div>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
                <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
              </div>
            </div>
          ) : (
            payload &&
            analytics && (
              <>
                {showGlobalFilters && (
                  <AdminFilterBar
                    filters={filters}
                    availableTestTitles={availableTestTitles}
                    totalCount={uniqueResults.length}
                    filteredCount={filteredResults.length}
                    onChange={setFilters}
                    onClear={() => setFilters(DEFAULT_FILTERS)}
                  />
                )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSection}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {activeSection === 'overview' && (
                      <AdminOverview
                        analytics={analytics}
                        passingPercentage={settings.passingPercentage}
                        isDark={isDark}
                      />
                    )}

                    {activeSection === 'candidates' && (
                      <AdminCandidatesPage
                        results={filteredResults}
                        passingPercentage={settings.passingPercentage}
                        highActivityThreshold={settings.highActivityThreshold}
                        onSelectCandidate={setSelectedCandidate}
                      />
                    )}

                    {activeSection === 'questions' && (
                      <AdminQuestionAnalytics
                        analytics={analytics}
                        isDark={isDark}
                      />
                    )}

                    {activeSection === 'activity' && (
                      <AdminActivityMonitoring
                        analytics={analytics}
                        highActivityThreshold={settings.highActivityThreshold}
                      />
                    )}

                    {activeSection === 'reports' && (
                      <AdminReportsPage
                        payload={payload}
                        filteredResults={filteredResults}
                        filteredAnalytics={analytics}
                        passingPercentage={settings.passingPercentage}
                        highActivityThreshold={settings.highActivityThreshold}
                        onSelectCandidate={setSelectedCandidate}
                      />
                    )}

                    {activeSection === 'settings' && (
                      <AdminSettingsPage
                        adminToken={adminToken}
                        settings={settings}
                        payload={payload}
                        onUpdateSettings={setSettings}
                        onResetSettings={() => setSettings(DEFAULT_SETTINGS)}
                        onUnauthorized={handleSessionExpired}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </>
            )
          )}
        </main>
      </div>

      {/* Individual Candidate Detail Modal */}
      <CandidateReportModal
        candidate={selectedCandidate}
        answers={selectedCandidateAnswers}
        logs={selectedCandidateLogs}
        questionBank={payload?.questionBank || []}
        passingPercentage={settings.passingPercentage}
        highActivityThreshold={settings.highActivityThreshold}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  );
}
