import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import type { CandidateInfo } from '../types/assessment';

interface CandidateRegistrationProps {
  initialCandidate: CandidateInfo;
  isConfigured: boolean;
  language: Language;
  onOpenSetupGuide: () => void;
  onComplete: (candidate: CandidateInfo) => void;
}

type OverviewTab = 'format' | 'scoring' | 'monitoring';

export function CandidateRegistration({
  initialCandidate,
  isConfigured,
  language,
  onOpenSetupGuide,
  onComplete,
}: CandidateRegistrationProps) {
  const t = TRANSLATIONS[language].registration;

  const [fullName, setFullName] = useState(initialCandidate.fullName);
  const [email, setEmail] = useState(initialCandidate.email);
  const [mobileNumber, setMobileNumber] = useState(initialCandidate.mobileNumber);
  const [activeTab, setActiveTab] = useState<OverviewTab>('format');
  const [error, setError] = useState<string | null>(null);

  const tabDetails: Record<OverviewTab, { heading: string; points: string[] }> = {
    format: {
      heading: t.formatHeading,
      points: t.formatPoints,
    },
    scoring: {
      heading: t.scoringHeading,
      points: t.scoringPoints,
    },
    monitoring: {
      heading: t.monitoringHeading,
      points: t.monitoringPoints,
    },
  };

  const isNameValid = fullName.trim().length >= 2;
  const trimmedEmail = email.trim();
  const isEmailValid =
    trimmedEmail.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
  const mobileDigits = mobileNumber.trim().replace(/[^\d]/g, '');
  const isMobileValid = mobileDigits.length >= 7 && mobileDigits.length <= 15;
  const hasValidContact = isEmailValid || isMobileValid;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const cleanedEmail = email.trim();
    const cleanedMobile = mobileNumber.trim();

    if (trimmedName.length < 2) {
      setError(t.errName);
      return;
    }

    if (!cleanedEmail && !cleanedMobile) {
      setError(t.errContactMissing);
      return;
    }

    if (cleanedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setError(t.errEmailInvalid);
      return;
    }

    if (cleanedMobile) {
      const digitsOnly = cleanedMobile.replace(/[^\d]/g, '');
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        setError(t.errMobileInvalid);
        return;
      }
    }

    onComplete({
      fullName: trimmedName,
      email: cleanedEmail,
      mobileNumber: cleanedMobile,
    });
  };

  const specs = [
    {
      icon: HelpCircle,
      iconClass: 'text-blue-400',
      label: t.totalQuestions,
      value: t.questionsCount,
      mono: true,
    },
    {
      icon: Clock,
      iconClass: 'text-blue-400',
      label: t.timeLimit,
      value: t.durationText,
      mono: true,
    },
    {
      icon: Award,
      iconClass: 'text-emerald-400',
      label: t.maxScore,
      value: t.marksText,
      mono: true,
    },
    {
      icon: Sparkles,
      iconClass: 'text-blue-400',
      label: t.resultDelivery,
      value: t.instantLogged,
      mono: false,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:py-10"
    >
      {!isConfigured && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Google Apps Script Endpoint Not Connected
              </p>
              <p className="mt-0.5 text-sm text-amber-800">
                Configure <code className="font-mono text-xs">VITE_APPS_SCRIPT_URL</code> or open the Setup Guide to link your Google Sheet before starting an assessment.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSetupGuide}
            className="rounded-lg bg-amber-900 px-4 py-2 text-xs font-medium text-white transition-all duration-150 hover:bg-amber-950 active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            Open Setup Guide
          </button>
        </motion.div>
      )}

      {/* Top Architectural Obsidian Hero + 4-Metric Spec Strip */}
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-white shadow-lg shadow-slate-950/10">
        <div className="relative overflow-hidden px-7 py-8 sm:px-9 sm:py-10">
          {/* Subtle Architectural Geometric SVG Backdrop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 320"
            className="animate-slow-rotate pointer-events-none absolute -top-24 -right-20 h-72 w-72 text-zinc-800/70"
            fill="none"
          >
            <circle cx="160" cy="160" r="140" stroke="currentColor" strokeWidth="1" strokeDasharray="6 8" />
            <circle cx="160" cy="160" r="102" stroke="currentColor" strokeWidth="1" />
            <circle cx="160" cy="160" r="64" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
            <line x1="20" y1="160" x2="300" y2="160" stroke="currentColor" strokeWidth="0.75" />
            <line x1="160" y1="20" x2="160" y2="300" stroke="currentColor" strokeWidth="0.75" />
          </svg>

          <div className="relative z-10 max-w-3xl">
            <motion.p
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="text-xs font-semibold text-blue-400"
            >
              {t.stepTag}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="mt-2.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12] text-balance"
            >
              {t.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.16 }}
              className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]"
            >
              {t.subtitle}
            </motion.p>
          </div>
        </div>

        <dl className="grid grid-cols-2 divide-x divide-y divide-zinc-800 border-t border-zinc-800 bg-zinc-900/70 sm:grid-cols-4 sm:divide-y-0">
          {specs.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.12 + idx * 0.05 }}
                className="p-4 sm:px-6 sm:py-5 transition-colors duration-200 hover:bg-zinc-900"
              >
                <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <Icon className={`h-3.5 w-3.5 ${item.iconClass}`} />
                  <span>{item.label}</span>
                </dt>
                <dd
                  className={`mt-1.5 text-base font-bold text-white sm:text-lg ${
                    item.mono ? 'font-mono tabular-nums' : ''
                  }`}
                >
                  {item.value}
                </dd>
              </motion.div>
            );
          })}
        </dl>
      </section>

      {/* Main Workspace: Registration Form (Left) + Interactive Guide (Right) */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Primary Candidate Registration Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8 lg:col-span-7"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {t.formTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{t.formSubtitle}</p>
              </div>
              <AnimatePresence>
                {isNameValid && hasValidContact && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{t.readyBadge}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="candidate-full-name"
                    className="block text-sm font-medium text-slate-800"
                  >
                    {t.fullNameLabel} <span className="text-red-600">*</span>
                  </label>
                  <AnimatePresence>
                    {isNameValid && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="group relative mt-1.5">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-700" />
                  <input
                    id="candidate-full-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 transition-all duration-150 placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:ring-3 focus:ring-blue-700/15 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="candidate-email"
                      className="block text-sm font-medium text-slate-800"
                    >
                      {t.emailLabel}
                    </label>
                    <AnimatePresence>
                      {isEmailValid && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="group relative mt-1.5">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-700" />
                    <input
                      id="candidate-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder={t.emailPlaceholder}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 transition-all duration-150 placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:ring-3 focus:ring-blue-700/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="candidate-mobile"
                      className="block text-sm font-medium text-slate-800"
                    >
                      {t.mobileLabel}
                    </label>
                    <AnimatePresence>
                      {isMobileValid && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="group relative mt-1.5">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-700" />
                    <input
                      id="candidate-mobile"
                      type="tel"
                      autoComplete="tel"
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder={t.mobilePlaceholder}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 transition-all duration-150 placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:ring-3 focus:ring-blue-700/15 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500">{t.contactRequirement}</p>

              <AnimatePresence>
                {error && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-end border-t border-slate-100 pt-5">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-800 sm:w-auto"
                >
                  <span>{t.submitButton}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                </motion.button>
              </div>
            </form>
          </div>
        </motion.div>

        {/* Right: Assessment Guide Deck */}
        <motion.aside
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8 lg:col-span-5"
        >
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              {t.guideTitle}
            </h2>

            <div
              role="tablist"
              aria-label="Assessment details"
              className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
            >
              {(
                [
                  { id: 'format', label: t.tabFormat },
                  { id: 'scoring', label: t.tabScoring },
                  { id: 'monitoring', label: t.tabMonitoring },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                      isActive ? 'text-slate-950' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="guide-active-tab"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 min-h-[168px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${language}-${activeTab}`}
                  role="tabpanel"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {tabDetails[activeTab].heading}
                  </p>
                  <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
                    {tabDetails[activeTab].points.map((point, idx) => (
                      <motion.li
                        key={idx}
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.04 }}
                        className="flex items-start gap-2.5"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md bg-blue-700/10 font-mono text-[10px] font-bold text-blue-700 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{point}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
            <p className="leading-relaxed">{t.privacyNote}</p>
          </div>
        </motion.aside>
      </div>
    </motion.div>
  );
}
