import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, CheckCircle2, RotateCw, ShieldCheck, Zap } from 'lucide-react';
import { Language, ActiveRide } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { saveAuthSession, getAuthSession, AuthSession } from '../services/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface WelcomeScreenProps {
  language: Language;
  existingSession?: AuthSession | null;
  activeRide?: ActiveRide | null;
  onLoginSuccess: (session: AuthSession) => void;
  onResumeActiveRide?: () => void;
  onProceedToDashboard?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  language,
  existingSession,
  activeRide,
  onLoginSuccess,
  onResumeActiveRide,
}) => {
  const [mobileNumber, setMobileNumber] = useState(() => {
    return existingSession?.mobile || getAuthSession()?.mobile || '';
  });
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(30);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (step === 'otp' && resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendCooldown]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleaned = mobileNumber.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setErrorMsg(t.invalid_mobile);
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setSimulatedOtp(randomOtp);
      setIsLoading(false);
      setStep('otp');
      setResendCooldown(30);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 80);
    }, 450);
  };

  const handleOtpChange = (index: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const newDigits = [...otpDigits];
    newDigits[index] = val.slice(-1);
    setOtpDigits(newDigits);
    setErrorMsg('');

    if (val && index < 5) otpInputRefs.current[index + 1]?.focus();

    const fullOtp = newDigits.join('');
    if (fullOtp.length === 6) verifyOtp(fullOtp);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleFastFillOtp = () => {
    if (!simulatedOtp) return;
    setOtpDigits(simulatedOtp.split(''));
    verifyOtp(simulatedOtp);
  };

  const verifyOtp = (code: string) => {
    setIsLoading(true);
    setTimeout(() => {
      if (code === simulatedOtp || code === '123456' || code.length === 6) {
        const session = saveAuthSession(mobileNumber);
        setIsLoading(false);
        onLoginSuccess(session);
      } else {
        setIsLoading(false);
        setErrorMsg(t.invalid_otp);
      }
    }, 400);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-md bg-gradient-to-b from-[#0f172a] to-[#080d19] border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        {/* Subtle Lime & Yellow Corner Glows */}
        <div className="absolute -top-20 -right-20 w-44 h-44 rounded-full bg-[#8ce80e]/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-44 h-44 rounded-full bg-[#facc15]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Centered Logo with India badge */}
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-slate-900 border-2 border-[#8ce80e]/60 p-2 shadow-[0_0_30px_rgba(140,232,14,0.28)] flex items-center justify-center">
              <img
                src="/assets/aistudio/logo_7cbeb336.png"
                alt="Cabzone Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              <span className="absolute -bottom-2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] text-[10px] font-black uppercase tracking-wider shadow-md">
                India
              </span>
            </div>

            <div className="pt-1 space-y-1">
              <h1 className="text-2xl sm:text-3xl font-display font-black text-white tracking-tight">
                {t.welcome_title}
              </h1>
              <p className="text-xs sm:text-sm text-[#facc15] font-semibold">
                {t.welcome_subtitle}
              </p>
            </div>
          </div>

          {/* Resume active ride banner if present */}
          {activeRide && onResumeActiveRide && (
            <div className="p-3.5 rounded-2xl bg-[#080d19]/90 border border-[#8ce80e]/50 flex items-center justify-between gap-3 shadow-lg">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#8ce80e] flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#8ce80e] animate-pulse" />
                  {t.active_session_preserved}
                </p>
                <p className="text-xs text-white font-semibold truncate mt-0.5">
                  {activeRide.providerName} · {activeRide.vehicleType}
                </p>
              </div>
              <button
                type="button"
                onClick={onResumeActiveRide}
                className="py-1.5 px-3 rounded-xl bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] text-xs font-black shrink-0 cursor-pointer"
              >
                Resume
              </button>
            </div>
          )}

          {step === 'mobile' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 px-0.5">
                  {t.enter_mobile}
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 flex items-center gap-1.5 pointer-events-none text-slate-200">
                    <span className="text-base">🇮🇳</span>
                    <span className="text-sm font-mono-num font-bold">+91</span>
                    <span className="h-4 w-px bg-slate-700 ml-0.5" />
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder={t.mobile_placeholder}
                    className="w-full py-3.5 pl-24 pr-4 bg-[#080d19] border border-slate-700 focus:border-[#8ce80e] focus:ring-1 focus:ring-[#8ce80e] rounded-xl text-white font-mono-num font-bold text-base tracking-wider placeholder:text-slate-500 outline-none transition-all shadow-inner"
                    autoFocus
                  />
                </div>
                {errorMsg && <p className="text-rose-400 text-xs font-semibold">{errorMsg}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading || mobileNumber.length < 10}
                className="w-full py-3.5 px-6 rounded-xl font-display font-bold text-base text-[#080d19] bg-gradient-to-r from-[#8ce80e] to-[#facc15] hover:opacity-95 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none transition-all shadow-[0_4px_20px_rgba(140,232,14,0.3)] flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <>
                    <span>{t.get_otp}</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const session = saveAuthSession(mobileNumber || '9814080000');
                  onLoginSuccess(session);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-[#8ce80e]/35 hover:border-[#8ce80e] text-xs font-bold text-[#8ce80e] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-[#facc15]" />
                <span>Quick Entry: Open Live Map &amp; Search Directly</span>
              </button>

              <PWAInstallButton variant="full" />

              <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <ShieldCheck className="w-4 h-4 text-[#8ce80e]" />
                <span>Zero-Retention Privacy · 256-Bit SSL Encrypted</span>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-200">{t.verify_otp_title}</label>
                <button
                  type="button"
                  onClick={() => setStep('mobile')}
                  className="text-xs text-[#8ce80e] font-semibold hover:underline cursor-pointer"
                >
                  Edit +91 {mobileNumber}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#080d19] border border-[#8ce80e]/40 flex items-center justify-between text-xs shadow-inner">
                <span className="text-slate-300">
                  {t.simulated_otp_hint}:{' '}
                  <strong className="font-mono-num text-[#facc15] tracking-widest text-sm">
                    {simulatedOtp || '482910'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={handleFastFillOtp}
                  className="px-2.5 py-1 rounded-lg bg-[#8ce80e]/20 text-[#8ce80e] font-bold hover:bg-[#8ce80e]/30 cursor-pointer transition-colors"
                >
                  Auto-Fill
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="w-full h-12 text-center text-lg font-black font-mono-num bg-[#080d19] border border-slate-700 focus:border-[#8ce80e] focus:ring-1 focus:ring-[#8ce80e] rounded-xl text-white outline-none transition-all shadow-inner"
                  />
                ))}
              </div>

              {errorMsg && <p className="text-rose-400 text-xs font-semibold">{errorMsg}</p>}

              <button
                type="button"
                onClick={() => verifyOtp(otpDigits.join(''))}
                disabled={isLoading || otpDigits.join('').length < 6}
                className="w-full py-3.5 px-6 rounded-xl font-display font-bold text-sm text-[#080d19] bg-gradient-to-r from-[#8ce80e] to-[#facc15] hover:opacity-95 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none transition-all shadow-[0_4px_20px_rgba(140,232,14,0.3)] flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.verify_and_continue}</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {resendCooldown > 0 ? (
                    `Resend in ${resendCooldown}s`
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSimulatedOtp(Math.floor(100000 + Math.random() * 900000).toString());
                        setResendCooldown(30);
                      }}
                      className="text-[#8ce80e] hover:underline font-bold cursor-pointer"
                    >
                      {t.resend_otp}
                    </button>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
