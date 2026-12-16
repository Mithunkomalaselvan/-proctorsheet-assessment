import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Loader2, X } from 'lucide-react';
import appsScriptCode from '../../google-apps-script/Code.gs?raw';
import {
  getActiveAppsScriptUrl,
  getEnvAppsScriptUrl,
  getOverrideAppsScriptUrl,
  setOverrideAppsScriptUrl,
  testAppsScriptConnection,
} from '../services/appsScriptClient';

interface SetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUrlUpdated: () => void;
}

const SETUP_STEPS = [
  'Open script.google.com and sign in with the Google account that will own the assessment spreadsheet.',
  'Click "New project", name it "ProctorSheet Assessment", and clear any placeholder code inside Code.gs.',
  'Copy the complete Code.gs script below and paste it into the Apps Script editor, then save (Ctrl+S / Cmd+S).',
  'In the top toolbar function selector, choose "setupSpreadsheet" and click "Run".',
  'Authorize the script permissions when prompted. Google Apps Script automatically creates one Google Spreadsheet with three tabs: Candidate Results, Candidate Answers, and Activity Logs.',
  'Open the Execution Log in Apps Script to view your new private Spreadsheet URL (only you as owner can access it).',
  'To customize the test password, edit DEFAULT_PASSWORD in Code.gs and run "updateAssessmentPassword", or set ASSESSMENT_PASSWORD in Project Settings → Script Properties.',
  'Click "Deploy" → "New deployment" → Select type "Web app". Set "Execute as" to "Me" and "Who has access" to "Anyone".',
  'Copy the generated Web App URL (ending in /exec).',
  'Add VITE_APPS_SCRIPT_URL="<your-web-app-url>" to your frontend environment variables (or bind it below for immediate testing) and run a sample candidate submission.',
];

export function SetupGuideModal({
  isOpen,
  onClose,
  onUrlUpdated,
}: SetupGuideModalProps) {
  const envUrl = getEnvAppsScriptUrl();
  const [urlInput, setUrlInput] = useState<string>(() => getOverrideAppsScriptUrl() || envUrl);
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testFeedback, setTestFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const activeUrl = getActiveAppsScriptUrl();

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(appsScriptCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDownloadCode = () => {
    const blob = new Blob([appsScriptCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Code.gs';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveAndTest = async () => {
    setTesting(true);
    setTestFeedback(null);
    const trimmed = urlInput.trim();
    if (!envUrl) {
      setOverrideAppsScriptUrl(trimmed);
      onUrlUpdated();
    }
    const result = await testAppsScriptConnection(trimmed || activeUrl);
    setTestFeedback(result);
    setTesting(false);
  };

  const handleClearOverride = () => {
    setOverrideAppsScriptUrl('');
    setUrlInput(envUrl);
    setTestFeedback(null);
    onUrlUpdated();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="setup-guide-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Google Apps Script &amp; Google Sheets Setup
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Direct spreadsheet synchronization · No external database · Private owner-only records
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Endpoint Connection Box */}
          <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Web App Endpoint Connection
              </h3>
              <span
                className={`text-xs font-medium ${
                  activeUrl ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {envUrl
                  ? 'Configured via VITE_APPS_SCRIPT_URL'
                  : activeUrl
                  ? 'Connected via browser URL setting'
                  : 'Not yet configured'}
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={Boolean(envUrl)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none disabled:bg-slate-100 disabled:text-slate-600"
              />
              <button
                type="button"
                onClick={handleSaveAndTest}
                disabled={testing || (!urlInput.trim() && !activeUrl)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {testing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{envUrl ? 'Test Connection' : 'Save & Test Connection'}</span>
              </button>
              {!envUrl && getOverrideAppsScriptUrl() && (
                <button
                  type="button"
                  onClick={handleClearOverride}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  Clear
                </button>
              )}
            </div>

            {testFeedback && (
              <p
                className={`mt-2.5 text-xs font-medium ${
                  testFeedback.ok ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {testFeedback.message}
              </p>
            )}
          </section>

          {/* 10-Step Instructions */}
          <section>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                10-Step Deployment Checklist
              </h3>
              <a
                href="https://script.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
              >
                <span>Open Google Apps Script</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <ol className="mt-3 space-y-2 text-sm text-slate-700">
              {SETUP_STEPS.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums pt-0.5">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Code.gs Source */}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Apps Script Code (Code.gs)
                </h3>
                <p className="text-xs text-slate-500">
                  Default initial password in script: <code className="font-mono text-slate-800">QUIZ2026</code> (change before deploying for production)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCode}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Code.gs</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <pre className="mt-3 max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
              <code>{appsScriptCode}</code>
            </pre>
          </section>
        </div>

        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
