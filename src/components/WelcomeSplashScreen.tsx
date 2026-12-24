import React, { useEffect, useState } from 'react';
import { Sparkles, Navigation, ArrowRight, ShieldCheck } from 'lucide-react';
import { UserProfile, AuthSession } from '../services/storage';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';

interface WelcomeSplashScreenProps {
  language: Language;
  authSession: AuthSession | null;
  userProfile?: UserProfile;
  durationMs?: number;
  onComplete: () => void;
}

export const WelcomeSplashScreen: React.FC<WelcomeSplashScreenProps> = ({
  language,
  authSession,
  userProfile,
  durationMs = 3000,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Connecting to Live GPS...');
  const t = TRANSLATIONS[language];

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(pct);

      if (pct < 35) {
        setStatusText('Connecting to Live GPS & Maps...');
      } else if (pct < 70) {
        setStatusText('Syncing Uber, Ola, Rapido & inDrive fares...');
      } else if (pct < 95) {
        setStatusText('Ready! Opening Ride Search...');
      } else {
        setStatusText('Welcome to Cabzone!');
      }

      if (elapsed >= durationMs) {
        clearInterval(interval);
        onComplete();
      }
    }, 40);

    return () => clearInterval(interval);
  }, [durationMs, onComplete]);

  const userName = userProfile?.name?.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080d19] px-4 overflow-hidden select-none">
      {/* Background radial glowing effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#8ce80e]/15 rounded-full blur-[100px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 w-80 h-80 bg-[#facc15]/10 rounded-full blur-[90px] pointer-events-none" />

      {/* Decorative Grid Lines */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #8ce80e 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 w-full max-w-sm flex flex-col items-center text-center">
        {/* Pulsing Concentric Aura with App Logo */}
        <div className="relative mb-6">
          {/* Animated Wave Rings */}
          <div className="absolute -inset-4 rounded-3xl bg-[#8ce80e]/20 blur-md animate-ping opacity-30" />
          <div className="absolute -inset-2 rounded-3xl border border-[#8ce80e]/40 animate-pulse" />

          {/* Logo Frame */}
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-slate-900/90 border-2 border-[#8ce80e] p-2 shadow-[0_0_40px_rgba(140,232,14,0.4)] flex items-center justify-center transform transition-transform hover:scale-105 duration-300">
            <img
              src="/assets/aistudio/logo_7cbeb336.png"
              alt="Cabzone Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow-md"
            />
          </div>

          {/* India Flag Pill Badge */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#080d19] border border-[#8ce80e]/60 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-lg">
            <span className="text-[10px]">🇮🇳</span>
            <span className="text-[10px] font-black text-[#8ce80e] tracking-wider uppercase">
              India
            </span>
          </div>
        </div>

        {/* WELCOME CABZONE HEADING */}
        <div className="space-y-1.5 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8ce80e]/10 border border-[#8ce80e]/30 text-[#8ce80e] text-xs font-bold uppercase tracking-wider mb-1 animate-bounce">
            <Sparkles className="w-3.5 h-3.5 text-[#facc15]" />
            <span>Welcome Cabzone</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-display font-black tracking-tight text-white">
            CAB<span className="text-[#8ce80e]">ZONE</span>
          </h1>

          <p className="text-xs sm:text-sm text-[#facc15] font-semibold tracking-wide">
            {t.slogan || 'Sabse Sasta, Sabse Tez'}
          </p>

          {userName ? (
            <p className="text-sm text-slate-200 font-medium pt-1">
              Namaste, <span className="text-[#8ce80e] font-bold">{userName}</span> 👋
            </p>
          ) : authSession?.mobile ? (
            <p className="text-xs text-slate-400 font-mono-num pt-1">
              +91 {authSession.mobile}
            </p>
          ) : null}
        </div>

        {/* 3 SECOND PROGRESS BAR */}
        <div className="w-full bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-sm space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium truncate flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#8ce80e] animate-ping inline-block" />
              {statusText}
            </span>
            <span className="text-[#8ce80e] font-mono-num font-bold">{progress}%</span>
          </div>

          {/* Glowing bar */}
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8ce80e] via-[#facc15] to-[#8ce80e] shadow-[0_0_12px_rgba(140,232,14,0.6)] transition-all duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8ce80e]" />
              <span>Verified Session</span>
            </div>

            {/* Direct Instant Enter button */}
            <button
              type="button"
              onClick={onComplete}
              className="text-[11px] font-bold text-[#8ce80e] hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Skip</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <p className="text-[10px] text-slate-500 mt-5 tracking-wide">
          All-in-One Smart Ride Comparison & Booking
        </p>
      </div>
    </div>
  );
};
