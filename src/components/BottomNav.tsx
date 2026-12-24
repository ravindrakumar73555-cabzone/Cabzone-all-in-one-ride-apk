import React from 'react';
import { Home, Clock, Wallet, User } from 'lucide-react';
import { Language } from '../types';
import { AppScreen } from './Header';

interface BottomNavProps {
  language: Language;
  currentScreen: AppScreen;
  hasActiveRide: boolean;
  onNavigate: (screen: AppScreen) => void;
}

const TAB_LABELS: Record<Language, { home: string; rides: string; wallet: string; account: string }> = {
  en: { home: 'Home', rides: 'Activity', wallet: 'Wallet', account: 'Profile' },
  hi: { home: 'होम', rides: 'एक्टिविटी', wallet: 'वॉलेट', account: 'प्रोफ़ाइल' },
  pa: { home: 'ਹੋਮ', rides: 'ਐਕਟੀਵਿਟੀ', wallet: 'ਵਾਲਿਟ', account: 'ਪ੍ਰੋਫਾਈਲ' },
};

export const BottomNav: React.FC<BottomNavProps> = ({
  language,
  currentScreen,
  hasActiveRide,
  onNavigate,
}) => {
  const labels = TAB_LABELS[language];

  const isHome =
    currentScreen === 'dashboard' ||
    currentScreen === 'price_matrix' ||
    currentScreen === 'active_ride';

  const tabs: {
    id: string;
    label: string;
    icon: React.FC<{ className?: string }>;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: labels.home,
      icon: Home,
      active: isHome,
      onClick: () => onNavigate(hasActiveRide ? 'active_ride' : 'dashboard'),
    },
    {
      id: 'rides',
      label: labels.rides,
      icon: Clock,
      active: currentScreen === 'rides',
      onClick: () => onNavigate('rides'),
    },
    {
      id: 'wallet',
      label: labels.wallet,
      icon: Wallet,
      active: currentScreen === 'wallet',
      onClick: () => onNavigate('wallet'),
    },
    {
      id: 'account',
      label: labels.account,
      icon: User,
      active: currentScreen === 'account',
      onClick: () => onNavigate('account'),
    },
  ];

  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 h-16 bg-[#080d19]/95 backdrop-blur-md border-t border-slate-800/90 shadow-[0_-4px_24px_rgba(0,0,0,0.45)]"
    >
      <div className="max-w-2xl mx-auto h-full grid grid-cols-4 items-center px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer relative ${
                tab.active ? 'text-[#8ce80e]' : 'text-slate-400 hover:text-slate-200'
              }`}
              aria-current={tab.active ? 'page' : undefined}
            >
              {tab.active && (
                <span className="absolute top-0.5 w-8 h-0.5 rounded-full bg-gradient-to-r from-[#8ce80e] to-[#facc15] shadow-[0_0_8px_#8ce80e]" />
              )}
              <Icon className={`w-5 h-5 ${tab.active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              <span className={`text-[11px] leading-none tracking-tight whitespace-nowrap ${tab.active ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
