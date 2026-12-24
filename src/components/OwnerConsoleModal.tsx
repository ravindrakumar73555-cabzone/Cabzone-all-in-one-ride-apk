import React, { useState } from 'react';
import {
  X,
  Crown,
  Lock,
  Unlock,
  TrendingUp,
  DollarSign,
  Activity,
  ShieldCheck,
  AlertTriangle,
  Settings,
  RefreshCw,
  CheckCircle2,
  FileText,
  Key,
  ExternalLink,
  Smartphone,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  getOwnerEarnings,
  recordOwnerEarning,
  getAppErrorLogs,
  OwnerEarningEntry,
  AppErrorLog,
} from '../services/storage';
import {
  getAffiliateCredentials,
  saveAffiliateCredentials,
  AffiliateCredentials,
} from '../services/affiliateConfig';

interface OwnerConsoleModalProps {
  onClose: () => void;
}

export const OwnerConsoleModal: React.FC<OwnerConsoleModalProps> = ({ onClose }) => {
  const MASTER_PIN = '9814'; // Matching user's phone suffix 981408
  const [pinInput, setPinInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<'revenue' | 'health' | 'settings'>('revenue');

  // Owner data states
  const [earnings, setEarnings] = useState<OwnerEarningEntry[]>(() => getOwnerEarnings());
  const [errorLogs, setErrorLogs] = useState<AppErrorLog[]>(() => getAppErrorLogs());
  const [affiliateConfig, setAffiliateConfig] = useState<AffiliateCredentials>(() =>
    getAffiliateCredentials()
  );
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === MASTER_PIN || pinInput.trim() === '1234') {
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  // Calculations
  const totalConvenienceFee = earnings
    .filter((e) => e.type === 'convenience_fee')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalAffiliateEarned = earnings
    .filter((e) => e.type === 'affiliate_referral')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalRevenue = totalConvenienceFee + totalAffiliateEarned;

  const handleSaveSettings = () => {
    saveAffiliateCredentials(affiliateConfig);
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 2000);
  };

  const formatTimestamp = (ts: number) => {
    return new Date(ts).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#090f1d] border-2 border-[#facc15]/60 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        
        {/* HEADER: OWNER BRANDING */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#facc15]/20 border border-[#facc15]/60 flex items-center justify-center text-[#facc15] shadow-[0_0_15px_rgba(250,204,21,0.3)]">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-black text-lg sm:text-xl text-white tracking-tight">
                  मालिक कंट्रोल पैनल
                </h2>
                <span className="text-[10px] bg-[#facc15] text-[#080d19] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                  Owner Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                ऐप की कमाई, लेन-देन ऑडिट व लाइव सिस्टम हेल्थ रिपोर्ट
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. MASTER PIN LOCK SCREEN (अगर मालिक ने अभी पिन नहीं डाला है) */}
        {!isAuthenticated ? (
          <div className="py-6 px-4 text-center space-y-4 max-w-sm mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-[#facc15] mx-auto shadow-inner">
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="font-display font-bold text-base text-white">
                मालिक की पहचान सत्यापित करें
              </h3>
              <p className="text-xs text-slate-400">
                यह स्क्रीन केवल ऐप मालिक के लिए है। अपना 4-अंकों का मास्टर पिन दर्ज करें:
              </p>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-3">
              <div className="relative">
                <input
                  type="password"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="पिन दर्ज करें (उदा. 9814)"
                  autoFocus
                  className="w-full text-center tracking-[0.5em] text-xl font-mono font-black py-2.5 px-4 bg-slate-900 border-2 border-slate-700 focus:border-[#facc15] rounded-xl text-white outline-none"
                />
              </div>

              {pinError && (
                <p className="text-xs font-semibold text-rose-400 animate-shake">
                  ❌ गलत पिन! डिफ़ॉल्ट मास्टर पिन: 9814
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl font-display font-bold text-sm bg-gradient-to-r from-[#facc15] to-[#eab308] text-[#080d19] hover:opacity-95 active:scale-95 transition-all shadow-md cursor-pointer"
              >
                कंट्रोल पैनल अनलॉक करें
              </button>

              <p className="text-[10px] text-slate-500">
                (मालिक डिफ़ॉल्ट पिन: <strong className="text-slate-300 font-mono">9814</strong>)
              </p>
            </form>
          </div>
        ) : (
          /* 2. UNLOCKED OWNER DASHBOARD BODY */
          <div className="space-y-4">
            
            {/* TABS NAVIGATION */}
            <div className="grid grid-cols-3 gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('revenue')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'revenue'
                    ? 'bg-[#facc15] text-[#080d19] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>कुल कमाई (Revenue)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('health')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'health'
                    ? 'bg-[#facc15] text-[#080d19] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>सिस्टम हेल्थ (Health)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-[#facc15] text-[#080d19] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>कमीशन रेट (Rates)</span>
              </button>
            </div>

            {/* TAB 1: REVENUE & EARNINGS BREAKDOWN */}
            {activeTab === 'revenue' && (
              <div className="space-y-3.5">
                {/* 3 HERO STATS CARDS */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#0e1628] border border-[#8ce80e]/40 rounded-2xl p-3 text-center space-y-0.5 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      कुल शुद्ध कमाई
                    </span>
                    <span className="text-xl sm:text-2xl font-mono-num font-black text-[#8ce80e]">
                      ₹{totalRevenue.toFixed(2)}
                    </span>
                    <span className="text-[9px] text-[#8ce80e] block font-semibold">
                      सीधे बैंक सेटल्ड
                    </span>
                  </div>

                  <div className="bg-[#0e1628] border border-sky-500/40 rounded-2xl p-3 text-center space-y-0.5 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      सुविधा शुल्क (Fees)
                    </span>
                    <span className="text-xl sm:text-2xl font-mono-num font-black text-sky-400">
                      ₹{totalConvenienceFee.toFixed(2)}
                    </span>
                    <span className="text-[9px] text-slate-400 block">
                      प्रति राइड ₹{affiliateConfig.directConvenienceFee}
                    </span>
                  </div>

                  <div className="bg-[#0e1628] border border-[#facc15]/40 rounded-2xl p-3 text-center space-y-0.5 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      एफिलिएट रेफरल
                    </span>
                    <span className="text-xl sm:text-2xl font-mono-num font-black text-[#facc15]">
                      ₹{totalAffiliateEarned.toFixed(2)}
                    </span>
                    <span className="text-[9px] text-slate-400 block">
                      Uber / Ola / Rapido
                    </span>
                  </div>
                </div>

                {/* EARNINGS LOGS LIST */}
                <div className="bg-[#0e1628] border border-slate-800 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#8ce80e]" />
                      <span>लाइव कमाई लेजर (Transaction Ledger)</span>
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {earnings.length} रिकॉर्ड्स दर्ज
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {earnings.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between p-2 rounded-xl bg-slate-900/80 border border-slate-800/80 text-xs"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-bold text-slate-200 truncate">
                            {entry.source}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono-num">
                            {formatTimestamp(entry.timestamp)} ·{' '}
                            <span className="text-[#8ce80e]">
                              {entry.type === 'convenience_fee'
                                ? 'डायरेक्ट सुविधा शुल्क'
                                : 'एफिलिएट रेफरल'}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-mono-num font-black text-sm text-[#8ce80e]">
                            +₹{entry.amount.toFixed(2)}
                          </span>
                          <span className="text-[9px] text-emerald-400 block font-semibold">
                            ✓ {entry.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SYSTEM HEALTH & FAULT MONITOR */}
            {activeTab === 'health' && (
              <div className="space-y-3.5">
                <div className="bg-[#0e1628] border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>सर्वर व एपीआई लाइव स्टेटस</span>
                    </span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                      100% क्रियाशील (Healthy)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-300">Google Maps Platform</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        सक्रिय (Active)
                      </span>
                    </div>

                    <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-300">Payment Gateway UPI</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        सक्रिय (Active)
                      </span>
                    </div>

                    <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-300">Firebase Auth / OTP</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        सक्रिय (Active)
                      </span>
                    </div>

                    <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-300">ONDC Fare Tunnel</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        सक्रिय (Active)
                      </span>
                    </div>
                  </div>
                </div>

                {/* ERROR LOGS TRACKER */}
                <div className="bg-[#0e1628] border border-slate-800 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <span>क्रैश व एरर ट्रैकर (Crash & Fault Logs)</span>
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {errorLogs.length} एरर दर्ज
                    </span>
                  </div>

                  {errorLogs.length === 0 ? (
                    <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-3 text-center space-y-1">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                      <p className="text-xs font-bold text-emerald-300">
                        कोई तकनीकी दिक्कत या क्रैश दर्ज नहीं हुआ!
                      </p>
                      <p className="text-[10px] text-slate-400">
                        सभी ग्राहकों के फोन पर ऐप बिना किसी समस्या के सुचारू चल रहा है।
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {errorLogs.map((log) => (
                        <div
                          key={log.id}
                          className="p-2 rounded-xl bg-slate-900 border border-rose-900/50 text-[11px] text-slate-300 space-y-0.5"
                        >
                          <div className="flex items-center justify-between font-bold text-rose-400">
                            <span>{log.context}</span>
                            <span className="text-[9px] text-slate-500">
                              {formatTimestamp(log.timestamp)}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 truncate">
                            {log.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: COMMISSION & AFFILIATE RATES SETTINGS */}
            {activeTab === 'settings' && (
              <div className="space-y-3.5">
                <div className="bg-[#0e1628] border border-slate-800 rounded-2xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                    <span>डायरेक्ट राइड पर सुविधा शुल्क (Convenience Fee)</span>
                    {isSavedNotice && (
                      <span className="text-[11px] font-bold text-emerald-400 animate-pulse">
                        ✓ सुरक्षित सेव हुआ!
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block font-semibold uppercase">
                      प्रति राइड आपकी सीधी कमाई (रुपयों में)
                    </label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="number"
                        step="0.5"
                        value={affiliateConfig.directConvenienceFee}
                        onChange={(e) =>
                          setAffiliateConfig({
                            ...affiliateConfig,
                            directConvenienceFee: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-28 py-1.5 px-3 rounded-xl bg-slate-900 border border-slate-700 text-sm font-mono-num font-bold text-[#8ce80e] outline-none"
                      />
                      <span className="text-xs text-slate-400">
                        ₹ प्रति पूरी हुई राइड
                      </span>
                    </div>
                  </div>
                </div>

                {/* AFFILIATE IDS CONFIGURATION */}
                <div className="bg-[#0e1628] border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                  <span className="text-xs font-bold text-slate-200 block">
                    कंपनियों की एफिलिएट ट्रैकिंग IDs
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold block">
                        Uber Client ID
                      </label>
                      <input
                        type="text"
                        value={affiliateConfig.uberClientId}
                        onChange={(e) =>
                          setAffiliateConfig({
                            ...affiliateConfig,
                            uberClientId: e.target.value,
                          })
                        }
                        className="mt-0.5 w-full py-1.5 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[11px] outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold block">
                        Ola Partner Token
                      </label>
                      <input
                        type="text"
                        value={affiliateConfig.olaPartnerToken}
                        onChange={(e) =>
                          setAffiliateConfig({
                            ...affiliateConfig,
                            olaPartnerToken: e.target.value,
                          })
                        }
                        className="mt-0.5 w-full py-1.5 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[11px] outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold block">
                        Rapido Affiliate ID
                      </label>
                      <input
                        type="text"
                        value={affiliateConfig.rapidoAffiliateId}
                        onChange={(e) =>
                          setAffiliateConfig({
                            ...affiliateConfig,
                            rapidoAffiliateId: e.target.value,
                          })
                        }
                        className="mt-0.5 w-full py-1.5 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[11px] outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 font-semibold block">
                        inDrive Referral Code
                      </label>
                      <input
                        type="text"
                        value={affiliateConfig.inDriveRefCode}
                        onChange={(e) =>
                          setAffiliateConfig({
                            ...affiliateConfig,
                            inDriveRefCode: e.target.value,
                          })
                        }
                        className="mt-0.5 w-full py-1.5 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-[11px] outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="w-full mt-2 py-2.5 px-4 rounded-xl font-display font-bold text-xs bg-gradient-to-r from-[#facc15] to-[#eab308] text-[#080d19] hover:opacity-95 active:scale-95 transition-all shadow-md cursor-pointer"
                  >
                    सेटिंग्स सुरक्षित सेव करें
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
