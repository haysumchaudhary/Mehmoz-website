'use client';

import { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration is non-blocking
    });
  }, []);

  return null;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(ua) && !standalone);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  async function triggerInstall() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    if (isIos) {
      setShowIosGuide(true);
    }
  }

  return {
    canInstall: !isStandalone && (Boolean(deferredPrompt) || isIos),
    isStandalone,
    triggerInstall,
    showIosGuide,
    closeIosGuide: () => setShowIosGuide(false),
  };
}

export function PwaInstallButton({
  label,
  compact = false,
}: {
  label: string;
  compact?: boolean;
}) {
  const { canInstall, triggerInstall, showIosGuide, closeIosGuide } = usePwaInstall();

  if (!canInstall) return null;

  return (
    <>
      <button
        type="button"
        onClick={triggerInstall}
        className={`inline-flex items-center gap-1.5 rounded-full border border-ink bg-white font-semibold text-ink transition hover:bg-ink hover:text-white ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
        }`}
      >
        <Download className="h-3.5 w-3.5" />
        <span>{label}</span>
      </button>

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
        >
          <div className="w-full max-w-sm rounded-2xl border-2 border-ink bg-white p-5 shadow-ink">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-5 w-5 text-ink" />
                <h3 className="text-base font-bold text-ink">Install MEHMOZ App</h3>
              </div>
              <button
                type="button"
                onClick={closeIosGuide}
                className="rounded-lg p-1 text-ink-subtle hover:bg-paper-warm hover:text-ink"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              On iPhone or iPad Safari, tap the <strong>Share</strong> icon in the toolbar, then tap{' '}
              <strong>Add to Home Screen</strong> to install MEHMOZ as an app.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
