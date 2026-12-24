import React, { useMemo } from 'react';
import { ShieldCheck, Zap, ArrowLeft, Leaf, MapPin } from 'lucide-react';
import { LocationPoint, RideOption, VehicleCategory, Language, VehicleTier } from '../types';
import { generateLiveRideOptions, detectCityRegion } from '../services/pricingEngine';
import { TRANSLATIONS } from '../data/mockData';

interface PriceMatrixScreenProps {
  language: Language;
  pickup: LocationPoint;
  drop: LocationPoint;
  selectedCategory: VehicleCategory;
  onCategoryChange: (category: VehicleCategory) => void;
  onBack: () => void;
  onSelectOption: (option: RideOption) => void;
}

export const PriceMatrixScreen: React.FC<PriceMatrixScreenProps> = ({
  language,
  pickup,
  drop,
  selectedCategory,
  onCategoryChange,
  onBack,
  onSelectOption,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedTier, setSelectedTier] = React.useState<VehicleTier | 'all'>('all');

  const regionInfo = useMemo(() => detectCityRegion(pickup), [pickup]);

  const rideOptions = useMemo(() => {
    return generateLiveRideOptions(pickup, drop, selectedCategory, selectedTier);
  }, [pickup, drop, selectedCategory, selectedTier]);

  // Identify fastest option ETA
  const fastestEta = useMemo(() => {
    if (rideOptions.length === 0) return null;
    return Math.min(...rideOptions.map((r) => r.etaMinutes));
  }, [rideOptions]);

  const handleCategorySwitch = (cat: VehicleCategory) => {
    setSelectedTier('all');
    onCategoryChange(cat);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-24">
      {/* Route Summary Header Bar */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-[#8ce80e] border border-slate-700 transition-colors cursor-pointer shrink-0"
            title="वापस जाएं"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#8ce80e]/15 border border-[#8ce80e]/40 text-[#8ce80e] text-[10px] font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8ce80e] animate-pulse" />
                रूट
              </span>
              <h2 className="font-display font-bold text-sm sm:text-base text-white truncate">
                {pickup.shortName} <span className="text-[#8ce80e] mx-1">→</span> {drop.shortName}
              </h2>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-400">
              <span>{t.sorting_label}</span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1 text-[#facc15] font-semibold">
                <Zap className="w-3 h-3" />
                {regionInfo.displayName} Rates
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <span className="text-xs font-mono-num font-bold text-slate-300 bg-slate-900 border border-slate-700/80 px-2.5 py-1 rounded-full">
            {rideOptions.length} rides found
          </span>
        </div>
      </div>

      {/* Preserved Car / Cab | Auto & Bike Switcher Box with Vertical Separator */}
      <div className="max-w-md mx-auto grid grid-cols-2 rounded-xl border border-slate-700/80 bg-[#0f172a] p-1 relative shadow-md">
        <button
          type="button"
          onClick={() => handleCategorySwitch('cabs')}
          className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            selectedCategory === 'cabs'
              ? 'bg-slate-800 text-white shadow-sm border border-[#8ce80e]/40 font-bold'
              : 'text-slate-400 hover:text-slate-200 font-medium'
          }`}
        >
          <span className="text-base select-none">🚗</span>
          <span className="text-xs font-display tracking-tight whitespace-nowrap">{t.tab_cabs}</span>
        </button>

        <div className="absolute inset-y-1.5 left-1/2 w-[1px] bg-slate-700/80 pointer-events-none" />

        <button
          type="button"
          onClick={() => handleCategorySwitch('auto_bike')}
          className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            selectedCategory === 'auto_bike'
              ? 'bg-[#8ce80e]/15 text-[#8ce80e] shadow-sm border border-[#8ce80e] font-bold'
              : 'text-slate-400 hover:text-slate-200 font-medium'
          }`}
        >
          <span className="text-base select-none flex items-center gap-0.5">
            <span>🛺</span>
            <span>🏍️</span>
          </span>
          <span className="text-xs font-display tracking-tight whitespace-nowrap">{t.tab_auto_bike}</span>
        </button>
      </div>

      {/* Quick Vehicle Tier Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {selectedCategory === 'cabs' ? (
          <>
            {[
              { id: 'all' as const, label: 'सभी गाड़ियाँ (All)' },
              { id: 'mini' as const, label: '🚗 छोटी गाड़ी (Mini)' },
              { id: 'sedan' as const, label: '🚘 सेडान (Sedan)' },
              { id: 'suv' as const, label: '🚙 बड़ी गाड़ी (6-7 Seater SUV)' },
              { id: 'ev' as const, label: '⚡ 100% EV' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setSelectedTier(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                  selectedTier === pill.id
                    ? 'bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] border-[#8ce80e] shadow-[0_0_12px_rgba(140,232,14,0.3)]'
                    : 'bg-[#0f172a] text-slate-300 border-slate-700 hover:border-[#8ce80e]/50'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </>
        ) : (
          <>
            {[
              { id: 'all' as const, label: 'सभी गाड़ियाँ (All)' },
              { id: 'auto' as const, label: '🛺 ऑटो (Auto)' },
              { id: 'bike' as const, label: '🏍️ बाइक (Bike)' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setSelectedTier(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                  selectedTier === pill.id
                    ? 'bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] border-[#8ce80e] shadow-[0_0_12px_rgba(140,232,14,0.3)]'
                    : 'bg-[#0f172a] text-slate-300 border-slate-700 hover:border-[#8ce80e]/50'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </>
        )}
      </div>

      {/* Live Ride Comparison Cards */}
      {rideOptions.length === 0 ? (
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-400">
          इस फ़िल्टर में कोई गाड़ी नहीं मिली। कृपया "सभी गाड़ियाँ (All)" चुनें।
        </div>
      ) : (
        <div className="space-y-4 pt-1">
          {rideOptions.map((option, idx) => {
            const isCheapest = idx === 0;
            const isFastest = option.etaMinutes === fastestEta && !isCheapest;
            const isDirect = option.actionType === 'direct_ondc';
            const isBargain = option.actionType === 'bargain';

            return (
              <div
                key={option.id}
                className={`relative rounded-2xl p-4 sm:p-5 transition-all border ${
                  isCheapest
                    ? 'bg-gradient-to-r from-[#0f172a] via-[#131f33] to-[#0f172a] border-[#8ce80e] shadow-[0_0_24px_rgba(140,232,14,0.18)]'
                    : 'bg-[#0f172a] border-slate-800 hover:border-slate-700 shadow-md'
                }`}
              >
                {/* Floating Top Badges */}
                {(isCheapest || isFastest) && (
                  <div className="absolute -top-2.5 left-4 flex items-center gap-1.5">
                    {isCheapest && (
                      <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] text-[10px] font-black uppercase tracking-wider shadow-md">
                        ★ {t.cheapest_badge}
                      </span>
                    )}
                    {isFastest && (
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md">
                        ⚡ {t.fastest_badge}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Left: Icon + Info */}
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border border-slate-700 shadow-inner"
                      style={{ backgroundColor: '#080d19' }}
                    >
                      {option.logo}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-base text-white leading-snug">
                          {option.vehicleType}
                        </h3>
                        {option.ecoFriendly && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold">
                            <Leaf className="w-2.5 h-2.5" />
                            EV
                          </span>
                        )}
                        {option.isRegionalSpecial && (
                          <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold">
                            {option.cityName || regionInfo.displayName} Special
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-300 font-medium">
                        {option.providerName} · <span className="text-slate-400">{option.vehicleSubtype}</span>
                      </p>

                      {/* Seating, AC, Distance Pills */}
                      <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-semibold">
                        {option.seatingCapacity && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-700 text-slate-200">
                            👥 {option.seatingCapacity} Seater
                          </span>
                        )}
                        {option.isAc !== undefined && (
                          <span
                            className={`px-2 py-0.5 rounded-md border ${
                              option.isAc
                                ? 'bg-sky-950/60 border-sky-700/60 text-sky-300'
                                : 'bg-slate-800/90 border-slate-700 text-slate-400'
                            }`}
                          >
                            {option.isAc ? '❄️ AC' : '🌬️ Non-AC'}
                          </span>
                        )}
                        {option.distanceAwayKm && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-700 text-[#8ce80e] inline-flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5" />
                            {option.distanceAwayKm} km दूर
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-700 text-[#facc15]">
                          ★ {option.rating}
                        </span>
                      </div>

                      {option.websiteUrl && (
                        <p className="text-[10px] font-mono text-slate-500 truncate">
                          {option.websiteUrl}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: ETA + Fare + Gradient Action Button */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800/80 shrink-0">
                    <div className="flex sm:flex-col items-baseline sm:items-end gap-2 sm:gap-0.5">
                      <span className="text-[11px] font-semibold text-slate-300">
                        ⏱️ {option.etaMinutes} {t.mins}
                      </span>
                      <div className="text-right">
                        <div
                          className={`font-mono-num font-black text-2xl leading-none ${
                            isCheapest ? 'text-[#8ce80e]' : 'text-white'
                          }`}
                        >
                          ₹{option.finalFare}
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          Est. Total
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectOption(option)}
                      className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-display font-bold whitespace-nowrap transition-all active:scale-95 cursor-pointer shadow-lg ${
                        isDirect
                          ? 'bg-gradient-to-r from-[#8ce80e] to-[#facc15] text-[#080d19] shadow-[0_4px_16px_rgba(140,232,14,0.3)] hover:opacity-95'
                          : isBargain
                          ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-[0_4px_16px_rgba(6,182,212,0.3)] hover:opacity-95'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 hover:border-[#8ce80e]/60'
                      }`}
                    >
                      {t[option.actionLabelKey] ||
                        (isDirect
                          ? '⚡ Direct Book'
                          : isBargain
                          ? '🤝 Bargain Ride'
                          : '👉 Check Fare')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Shield Banner */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-3.5 flex items-center justify-center gap-2 text-center shadow-inner">
        <ShieldCheck className="w-4 h-4 text-[#8ce80e] shrink-0" />
        <p className="text-xs font-semibold text-slate-300">
          Strict Low-to-High Sorting · Direct Govt Baseline &amp; Private Networks
        </p>
      </div>
    </div>
  );
};
