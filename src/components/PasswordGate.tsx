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
  UserCheck,
} from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { verifyTestPassword } from '../services/appsScriptClient';
import type { CandidateInfo, TestConfig } from '../types/assessment';

interface PasswordGateProps {
  candidate: CandidateInfo;
  language: Language;
  onBack: () => void;
  onVerified: (password: string, testConfig: TestConfig) => void;
  onOpenSetupGuide: () => void;
}

export function PasswordGate({
  candidate,
  language,
  onBack,
  onVerified,
  onOpenSetupGuide,
}: PasswordGateProps) {
  const t = TRANSLATIONS[language].passwordGate;

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!password.trim()) {
      setError(t.errEmpty);
      return;
    }

    setSubmitting(true);
    try {
      const response = await verifyTestPassword(candidate, password);
      if (!response.ok || !response.testConfig) {
        setError(response.error || t.errInvalid);
        return;
      }
      onVerified(password, response.testConfig);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errInvalid);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-12"
    >
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Top Obsidian Header */}
        <div className="relative flex items-center justify-between gap-4 overflow-hidden bg-zinc-950 px-7 py-7 text-white sm:px-8">
          <div className="relative z-10">
            <p className="text-xs font-semibold text-blue-400">{t.stepTag}</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold text-white text-balance">
              {t.title}
            </h1>
          </div>
          <motion.div
            animate={
              submitting
                ? { scale: [1, 1.08, 1], rotate: [0, -4, 4, 0] }
                : { scale: 1, rotate: 0 }
            }
            transition={{ duration: 0.45 }}
            className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-blue-400"
          >
            <Lock className="h-5 w-5" />
          </motion.div>
        </div>

        <div className="p-7 sm:p-8">
          {/* Registered Candidate Summary */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.08 }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-700">
                <UserCheck className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-900">{candidate.fullName}</p>
                <p className="text-xs text-slate-600">
                  {[candidate.email, candidate.mobileNumber].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.editDetails}</span>
            </button>
          </motion.div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="assessment-password"
                className="block text-sm font-medium text-slate-800"
              >
                {t.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="assessment-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  autoFocus
                  placeholder={t.passwordPlaceholder}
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
              <p className="mt-2 text-xs text-slate-500">{t.serverNote}</p>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>{error}</span>
                  </div>
                  {error.toLowerCase().includes('not configured') && (
                    <div>
                      <button
                        type="button"
                        onClick={onOpenSetupGuide}
                        className="text-xs font-semibold text-red-900 underline"
                      >
                        {t.openSetupGuide}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between border-t border-slate-100 pt-5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onBack}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t.backButton}</span>
              </motion.button>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                disabled={submitting}
                className="group inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t.verifying}</span>
                  </>
                ) : (
                  <>
                    <span>{t.verifyButton}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
