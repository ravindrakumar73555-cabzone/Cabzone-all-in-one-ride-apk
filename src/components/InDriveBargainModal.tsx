import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, Send, Check, Star, Car, Clock, Shield } from 'lucide-react';
import { LocationPoint, RideOption, Language, ActiveRide } from '../types';
import { TRANSLATIONS } from '../data/mockData';

interface InDriveBargainModalProps {
  language: Language;
  option: RideOption;
  pickup: LocationPoint;
  drop: LocationPoint;
  onClose: () => void;
  onConfirmBargainedRide: (ride: ActiveRide) => void;
}

interface DriverOffer {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
  rating: number;
  eta: number;
  fare: number;
}

export const InDriveBargainModal: React.FC<InDriveBargainModalProps> = ({
  language,
  option,
  pickup,
  drop,
  onClose,
  onConfirmBargainedRide,
}) => {
  const [offeredFare, setOfferedFare] = useState<number>(option.finalFare);
  const [isSearchingDrivers, setIsSearchingDrivers] = useState(false);
  const [driverOffers, setDriverOffers] = useState<DriverOffer[]>([]);

  const t = TRANSLATIONS[language];

  const handleAdjustPrice = (delta: number) => {
    setOfferedFare((prev) => Math.max(30, prev + delta));
  };

  const handleSendOffer = () => {
    setIsSearchingDrivers(true);
    setDriverOffers([]);

    // Simulate incoming driver response counter-offers
    setTimeout(() => {
      const isAuto = option.category === 'auto_bike';
      const simulatedDrivers: DriverOffer[] = [
        {
          id: 'drv-1',
          name: isAuto ? 'Rajesh Kumar' : 'Harpreet Singh',
          phone: '+91 98140 22319',
          vehicle: isAuto ? 'Bajaj RE Compact Auto' : 'Maruti Suzuki WagonR VXi',
          plate: isAuto ? 'PB 10 CU 4921' : 'PB 10 EX 8812',
          rating: 4.9,
          eta: 2,
          fare: offeredFare, // accepted exact price
        },
        {
          id: 'drv-2',
          name: isAuto ? 'Satnam Singh' : 'Vikram Sharma',
          phone: '+91 98721 88402',
          vehicle: isAuto ? 'Piaggio Ape City' : 'Hyundai Aura Prime AC',
          plate: isAuto ? 'PB 10 DT 1145' : 'PB 10 GA 3044',
          rating: 4.8,
          eta: 3,
          fare: offeredFare + 10, // counter offer slightly higher
        },
      ];
      setDriverOffers(simulatedDrivers);
      setIsSearchingDrivers(false);
    }, 1500);
  };

  const handleAcceptDriver = (driver: DriverOffer) => {
    const activeRide: ActiveRide = {
      id: `ride-${Date.now()}`,
      provider: 'indrive',
      providerName: 'inDrive Mol-Tol',
      vehicleType: driver.vehicle,
      driverName: driver.name,
      driverPhone: driver.phone,
      vehicleNumber: driver.plate,
      driverRating: driver.rating,
      otp: Math.floor(1000 + Math.random() * 9000).toString(),
      fare: driver.fare,
      pickup,
      drop,
      startTime: Date.now(),
      status: 'driver_assigned',
      bookingChannel: 'indrive_bargain',
    };
    onConfirmBargainedRide(activeRide);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#0f172a] border border-slate-700 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-lg">
              🤝
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-white">
                {t.mol_tol_title}
              </h2>
              <p className="text-xs text-slate-400">
                {pickup.shortName} → {drop.shortName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* RECOMMENDED BASE FARE */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 text-center">
          <span className="text-xs text-slate-400 block font-medium mb-1">
            {t.recommended_base}
          </span>
          <div className="text-2xl font-mono-num font-black text-slate-300">
            ₹{option.finalFare}
          </div>
        </div>

        {/* INTERACTIVE PRICE COUNTER (- / +) */}
        <div className="bg-[#080d19] border border-cyan-500/30 rounded-2xl p-4">
          <span className="text-xs font-semibold text-cyan-400 block text-center mb-3">
            {t.offer_your_fare}
          </span>

          <div className="flex items-center justify-center gap-4">
            {/* MINUS BUTTON */}
            <button
              type="button"
              onClick={() => handleAdjustPrice(-10)}
              className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-lg flex items-center justify-center active:scale-95 transition-transform"
            >
              <Minus className="w-5 h-5" />
            </button>

            {/* CURRENT OFFERED FARE DISPLAY */}
            <div className="min-w-[130px] text-center">
              <span className="text-3xl sm:text-4xl font-mono-num font-black text-cyan-400">
                ₹{offeredFare}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Your Custom Offer
              </span>
            </div>

            {/* PLUS BUTTON */}
            <button
              type="button"
              onClick={() => handleAdjustPrice(10)}
              className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-lg flex items-center justify-center active:scale-95 transition-transform"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleSendOffer}
              disabled={isSearchingDrivers}
              className="w-full py-3 px-4 rounded-xl font-display font-bold text-sm text-[#080d19] bg-gradient-to-r from-cyan-400 to-blue-500 hover:opacity-95 active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSearchingDrivers ? t.waiting_drivers : t.send_offer}</span>
            </button>
          </div>
        </div>

        {/* LIVE DRIVER RESPONSES */}
        {driverOffers.length > 0 && (
          <div className="space-y-2.5 pt-1 animate-in fade-in">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>{t.driver_offers}</span>
              <span className="text-cyan-400">2 Drivers Ready</span>
            </div>

            {driverOffers.map((drv) => (
              <div
                key={drv.id}
                className="bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-3 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-white truncate">
                      {drv.name}
                    </span>
                    <span className="flex items-center text-[11px] text-[#facc15] font-semibold">
                      <Star className="w-3 h-3 fill-current ml-0.5" />
                      {drv.rating}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    {drv.vehicle} · {drv.plate}
                  </p>
                  <p className="text-[11px] text-cyan-400 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    <span>⏱️ {drv.eta} mins away</span>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-base font-mono-num font-black text-white">
                    ₹{drv.fare}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAcceptDriver(drv)}
                    className="mt-1 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-[#080d19] font-bold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.accept_driver}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
