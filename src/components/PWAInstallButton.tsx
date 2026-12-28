import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'card' ? (
        <div className="bk-glass rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/15 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#18122b] dark:text-[#f5f3ff]">
                Install BK EDITOR on Android & Mobile
              </h3>
              <p className="mt-1 text-xs text-[#64597c] dark:text-[#a89dc4] leading-relaxed">
                Runs full-screen like a native app with fast launch, offline prompt library access, and one-tap studio controls.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="bk-purple-btn rounded-xl px-4 py-2.5 text-xs whitespace-nowrap shrink-0 flex items-center justify-center gap-2 min-h-[42px]"
          >
            <Download className="w-4 h-4" />
            {isInstallable ? 'Install App' : 'How to Install'}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white/70 dark:bg-[#171127]/80 px-3.5 py-2 text-xs font-medium text-[#2c2146] dark:text-[#e9d5ff] hover:border-[#7c3aed]/50 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Download className="w-3.5 h-3.5 text-[#7c3aed] dark:text-[#c084fc]" />
          {isInstallable ? 'Install App' : 'Install Android App'}
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Install BK EDITOR"
        >
          <div className="bk-glass-strong w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-[#18122b] dark:text-[#f5f3ff]">
                  Install BK EDITOR
                </h3>
                <p className="mt-1 text-xs text-[#64597c] dark:text-[#a89dc4]">
                  Add to your home screen for a native app experience.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-2 rounded-lg text-[#64597c] hover:text-[#18122b] dark:text-[#a89dc4] dark:hover:text-white min-w-[40px] min-h-[40px] flex items-center justify-center"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-[#352a52] dark:text-[#dcd3f5]">
              {isIOS ? (
                <ol className="space-y-2.5 list-decimal list-inside">
                  <li>Tap the <strong>Share</strong> icon in Safari.</li>
                  <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                  <li>Tap <strong>Add</strong> to launch BK EDITOR full-screen.</li>
                </ol>
              ) : (
                <ol className="space-y-2.5 list-decimal list-inside">
                  <li>Open this studio in <strong>Chrome on Android</strong> (or Edge/Chrome desktop).</li>
                  <li>Tap the browser menu (<strong>⋮</strong>) and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                  <li>For a Play Store APK/AAB bundle, wrap the deployed HTTPS URL using <strong>Bubblewrap (TWA)</strong> or <strong>Capacitor</strong> — the web manifest, service worker, and maskable icons are already ready.</li>
                </ol>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full bk-purple-btn rounded-xl py-2.5 text-sm min-h-[44px]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
