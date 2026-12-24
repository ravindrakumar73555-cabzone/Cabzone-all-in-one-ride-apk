import React, { useState, useEffect } from 'react';
import { User, ArrowLeft, Wallet } from 'lucide-react';
import { Language } from '../types';
import { BANNER_ADS, TRANSLATIONS } from '../data/mockData';
import { AuthSession, getUserProfile, UserProfile, getWalletBalance } from '../services/storage';
import { PWAInstallButton } from './PWAInstallButton';

export type AppScreen =
  | 'login'
  | 'dashboard'
  | 'price_matrix'
  | 'active_ride'
  | 'rides'
  | 'wallet'
  | 'account';

interface HeaderProps {
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  authSession: AuthSession | null;
  currentScreen?: AppScreen;
  userProfile?: UserProfile;
  walletBalance?: number;
  canStepBack?: boolean;
  onStepBack?: () => void;
  onLogout?: () => void;
  onNavigateHome?: () => void;
  onOpenProfile?: () => void;
  onOpenWallet?: () => void;
  onNavigateToLogin?: () => void;
  onNavigateToDashboard?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  userProfile,
  walletBalance,
  canStepBack,
  onStepBack,
  onNavigateHome,
  onOpenProfile,
  onOpenWallet,
}) => {
  const [adIndex, setAdIndex] = useState(0);
  const profile = userProfile || getUserProfile();
  const t = TRANSLATIONS[language];
  const displayWallet = walletBalance !== undefined ? walletBalance : getWalletBalance();

  // Rotate high-value banner ads smoothly every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setAdIndex((prev) => (prev + 1) % BANNER_ADS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const currentAd = BANNER_ADS[adIndex];

  return (
    <header className="relative z-30 w-full bg-[#080d19]/95 backdrop-blur-md border-b border-slate-800/80 px-2.5 sm:px-4 py-2 shadow-lg shadow-black/40">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-1.5 sm:gap-3">
        {/* 1. LEFT SIDE: Optional In-App Step-by-Step Back Button + Cabzone Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {canStepBack && onStepBack && (
            <button
              type="button"
              onClick={onStepBack}
              className="py-1 px-2 sm:px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 hover:text-[#8ce80e] border border-slate-700 hover:border-[#8ce80e]/60 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-md"
              title="एक कदम पीछे जाएं (Step Back)"
              aria-label="वापस जाएं"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#8ce80e]" />
              <span className="text-[11px] sm:text-xs">वापस</span>
            </button>
          )}

          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 sm:gap-2 text-left group shrink-0 focus:outline-none cursor-pointer"
            title="Cabzone Home"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden bg-slate-900 border border-[#8ce80e]/50 p-0.5 shadow-[0_0_12px_rgba(140,232,14,0.25)] group-hover:border-[#8ce80e] transition-all shrink-0">
              <img
                src="/assets/aistudio/logo_7cbeb336.png"
                alt="Cabzone Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-1">
                <span className="font-display font-black text-base sm:text-lg tracking-tight text-white group-hover:text-[#8ce80e] transition-colors">
                  Cabzone
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#8ce80e] shadow-[0_0_6px_#8ce80e]" />
              </div>
              <span className="text-[9px] sm:text-[10px] font-semibold text-[#facc15] tracking-wide mt-0.5 whitespace-nowrap">
                {t.slogan}
              </span>
            </div>
          </button>
        </div>

        {/* 2. MIDDLE AREA: BANNER AD */}
        <div className="flex-1 min-w-0 mx-1 sm:mx-2">
          <div className="w-full rounded-xl bg-gradient-to-r from-slate-900 via-slate-800/90 to-slate-900 border border-slate-700/70 hover:border-[#8ce80e]/40 px-2 py-1 flex items-center justify-between gap-1.5 shadow-inner transition-colors">
            <div className="flex items-center gap-1.5 min-w-0 truncate">
              <span className="bg-[#8ce80e]/20 border border-[#8ce80e]/50 text-[#8ce80e] text-[8px] sm:text-[9px] font-bold px-1 sm:px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0">
                {t.ad_tag}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-100 truncate">
                {currentAd.headline}
              </span>
              <span className="text-[10px] text-slate-400 hidden lg:inline truncate">
                · {currentAd.tagline}
              </span>
            </div>

            <span className="text-[9px] sm:text-[11px] font-bold text-[#facc15] hover:text-[#fde047] whitespace-nowrap shrink-0 cursor-pointer">
              {currentAd.linkText} →
            </span>
          </div>
        </div>

        {/* 3. RIGHT SIDE: Install App, Wallet & Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton variant="compact" className="hidden md:flex" />

          <button
            onClick={onOpenWallet || onOpenProfile}
            type="button"
            className="flex items-center gap-1.5 py-1 px-2 sm:px-2.5 rounded-full bg-[#8ce80e]/15 hover:bg-[#8ce80e]/25 border border-[#8ce80e]/40 text-[#8ce80e] transition-all active:scale-95 cursor-pointer shadow-sm"
            title="कैबज़ोन वॉलेट (Cabzone Wallet)"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span className="text-xs font-mono-num font-bold">₹{displayWallet}</span>
          </button>

          <button
            onClick={onOpenProfile}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-[#8ce80e] transition-all shadow-sm cursor-pointer group shrink-0 active:scale-95"
            title="Profile"
            aria-label="Profile"
          >
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt="Profile"
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover border-2 border-[#8ce80e] shadow-[0_0_10px_rgba(140,232,14,0.4)]"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#8ce80e]/15 border border-[#8ce80e]/40 flex items-center justify-center text-[#8ce80e] group-hover:bg-[#8ce80e]/25 transition-colors">
                <User className="w-4 h-4 text-[#8ce80e]" />
              </div>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
