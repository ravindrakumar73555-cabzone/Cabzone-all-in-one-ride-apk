import React, { useState, useRef } from 'react';
import {
  User,
  Globe,
  ShieldAlert,
  Share2,
  KeyRound,
  Crown,
  LogOut,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Camera,
  Image as ImageIcon,
  Check,
  Copy,
  PhoneCall,
  Lock,
} from 'lucide-react';
import { Language } from '../types';
import { AppPermissionType } from '../types/permissions';
import { getPermissionStatus } from '../services/permissionService';
import { PermissionModal } from './PermissionModal';
import { OwnerConsoleModal } from './OwnerConsoleModal';
import { PWAInstallButton } from './PWAInstallButton';
import {
  AuthSession,
  UserProfile,
  saveUserProfile,
} from '../services/storage';

interface AccountScreenProps {
  language: Language;
  authSession: AuthSession | null;
  userProfile: UserProfile;
  onLanguageChange: (lang: Language) => void;
  onProfileUpdate: (profile: UserProfile) => void;
  onOpenFullSos: () => void;
  onSwitchAccount: () => void;
  onLogout: () => void;
}

type AccountSubView = 'menu' | 'profile' | 'language' | 'safety' | 'share' | 'permissions' | 'apis';

const API_DIRECTORY = [
  {
    name: 'ONDC Mobility (Buyer App API)',
    purpose: 'Direct in-app booking & live tracking for Bharat Taxi, Namma Yatri & Yatri Sathi',
    source: 'ondc.org / Partner TSP (Beckn Protocol)',
    pricing: 'Registration + per-order network fees (low/zero commission)',
  },
  {
    name: 'ElevenLabs TTS API',
    purpose: 'Natural human female voice for Cabzone Saarthi assistant',
    source: 'elevenlabs.io → Profile → API Keys (set in Settings → Secrets)',
    pricing: 'Free starter monthly quota · paid plans for scale',
  },
  {
    name: 'Google Maps / Mappls (MapmyIndia)',
    purpose: 'Accurate place autocomplete, live traffic ETA & geocoding',
    source: 'console.cloud.google.com or apis.mappls.com',
    pricing: 'Free monthly credit · pay-as-you-go above limit (OpenStreetMap/OSRM is free)',
  },
  {
    name: 'Razorpay / Cashfree Payment Gateway',
    purpose: 'Real UPI, card, wallet top-ups & automated payouts',
    source: 'dashboard.razorpay.com (needs business KYC)',
    pricing: 'Free setup · ~2% per card transaction, low/0% on standard UPI',
  },
  {
    name: 'Firebase Auth & Firestore',
    purpose: 'Real SMS OTP login, cloud user profiles & synced trip history',
    source: 'console.firebase.google.com',
    pricing: 'Generous free Spark plan · Blaze plan as users grow',
  },
  {
    name: 'Uber / Ola / Rapido Partner Programs',
    purpose: 'Official deep-link affiliate tracking & authorized booking APIs',
    source: 'developer.uber.com · developers.olacabs.com · affiliate networks',
    pricing: 'Requires registered company (Pvt Ltd / LLP) & written approval',
  },
];

export const AccountScreen: React.FC<AccountScreenProps> = ({
  language,
  authSession,
  userProfile,
  onLanguageChange,
  onProfileUpdate,
  onOpenFullSos,
  onSwitchAccount,
  onLogout,
}) => {
  const [subView, setSubView] = useState<AccountSubView>('menu');
  const [profile, setProfile] = useState<UserProfile>(userProfile);
  const [savedFlag, setSavedFlag] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [pendingPermission, setPendingPermission] = useState<AppPermissionType | null>(null);
  const [showOwnerConsole, setShowOwnerConsole] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const PLAYSTORE_URL = 'https://play.google.com/store/apps/details?id=com.cabzone.rider';

  const triggerSaved = () => {
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1800);
  };

  const handleFieldChange = (field: keyof UserProfile, value: string) => {
    const updated = saveUserProfile({ ...profile, [field]: value });
    setProfile(updated);
    onProfileUpdate(updated);
    triggerSaved();
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 240;
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          const updated = saveUserProfile({ photoUrl: dataUrl });
          setProfile(updated);
          onProfileUpdate(updated);
          triggerSaved();
        }
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const requestMedia = (type: 'camera' | 'storage') => {
    if (getPermissionStatus(type) === 'granted') {
      fileInputRef.current?.click();
    } else {
      setPendingPermission(type);
    }
  };

  const handleCopyShareLink = async () => {
    const msg = `Cabzone — Compare Ola, Uber, Rapido, inDrive & Bharat Taxi fares in one place: ${PLAYSTORE_URL}`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  const renderBackHeader = (title: string) => (
    <div className="flex items-center gap-2 pb-4 border-b border-slate-800/80">
      <button
        type="button"
        onClick={() => setSubView('menu')}
        className="min-h-[40px] min-w-[40px] -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 flex items-center justify-center cursor-pointer transition-colors"
        aria-label="Back to Account"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <h1 className="font-display font-bold text-xl text-white">{title}</h1>
      {savedFlag && (
        <span className="ml-auto text-xs font-medium text-[#8ce80e] flex items-center gap-1">
          <Check className="w-3.5 h-3.5" /> Saved
        </span>
      )}
    </div>
  );

  // MAIN GROUPED MENU (Ola / Uber / inDrive style)
  if (subView === 'menu') {
    const menuGroups: {
      heading: string;
      items: {
        id: string;
        label: string;
        subtitle: string;
        icon: React.FC<{ className?: string }>;
        onClick: () => void;
      }[];
    }[] = [
      {
        heading: language === 'hi' ? 'प्रोफ़ाइल और प्राथमिकताएं' : 'Profile & Preferences',
        items: [
          {
            id: 'profile',
            label: language === 'hi' ? 'प्रोफ़ाइल विवरण' : 'Edit Profile',
            subtitle: `${profile.name} · Age ${profile.age}`,
            icon: User,
            onClick: () => setSubView('profile'),
          },
          {
            id: 'language',
            label: language === 'hi' ? 'भाषा' : 'Language',
            subtitle: language === 'hi' ? 'हिंदी' : language === 'pa' ? 'ਪੰਜਾਬੀ' : 'English',
            icon: Globe,
            onClick: () => setSubView('language'),
          },
        ],
      },
      {
        heading: language === 'hi' ? 'सुरक्षा और शेयर' : 'Safety & Sharing',
        items: [
          {
            id: 'safety',
            label: language === 'hi' ? 'इमरजेंसी SOS और संपर्क' : 'Safety & Emergency SOS',
            subtitle: '112 · 1090 · Trusted contacts',
            icon: ShieldAlert,
            onClick: () => setSubView('safety'),
          },
          {
            id: 'share',
            label: language === 'hi' ? 'ऐप शेयर करें' : 'Share Cabzone',
            subtitle: language === 'hi' ? 'WhatsApp, SMS या लिंक कॉपी करें' : 'Invite friends via link',
            icon: Share2,
            onClick: () => setSubView('share'),
          },
          {
            id: 'permissions',
            label: language === 'hi' ? 'ऐप परमिशन' : 'App Permissions',
            subtitle: 'Location · Mic · Camera · Gallery',
            icon: Lock,
            onClick: () => setSubView('permissions'),
          },
        ],
      },
      {
        heading: language === 'hi' ? 'मालिक / एडमिन' : 'Owner & Integrations',
        items: [
          {
            id: 'apis',
            label: language === 'hi' ? 'API गाइड (कहाँ से मिलेगी)' : 'API & Setup Directory',
            subtitle: 'ONDC, Maps, ElevenLabs, Razorpay, Affiliate',
            icon: KeyRound,
            onClick: () => setSubView('apis'),
          },
          {
            id: 'owner',
            label: language === 'hi' ? 'ओनर कंट्रोल पैनल' : 'Owner Console',
            subtitle: 'Earnings, affiliate IDs & error logs',
            icon: Crown,
            onClick: () => setShowOwnerConsole(true),
          },
        ],
      },
    ];

    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24 md:pb-12">
        {/* Profile Header Row */}
        <button
          type="button"
          onClick={() => setSubView('profile')}
          className="w-full bg-[#0f172a] border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-full bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              {profile.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-6 h-6 text-[#8ce80e]" />
              )}
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-xl text-white truncate">
                {profile.name}
              </h1>
              <p className="text-xs text-slate-400 font-mono-num mt-0.5">
                {authSession ? `+91 ${authSession.mobile}` : 'Guest account'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
        </button>

        {/* Direct Android / iOS App Install Banner */}
        <PWAInstallButton variant="banner" />

        {/* Grouped Menu Sections */}
        {menuGroups.map((group) => (
          <div key={group.heading} className="space-y-2">
            <p className="text-xs font-medium text-slate-400 px-1">{group.heading}</p>
            <div className="bg-[#0f172a] border border-slate-800 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#080d19] border border-slate-800 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-slate-300" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{item.label}</p>
                        <p className="text-xs text-slate-400 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Account Actions */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
          <button
            type="button"
            onClick={onSwitchAccount}
            className="w-full min-h-[54px] px-4 flex items-center gap-3 text-sm font-medium text-slate-200 hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-slate-400" />
            <span>{language === 'hi' ? 'अकाउंट बदलें' : 'Switch account'}</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[54px] px-4 flex items-center gap-3 text-sm font-semibold text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{language === 'hi' ? 'लॉगआउट करें' : 'Log out'}</span>
          </button>
        </div>

        {showOwnerConsole && <OwnerConsoleModal onClose={() => setShowOwnerConsole(false)} />}
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5 pb-24 md:pb-12">
      {subView === 'profile' && (
        <>
          {renderBackHeader(language === 'hi' ? 'प्रोफ़ाइल विवरण' : 'Edit Profile')}
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                {profile.photoUrl ? (
                  <img src={profile.photoUrl} alt={profile.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-7 h-7 text-[#8ce80e]" />
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => requestMedia('storage')}
                  className="min-h-[40px] px-3.5 rounded-lg bg-[#080d19] border border-slate-700 hover:border-[#8ce80e] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#8ce80e]" />
                  <span>Gallery</span>
                </button>
                <button
                  type="button"
                  onClick={() => requestMedia('camera')}
                  className="min-h-[40px] px-3.5 rounded-lg bg-[#080d19] border border-slate-700 hover:border-[#8ce80e] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#8ce80e]" />
                  <span>Camera</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className="w-full min-h-[44px] px-3.5 bg-[#080d19] border border-slate-800 focus:border-[#8ce80e] rounded-xl text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1">Age</label>
                <input
                  type="number"
                  min={12}
                  max={100}
                  value={profile.age}
                  onChange={(e) => handleFieldChange('age', e.target.value)}
                  className="w-full min-h-[44px] px-3.5 bg-[#080d19] border border-slate-800 focus:border-[#8ce80e] rounded-xl text-sm text-white font-mono-num outline-none"
                />
              </div>
            </div>
          </div>
        </>
      )}

      {subView === 'language' && (
        <>
          {renderBackHeader(language === 'hi' ? 'भाषा चुनें' : 'Language')}
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
            {(
              [
                { code: 'en', label: 'English', desc: 'Standard interface' },
                { code: 'hi', label: 'हिंदी', desc: 'सरल हिंदी भाषा' },
                { code: 'pa', label: 'ਪੰਜਾਬੀ', desc: 'ਪੰਜਾਬੀ ਭਾਸ਼ਾ' },
              ] as { code: Language; label: string; desc: string }[]
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                className="w-full min-h-[60px] px-4 flex items-center justify-between text-left hover:bg-slate-800/40 cursor-pointer transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{opt.label}</p>
                  <p className="text-xs text-slate-400">{opt.desc}</p>
                </div>
                {language === opt.code && <Check className="w-5 h-5 text-[#8ce80e]" />}
              </button>
            ))}
          </div>
        </>
      )}

      {subView === 'safety' && (
        <>
          {renderBackHeader(language === 'hi' ? 'सुरक्षा और SOS' : 'Safety & Emergency SOS')}
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { num: '112', label: 'Police / All' },
                { num: '1090', label: 'Women Help' },
                { num: '100', label: 'Control Room' },
              ].map((h) => (
                <a
                  key={h.num}
                  href={`tel:${h.num}`}
                  className="min-h-[56px] rounded-xl bg-rose-950/35 hover:bg-rose-950/60 border border-rose-900/70 flex flex-col items-center justify-center text-white text-center transition-colors"
                >
                  <span className="font-mono-num font-bold text-sm flex items-center gap-1">
                    <PhoneCall className="w-3.5 h-3.5 text-rose-400" /> {h.num}
                  </span>
                  <span className="text-[11px] text-rose-200">{h.label}</span>
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={onOpenFullSos}
              className="w-full min-h-[48px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm cursor-pointer transition-colors"
            >
              Manage Emergency Contacts & SOS
            </button>
          </div>
        </>
      )}

      {subView === 'share' && (
        <>
          {renderBackHeader(language === 'hi' ? 'Cabzone शेयर करें' : 'Share Cabzone')}
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              Share Cabzone with friends and family so they can compare estimated fares across Ola, Uber, Rapido, inDrive, and Bharat Taxi.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const msg = encodeURIComponent(`Compare rides across Ola, Uber, Rapido & Bharat Taxi on Cabzone: ${PLAYSTORE_URL}`);
                  window.open(`https://api.whatsapp.com/send?text=${msg}`, '_blank', 'noopener,noreferrer');
                }}
                className="min-h-[44px] rounded-xl bg-[#8ce80e] text-[#080d19] font-bold text-sm cursor-pointer"
              >
                WhatsApp
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-[#8ce80e]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Copied' : 'Copy link'}</span>
              </button>
            </div>
          </div>
        </>
      )}

      {subView === 'permissions' && (
        <>
          {renderBackHeader(language === 'hi' ? 'ऐप परमिशन' : 'App Permissions')}
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
            {(['location', 'microphone', 'camera', 'storage'] as AppPermissionType[]).map((perm) => {
              const status = getPermissionStatus(perm);
              return (
                <div key={perm} className="min-h-[58px] px-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white capitalize">{perm}</p>
                    <p className="text-xs text-slate-400">Status: {status}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingPermission(perm)}
                    className="min-h-[38px] px-3 rounded-lg bg-[#080d19] border border-slate-700 hover:border-[#8ce80e] text-xs font-medium text-white cursor-pointer"
                  >
                    {status === 'granted' ? 'Review' : 'Allow'}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {subView === 'apis' && (
        <>
          {renderBackHeader(language === 'hi' ? 'API और सेटअप गाइड' : 'API & Setup Directory')}
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
            {API_DIRECTORY.map((api) => (
              <div key={api.name} className="p-4 space-y-1">
                <h3 className="text-sm font-semibold text-white">{api.name}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{api.purpose}</p>
                <p className="text-xs text-slate-400">
                  Where: <span className="text-slate-200">{api.source}</span>
                </p>
                <p className="text-xs text-[#8ce80e]">{api.pricing}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {pendingPermission && (
        <PermissionModal
          permissionType={pendingPermission}
          onGranted={() => {
            const wasMedia = pendingPermission === 'camera' || pendingPermission === 'storage';
            setPendingPermission(null);
            if (wasMedia) fileInputRef.current?.click();
          }}
          onDenied={() => setPendingPermission(null)}
          onClose={() => setPendingPermission(null)}
        />
      )}
    </div>
  );
};
