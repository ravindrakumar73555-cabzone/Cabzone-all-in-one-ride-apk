import React, { useState } from 'react';
import {
  X,
  Lock,
  ExternalLink,
  ShieldCheck,
  Wallet,
  CreditCard,
  Banknote,
  CheckCircle2,
  MapPin,
  Flag,
} from 'lucide-react';
import { LocationPoint, RideOption, Language, ActiveRide } from '../types';
import { buildAffiliateDeeplink, openPartnerRideSmart } from '../services/affiliateConfig';
import { getWalletBalance, deductWalletFunds } from '../services/storage';
import { TRANSLATIONS } from '../data/mockData';

interface WebViewModalProps {
  language: Language;
  option: RideOption;
  pickup: LocationPoint;
  drop: LocationPoint;
  onClose: () => void;
  onConfirmPartnerRide: (ride: ActiveRide) => void;
}

export const WebViewModal: React.FC<WebViewModalProps> = ({
  language,
  option,
  pickup,
  drop,
  onClose,
  onConfirmPartnerRide,
}) => {
  const t = TRANSLATIONS[language];
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'upi' | 'cash'>('wallet');
  const [walletBalance] = useState<number>(() => getWalletBalance());
  const [paymentError, setPaymentError] = useState<string>('');
  const [isConfirming, setIsConfirming] = useState(false);

  const deepLinkUrl = buildAffiliateDeeplink(option.provider, pickup, drop);

  const handleDirectShieldBook = () => {
    setPaymentError('');

    if (paymentMethod === 'wallet') {
      if (walletBalance < option.finalFare) {
        setPaymentError(
          `वॉलेट बैलेंस कम है (₹${walletBalance.toFixed(0)} उपलब्ध)। कृपया UPI या कैश चुनें या वॉलेट में पैसे जोड़ें।`
        );
        return;
      }
      deductWalletFunds(option.finalFare, `${option.providerName} - ${option.vehicleType}`);
    }

    setIsConfirming(true);
    setTimeout(() => {
      const driverNames = ['Rajesh Kumar', 'Harpreet Singh', 'Vikram Sharma', 'Suresh Yadav', 'Amit Verma'];
      const chosenDriver = driverNames[Math.floor(Math.random() * driverNames.length)];
      const ride: ActiveRide = {
        id: `cz-ptn-${Date.now()}`,
        provider: option.provider,
        providerName: option.providerName,
        vehicleType: option.vehicleType,
        driverName: chosenDriver,
        driverPhone: '+91 98765 43210',
        vehicleNumber: `PB 10 CZ ${Math.floor(1000 + Math.random() * 8999)}`,
        driverRating: option.rating,
        otp: Math.floor(1000 + Math.random() * 9000).toString(),
        fare: option.finalFare,
        pickup,
        drop,
        startTime: Date.now(),
        status: 'driver_assigned',
        bookingChannel: 'ondc_direct',
        trackingUrl: deepLinkUrl,
      };
      setIsConfirming(false);
      onConfirmPartnerRide(ride);
    }, 550);
  };

  const handleOpenOfficialWebsite = () => {
    openPartnerRideSmart(option.provider, pickup, drop, false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg bg-[#0f172a] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Lock Address Bar */}
        <div className="bg-[#080d19] border-b border-slate-800 px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1 bg-slate-900 border border-slate-700/80 rounded-full px-3 py-1">
            <Lock className="w-3.5 h-3.5 text-[#8ce80e] shrink-0" />
            <span className="text-[11px] font-mono text-slate-300 truncate">{deepLinkUrl}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* Brand Banner with Locked Fare */}
          <div className="rounded-2xl bg-gradient-to-r from-[#080d19] via-slate-900 to-[#080d19] border border-[#8ce80e]/40 p-4 flex items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-2xl shrink-0">
                {option.logo}
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8ce80e]">
                  <ShieldCheck className="w-3 h-3" />
                  {t.webview_title}
                </span>
                <h3 className="font-display font-bold text-base text-white truncate">
                  {option.providerName}
                </h3>
                <p className="text-xs text-slate-400 truncate">{option.vehicleType}</p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] font-bold uppercase text-[#facc15] block">
                Locked Fare
              </span>
              <span className="font-mono-num font-black text-2xl text-[#8ce80e]">
                ₹{option.finalFare}
              </span>
            </div>
          </div>

          {/* Green / Flag Coordinates Card */}
          <div className="bg-[#080d19] border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-[#8ce80e]/15 text-[#8ce80e] shrink-0 mt-0.5">
                <MapPin className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-[#8ce80e] uppercase block">
                  Pickup Pre-Filled
                </span>
                <p className="text-xs sm:text-sm font-semibold text-white truncate">
                  {pickup.name}
                </p>
                <p className="text-[10px] font-mono text-slate-500">
                  {pickup.lat.toFixed(4)}, {pickup.lng.toFixed(4)}
                </p>
              </div>
            </div>

            <div className="h-px bg-slate-800 ml-9" />

            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 shrink-0 mt-0.5">
                <Flag className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-rose-400 uppercase block">
                  Drop Pre-Filled
                </span>
                <p className="text-xs sm:text-sm font-semibold text-white truncate">{drop.name}</p>
                <p className="text-[10px] font-mono text-slate-500">
                  {drop.lat.toFixed(4)}, {drop.lng.toFixed(4)}
                </p>
              </div>
            </div>
          </div>

          {/* Vehicle Tier Summary */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
            <span className="text-slate-300 font-medium">{option.vehicleSubtype}</span>
            <span className="text-[#facc15] font-bold shrink-0">
              ⏱️ {option.etaMinutes} {t.mins}
            </span>
          </div>

          {/* Payment Method Picker: वॉलेट / UPI / कैश */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 block px-0.5">
              भुगतान का तरीका चुनें (Payment Method)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('wallet');
                  setPaymentError('');
                }}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  paymentMethod === 'wallet'
                    ? 'bg-[#8ce80e]/15 border-[#8ce80e] text-[#8ce80e] shadow-[0_0_12px_rgba(140,232,14,0.2)]'
                    : 'bg-[#080d19] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span className="text-xs font-bold">वॉलेट</span>
                <span className="text-[10px] font-mono-num opacity-80">
                  ₹{walletBalance.toFixed(0)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('upi');
                  setPaymentError('');
                }}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  paymentMethod === 'upi'
                    ? 'bg-[#8ce80e]/15 border-[#8ce80e] text-[#8ce80e] shadow-[0_0_12px_rgba(140,232,14,0.2)]'
                    : 'bg-[#080d19] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span className="text-xs font-bold">UPI</span>
                <span className="text-[10px] opacity-80">GPay / PhonePe</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('cash');
                  setPaymentError('');
                }}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  paymentMethod === 'cash'
                    ? 'bg-[#8ce80e]/15 border-[#8ce80e] text-[#8ce80e] shadow-[0_0_12px_rgba(140,232,14,0.2)]'
                    : 'bg-[#080d19] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span className="text-xs font-bold">कैश</span>
                <span className="text-[10px] opacity-80">Pay Driver</span>
              </button>
            </div>
            {paymentError && (
              <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 rounded-xl px-3 py-2">
                {paymentError}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleDirectShieldBook}
              disabled={isConfirming}
              className="w-full py-3.5 px-4 rounded-xl font-display font-bold text-sm text-[#080d19] bg-gradient-to-r from-[#8ce80e] to-[#facc15] hover:opacity-95 active:scale-[0.99] transition-all shadow-[0_4px_20px_rgba(140,232,14,0.3)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isConfirming ? 'बुकिंग कन्फर्म हो रही है...' : 'Direct Cabzone Shield से बुक करें'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleOpenOfficialWebsite}
              className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>🌐 {option.providerName} Official Website पर खोलें</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#facc15]" />
            </button>
          </div>

          <p className="text-[10px] text-center text-slate-400 leading-relaxed">
            🛡️ {t.webview_autofilled} · अगर ऐप फोन में इंस्टॉल नहीं है तो सुरक्षित रूप से वेबसाइट खुलेगी।
          </p>
        </div>
      </div>
    </div>
  );
};
