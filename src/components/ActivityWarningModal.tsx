import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';
import { TRANSLATIONS, type Language } from '../i18n/translations';

export interface ActivityWarningPopup {
  title: string;
  message: string;
}

interface ActivityWarningModalProps {
  warning: ActivityWarningPopup | null;
  language: Language;
  tabSwitchCount: number;
  rightClickCount: number;
  onAcknowledge: () => void;
}

export function ActivityWarningModal({
  warning,
  language,
  tabSwitchCount,
  rightClickCount,
  onAcknowledge,
}: ActivityWarningModalProps) {
  const t = TRANSLATIONS[language].warning;

  const localizedTitle = warning
    ? t.titles[warning.title] || warning.title
    : '';
  const localizedMessage = warning
    ? language === 'ta' && warning.title === 'Restricted Shortcut Detected'
      ? 'தேர்வின் போது இந்த விசைப்பலகை குறுக்குவழி தடைசெய்யப்பட்டுள்ளது மற்றும் பதிவு செய்யப்பட்டது.'
      : t.messages[warning.title] || warning.message
    : '';

  return (
    <AnimatePresence>
      {warning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="activity-warning-title"
          aria-describedby="activity-warning-desc"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 6 }}
            transition={{ type: 'spring', stiffness: 440, damping: 28 }}
            className="w-full max-w-md rounded-2xl border border-amber-300 bg-white p-6 shadow-xl"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="activity-warning-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  {localizedTitle}
                </h2>
                <p
                  id="activity-warning-desc"
                  className="mt-1.5 text-sm leading-relaxed text-slate-700"
                >
                  {localizedMessage}
                </p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div>
                <dt className="text-slate-500">{t.tabSwitchesLogged}</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {tabSwitchCount}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.rightClicksLogged}</dt>
                <dd className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {rightClickCount}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex justify-end">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onAcknowledge}
                autoFocus
                className="rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                {t.acknowledge}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
