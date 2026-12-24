import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  Phone,
  CheckCircle2,
  Clock,
  Trash2,
  ArrowRight,
  ExternalLink,
  MapPin,
  Flag,
  ShieldAlert,
} from 'lucide-react';
import { ActiveRide, Language } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { wipeActiveRide, saveActiveRide, addTripToHistory } from '../services/storage';
import { openPartnerRideSmart } from '../services/affiliateConfig';

interface ActiveRideShieldProps {
  language: Language;
  ride: ActiveRide;
  onRideCompleted: (ride: ActiveRide) => void;
  onRideWiped: () => void;
  onNewBooking: () => void;
  onOpenSos?: () => void;
}

export const ActiveRideShield: React.FC<ActiveRideShieldProps> = ({
  language,
  ride,
  onRideCompleted,
  onRideWiped,
  onNewBooking,
  onOpenSos,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(3600);
  const [isWiped, setIsWiped] = useState(false);
  const t = TRANSLATIONS[language];

  // Trigger celebratory confetti once when booking shield mounts
  useEffect(() => {
    try {
      confetti({
        particleCount: 65,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#8ce80e', '#facc15', '#38bdf8'],
      });
    } catch {}
  }, [ride.id]);

  // 1-Hour Auto-Wipe countdown when ride is completed
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (ride.status === 'completed' && ride.completedAt) {
      const updateTimer = () => {
        const elapsedSecs = Math.floor((Date.now() - (ride.completedAt || 0)) / 1000);
        const remaining = Math.max(0, 3600 - elapsedSecs);
        setSecondsRemaining(remaining);
        if (remaining <= 0) {
          wipeActiveRide();
          setIsWiped(true);
          onRideWiped();
        }
      };
      updateTimer();
      timer = setInterval(updateTimer, 1000);
    }
    return () => clearInterval(timer);
  }, [ride.status, ride.completedAt, onRideWiped]);

  const handleCompleteRide = () => {
    const updatedRide: ActiveRide = {
      ...ride,
      status: 'completed',
      completedAt: Date.now(),
    };
    saveActiveRide(updatedRide);
    addTripToHistory(updatedRide);
    onRideCompleted(updatedRide);
  };

  const handleInstantWipe = () => {
    wipeActiveRide();
    setIsWiped(true);
    onRideWiped();
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isWiped) {
    return (
      <div className="max-w-md mx-auto my-10 px-4">
        <div className="bg-[#0f172a] border border-[#8ce80e]/50 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-full bg-[#8ce80e]/20 border border-[#8ce80e] text-[#8ce80e] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-display font-bold text-white">
            Zero-Retention Data Wiped!
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your driver details, GPS coordinates, and trip logs have been permanently cleared from this device.
          </p>
          <button
            type="button"
            onClick={onNewBooking}
            className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] font-display font-bold text-sm hover:opacity-95 transition-all cursor-pointer shadow-lg"
          >
            {t.new_ride || 'Book New Ride'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-6 py-5 space-y-4 pb-24">
      {/* Crash Protection Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#0f172a] to-emerald-950/80 border border-[#8ce80e]/50 px-4 py-2.5 flex items-center justify-between gap-2 shadow-lg">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 text-[#8ce80e] shrink-0" />
          <span className="text-xs font-bold text-[#8ce80e] truncate">
            {t.crash_protection_active}
          </span>
        </div>
        <span className="text-[11px] font-mono-num font-bold text-[#facc15] bg-slate-900/90 border border-slate-700 px-2 py-0.5 rounded-full shrink-0">
          Session #CZ-{ride.id.slice(-4)}
        </span>
      </div>

      {/* Main Ticket Card */}
      <div className="bg-[#0f172a] border border-slate-700/80 rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8ce80e]/15 border border-[#8ce80e]/50 text-[#8ce80e] text-[10px] font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#8ce80e] animate-pulse" />
              {ride.status === 'completed' ? t.ride_completed : t.active_ride_title}
            </div>
            <h1 className="font-display font-black text-xl sm:text-2xl text-white">
              {ride.status === 'completed' ? t.ride_completed : t.driver_assigned}
            </h1>
            <p className="text-xs text-slate-400">
              {ride.providerName} · {ride.vehicleType}
            </p>
          </div>

          {/* Start OTP Badge */}
          <div className="bg-[#080d19] border-2 border-[#facc15]/80 rounded-2xl px-3.5 py-2 text-center shrink-0 shadow-[0_0_16px_rgba(250,204,21,0.2)]">
            <span className="text-[9px] font-bold text-[#facc15] tracking-widest uppercase block">
              START OTP
            </span>
            <span className="font-mono-num font-black text-xl text-white tracking-[0.2em]">
              {ride.otp}
            </span>
          </div>
        </div>

        {/* Driver Card */}
        <div className="bg-[#080d19] border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-[#8ce80e]/40 flex items-center justify-center text-2xl shrink-0">
              {ride.vehicleType.toLowerCase().includes('auto')
                ? '🛺'
                : ride.vehicleType.toLowerCase().includes('bike')
                ? '🏍️'
                : '🚗'}
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-base text-white truncate">
                {ride.driverName}
              </p>
              <p className="text-xs font-mono-num font-bold text-[#8ce80e] tracking-wide">
                {ride.vehicleNumber}
              </p>
              <p className="text-[11px] text-[#facc15] font-semibold">
                ★ {ride.driverRating} Verified Driver
              </p>
            </div>
          </div>

          {ride.driverPhone && (
            <a
              href={`tel:${ride.driverPhone}`}
              className="py-2.5 px-3.5 rounded-xl bg-[#8ce80e]/15 hover:bg-[#8ce80e]/25 border border-[#8ce80e]/50 text-[#8ce80e] text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>{t.driver_phone}</span>
            </a>
          )}
        </div>

        {/* Pickup / Drop Summary Card */}
        <div className="bg-[#080d19] border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#8ce80e]/15 text-[#8ce80e] shrink-0">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-[#8ce80e] uppercase block">Pickup</span>
              <p className="text-sm font-semibold text-white truncate">{ride.pickup.name}</p>
            </div>
          </div>

          <div className="h-px bg-slate-800 ml-9" />

          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 shrink-0">
              <Flag className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-rose-400 uppercase block">Drop</span>
              <p className="text-sm font-semibold text-white truncate">{ride.drop.name}</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Trip Fare</span>
            <span className="font-mono-num font-black text-xl text-[#8ce80e]">₹{ride.fare}</span>
          </div>
        </div>

        {/* Optional Partner Re-open Button if external redirect */}
        {ride.bookingChannel === 'partner_redirect' && (
          <button
            type="button"
            onClick={() => openPartnerRideSmart(ride.provider, ride.pickup, ride.drop, false)}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Open {ride.providerName} App / Website</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#facc15]" />
          </button>
        )}

        {/* SOS & End Ride Actions */}
        <div className="flex items-center gap-2.5">
          {onOpenSos && (
            <button
              type="button"
              onClick={onOpenSos}
              className="py-3 px-4 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-700/70 text-rose-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{t.sos_button}</span>
            </button>
          )}

          {ride.status !== 'completed' && (
            <button
              type="button"
              onClick={handleCompleteRide}
              className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] font-display font-bold text-sm hover:opacity-95 active:scale-[0.99] transition-all shadow-[0_4px_20px_rgba(140,232,14,0.3)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.end_ride}</span>
            </button>
          )}
        </div>

        {/* 1-Hour Auto-Wipe Cloud Timer */}
        {ride.status === 'completed' && (
          <div className="bg-[#080d19] border border-[#8ce80e]/40 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#8ce80e]" />
                {t.auto_wipe_title}
              </span>
              <span className="font-mono-num font-black text-base text-[#facc15]">
                {formatTimer(secondsRemaining)}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{t.auto_wipe_desc}</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleInstantWipe}
                className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.wipe_now}</span>
              </button>
              <button
                type="button"
                onClick={onNewBooking}
                className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] font-display font-bold text-xs flex items-center justify-center gap-1 cursor-pointer hover:opacity-95 transition-all"
              >
                <span>{t.new_ride || 'New Ride'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
