import React, { useState } from 'react';
import { Download, Smartphone, X, Check, ArrowRight } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'compact' | 'full' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showGeneralGuide, setShowGeneralGuide] = useState(false);

  // If already installed and running standalone, hide the button
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowGeneralGuide(true);
    }
  };

  return (
    <>
      {variant === 'compact' && (
        <button
          onClick={handleInstallClick}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] font-black text-xs hover:opacity-95 shadow-md shadow-[#8ce80e]/20 active:scale-95 transition-all cursor-pointer ${className}`}
          title="Install / Download Cabzone App"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="whitespace-nowrap">Install App</span>
        </button>
      )}

      {variant === 'full' && (
        <button
          onClick={handleInstallClick}
          className={`w-full py-3 px-4 rounded-xl font-display font-bold text-xs sm:text-sm text-[#080d19] bg-gradient-to-r from-[#8ce80e] to-[#facc15] hover:opacity-95 active:scale-[0.99] transition-all shadow-lg shadow-[#8ce80e]/20 flex items-center justify-center gap-2 cursor-pointer ${className}`}
        >
          <Smartphone className="w-4 h-4 stroke-[2.5]" />
          <span>📲 Download & Install Cabzone App</span>
        </button>
      )}

      {variant === 'banner' && (
        <div className="w-full bg-gradient-to-r from-[#0f172a] via-[#15233e] to-[#0f172a] border border-[#8ce80e]/40 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-[#8ce80e]/50 p-0.5 shrink-0 overflow-hidden">
              <img
                src="/assets/aistudio/logo_7cbeb336.png"
                alt="Cabzone Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-white block truncate">
                Install Cabzone App on Phone
              </span>
              <span className="text-[10px] text-slate-400 block truncate">
                Instant one-tap ride comparison on your home screen
              </span>
            </div>
          </div>

          <button
            onClick={handleInstallClick}
            className="py-1.5 px-3 rounded-xl bg-[#8ce80e] text-[#080d19] text-xs font-bold shrink-0 hover:bg-[#a3e635] shadow transition-colors cursor-pointer"
          >
            Download
          </button>
        </div>
      )}

      {/* iOS INSTALLATION GUIDE MODAL */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-[#0f172a] border border-slate-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🍏</span>
                <h3 className="font-display font-bold text-base text-white">
                  Install on iPhone / iPad
                </h3>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <span className="font-black text-sm text-[#8ce80e]">1</span>
                <p>
                  Safari browser ke neeche wale <strong>Share</strong> icon (
                  <span className="inline-block px-1 bg-slate-800 rounded">⎋</span>) par tap karein.
                </p>
              </div>

              <div className="flex items-start gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <span className="font-black text-sm text-[#8ce80e]">2</span>
                <p>
                  Neeche scroll karein aur <strong>"Add to Home Screen"</strong> (होम स्क्रीन पर जोड़ें) select karein.
                </p>
              </div>

              <div className="flex items-start gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <span className="font-black text-sm text-[#8ce80e]">3</span>
                <p>
                  Top right me <strong>"Add"</strong> dabayein. Cabzone aapke phone par native app ki tarah install ho jayega!
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-bold text-xs hover:bg-slate-700 transition-colors"
            >
              Samajh Gaya (Done)
            </button>
          </div>
        </div>
      )}

      {/* CHROME / ANDROID DIRECT GUIDE MODAL */}
      {showGeneralGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-[#0f172a] border border-slate-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">📲</span>
                <h3 className="font-display font-bold text-base text-white">
                  Download Cabzone App
                </h3>
              </div>
              <button
                onClick={() => setShowGeneralGuide(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <span className="font-black text-sm text-[#8ce80e]">1</span>
                <p>
                  Browser ke top right <strong>three dots (⋮)</strong> menu par tap karein.
                </p>
              </div>

              <div className="flex items-start gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <span className="font-black text-sm text-[#8ce80e]">2</span>
                <p>
                  <strong>"Install app"</strong> ya <strong>"Add to Home screen"</strong> par tap karein.
                </p>
              </div>

              <div className="flex items-start gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <span className="font-black text-sm text-[#8ce80e]">3</span>
                <p>
                  App download ho jayegi aur aap direct bina browser khole Cabzone use kar sakenge!
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowGeneralGuide(false)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] font-bold text-xs hover:opacity-95"
            >
              Theek Hai (OK)
            </button>
          </div>
        </div>
      )}
    </>
  );
};
