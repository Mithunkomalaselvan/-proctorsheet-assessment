import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { adminLogin } from '../../services/appsScriptClient';

interface AdminLoginProps {
  sessionNotice?: string | null;
  onLoginSuccess: (token: string, expiresAtIso: string) => void;
  onBackToCandidatePortal: () => void;
}

export function AdminLogin({
  sessionNotice,
  onLoginSuccess,
  onBackToCandidatePortal,
}: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!password.trim()) {
      setError('Please enter your administrator password.');
      return;
    }

    setLoading(true);
    try {
      const res = await adminLogin(password);
      if (!res.ok || !res.token) {
        setError(res.error || 'Incorrect administrator password.');
        return;
      }
      setPassword('');
      onLoginSuccess(
        res.token,
        res.expiresAtIso || new Date(Date.now() + 3600000).toISOString()
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to authenticate with Google Apps Script.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#f5f7fa] bg-[radial-gradient(#dce3ee_1px,transparent_1px)] [background-size:22px_22px] px-4 py-12 text-slate-900">
      <div
        aria-hidden="true"
        className="animate-slow-drift pointer-events-none fixed -top-24 right-0 h-96 w-96 rounded-full bg-blue-500/[0.06] blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto w-full max-w-md"
      >
        <div className="mb-5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToCandidatePortal}
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Candidate Portal</span>
          </button>
          <span className="font-mono text-xs text-slate-500">
            Analytics Portal
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Obsidian Top Header */}
          <div className="flex items-start justify-between gap-4 bg-zinc-950 px-7 py-6 text-white">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-white">
                ADMIN ACCESS
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                Enter your administrator password to open the assessment analytics workspace.
              </p>
            </div>
            <motion.div
              animate={loading ? { rotate: [0, -8, 8, 0] } : { rotate: 0 }}
              transition={{ duration: 0.45 }}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-blue-400"
            >
              <Lock className="h-5 w-5" />
            </motion.div>
          </div>

          <div className="p-7">
            <AnimatePresence>
              {sessionNotice && (
                <motion.div
                  role="status"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>{sessionNotice}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block text-sm font-medium text-slate-800"
                >
                  Administrator Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    autoFocus
                    autoComplete="current-password"
                    placeholder="Enter administrator password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-11 pl-4 text-sm text-slate-900 transition-all duration-150 placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:ring-3 focus:ring-blue-700/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-500 transition-colors hover:text-slate-800"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Login</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-6 flex items-start gap-2.5 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <p className="leading-relaxed">
                Verified server-side via Google Apps Script Properties with expiring session tokens.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
