import { useEffect, useRef } from 'react';
import type { ActivityEventType, ActivityLogEntry } from '../types/assessment';

interface UseBrowserActivityMonitorOptions {
  enabled: boolean;
  onActivityEvent: (
    entry: ActivityLogEntry,
    warning: { title: string; message: string },
    countsDelta: { tabSwitch?: number; rightClick?: number }
  ) => void;
}

function createEventId(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `EVT-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export function useBrowserActivityMonitor({
  enabled,
  onActivityEvent,
}: UseBrowserActivityMonitorOptions) {
  const callbackRef = useRef(onActivityEvent);
  callbackRef.current = onActivityEvent;

  const lastVisibilityHideAtRef = useRef<number>(0);
  const lastBlurAtRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    const emit = (
      eventType: ActivityEventType,
      description: string,
      warningTitle: string,
      warningMessage: string,
      countsDelta: { tabSwitch?: number; rightClick?: number } = {}
    ) => {
      callbackRef.current(
        {
          id: createEventId(),
          eventType,
          timestamp: new Date().toISOString(),
          description,
        },
        { title: warningTitle, message: warningMessage },
        countsDelta
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        lastVisibilityHideAtRef.current = Date.now();
        emit(
          'TAB_SWITCH',
          'Candidate switched away from the assessment tab (Page Visibility API hidden).',
          'Tab Switch Warning',
          'You switched away from the assessment tab. This event has been recorded to your activity log. Please stay on this tab.',
          { tabSwitch: 1 }
        );
      }
    };

    const handleWindowBlur = () => {
      const now = Date.now();
      // Avoid double-logging when a tab switch triggers both visibilitychange and blur
      if (now - lastVisibilityHideAtRef.current < 500) {
        return;
      }
      // Debounce rapid repeated blur events
      if (now - lastBlurAtRef.current < 800) {
        return;
      }
      lastBlurAtRef.current = now;

      if (document.visibilityState === 'visible') {
        emit(
          'WINDOW_BLUR',
          'Assessment browser window lost focus while tab remained visible.',
          'Window Focus Warning',
          'The assessment window lost focus. This activity has been recorded. Keep focus on the assessment window.'
        );
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      emit(
        'RIGHT_CLICK_ATTEMPT',
        'Candidate attempted to open context menu via right-click during active test.',
        'Right-Click Disabled',
        'Right-click is disabled during the assessment and this attempt has been logged. Copy and paste via keyboard shortcuts (Ctrl+C / Ctrl+V) remain allowed.',
        { rightClick: 1 }
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;

      // Copy/paste/cut (Ctrl/Cmd + C, V, X) are explicitly allowed without restriction
      if (isCtrlOrCmd && !e.shiftKey && !e.altKey && ['c', 'v', 'x'].includes(key)) {
        return;
      }

      let detectedShortcut: string | null = null;

      if (e.key === 'F12') {
        detectedShortcut = 'F12';
      } else if (isCtrlOrCmd && e.shiftKey && ['i', 'j', 'c'].includes(key)) {
        detectedShortcut = `${e.metaKey ? 'Cmd' : 'Ctrl'}+Shift+${key.toUpperCase()}`;
      } else if (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(key)) {
        detectedShortcut = `Cmd+Option+${key.toUpperCase()}`;
      } else if (isCtrlOrCmd && key === 'u') {
        detectedShortcut = `${e.metaKey ? 'Cmd' : 'Ctrl'}+U`;
      }

      if (detectedShortcut) {
        e.preventDefault();
        emit(
          'DEVTOOLS_SHORTCUT',
          `Detectable developer-tools or view-source shortcut attempted (${detectedShortcut}).`,
          'Restricted Shortcut Detected',
          `Keyboard shortcut (${detectedShortcut}) is restricted during the assessment and has been logged.`
        );
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled]);
}
