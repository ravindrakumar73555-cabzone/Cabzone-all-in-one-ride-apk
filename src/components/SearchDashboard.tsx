import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Navigation2,
  ArrowRight,
  LocateFixed,
  X,
} from 'lucide-react';
import { LocationPoint, VehicleCategory, Language } from '../types';
import { POPULAR_LOCATIONS, TRANSLATIONS } from '../data/mockData';

interface SearchDashboardProps {
  language: Language;
  pickup: LocationPoint;
  drop: LocationPoint | null;
  selectedCategory: VehicleCategory;
  onPickupChange: (loc: LocationPoint) => void;
  onDropChange: (loc: LocationPoint) => void;
  onCategoryChange: (category: VehicleCategory) => void;
  onCompareRides: () => void;
  onUseCurrentGps: () => void;
  isDetectingGps: boolean;
  onBackToWelcome?: () => void;
}

export const SearchDashboard: React.FC<SearchDashboardProps> = ({
  language,
  pickup,
  drop,
  selectedCategory,
  onPickupChange,
  onDropChange,
  onCategoryChange,
  onCompareRides,
  onUseCurrentGps,
  isDetectingGps,
}) => {
  const [pickupInput, setPickupInput] = useState(pickup.name);
  const [dropInput, setDropInput] = useState(drop ? drop.name : '');
  const [activeInput, setActiveInput] = useState<'pickup' | 'drop' | null>(null);
  const [filteredLocations, setFilteredLocations] = useState<LocationPoint[]>(POPULAR_LOCATIONS);

  const containerRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    setPickupInput(pickup.name);
  }, [pickup.name]);

  useEffect(() => {
    if (drop) setDropInput(drop.name);
  }, [drop?.name]);

  const handleInputChange = (field: 'pickup' | 'drop', val: string) => {
    if (field === 'pickup') {
      setPickupInput(val);
      setActiveInput('pickup');
    } else {
      setDropInput(val);
      setActiveInput('drop');
    }

    if (val.trim().length === 0) {
      setFilteredLocations(POPULAR_LOCATIONS);
    } else {
      const q = val.toLowerCase();
      const matches = POPULAR_LOCATIONS.filter(
        (loc) =>
          loc.name.toLowerCase().includes(q) ||
          loc.city.toLowerCase().includes(q) ||
          loc.shortName.toLowerCase().includes(q)
      );
      setFilteredLocations(matches.length > 0 ? matches : POPULAR_LOCATIONS);
    }
  };

  const handleSelectSuggestion = (loc: LocationPoint) => {
    if (activeInput === 'pickup') {
      setPickupInput(loc.name);
      onPickupChange(loc);
    } else {
      setDropInput(loc.name);
      onDropChange(loc);
    }
    setActiveInput(null);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveInput(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full bg-[#080d19] border-t border-slate-800/80 px-4 py-4 sm:px-6 sm:py-5 flex flex-col justify-between"
    >
      <div className="max-w-2xl mx-auto w-full space-y-3.5">
        {/* SEARCH BARS CONTAINER */}
        <div className="space-y-3 relative">
          {/* 🟢 PICKUP LOCATION BOX */}
          <div className="relative group">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1.5 px-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8ce80e] shadow-[0_0_8px_#8ce80e]" />
                <span>{t.pickup_label}</span>
              </div>

              <button
                type="button"
                onClick={onUseCurrentGps}
                disabled={isDetectingGps}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8ce80e] hover:text-[#a3e635] hover:underline disabled:opacity-50 transition-colors cursor-pointer"
                title="Detect exact GPS location"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${isDetectingGps ? 'animate-spin' : ''}`} />
                <span>{isDetectingGps ? t.detecting_gps : t.use_current_location}</span>
              </button>
            </div>

            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-[#8ce80e] pointer-events-none">
                <MapPin className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={pickupInput}
                onChange={(e) => handleInputChange('pickup', e.target.value)}
                onFocus={() => {
                  setActiveInput('pickup');
                  setFilteredLocations(POPULAR_LOCATIONS);
                }}
                placeholder={t.pickup_placeholder}
                className="w-full pl-10 pr-9 py-3 bg-[#0f172a] border border-slate-700/80 focus:border-[#8ce80e] focus:ring-1 focus:ring-[#8ce80e] rounded-xl text-white font-medium text-sm placeholder:text-slate-500 outline-none transition-all"
              />
              {pickupInput && (
                <button
                  type="button"
                  onClick={() => {
                    setPickupInput('');
                    setActiveInput('pickup');
                  }}
                  className="absolute right-3 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 🔴 DROP / DESTINATION LOCATION BOX */}
          <div className="relative group">
            <div className="flex items-center text-xs font-semibold text-slate-300 mb-1.5 px-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
                <span>{t.drop_label}</span>
              </div>
            </div>

            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-rose-500 pointer-events-none">
                <Navigation2 className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={dropInput}
                onChange={(e) => handleInputChange('drop', e.target.value)}
                onFocus={() => {
                  setActiveInput('drop');
                  setFilteredLocations(POPULAR_LOCATIONS);
                }}
                placeholder={t.drop_placeholder}
                className="w-full pl-10 pr-9 py-3 bg-[#0f172a] border border-slate-700/80 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/50 rounded-xl text-white font-medium text-sm placeholder:text-slate-500 outline-none transition-all shadow-inner"
              />
              {dropInput && (
                <button
                  type="button"
                  onClick={() => {
                    setDropInput('');
                    setActiveInput('drop');
                  }}
                  className="absolute right-3 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 🏍️ 4-5 SECONDS LEFT-TO-RIGHT RUNNING BIKE ANIMATION */}
          {activeInput && (
            <div className="relative w-full h-11 rounded-xl bg-gradient-to-r from-[#080d19] via-[#0f172a] to-[#080d19] border border-slate-700/80 overflow-hidden shadow-inner flex items-center">
              <div className="absolute inset-x-0 bottom-2.5 h-[2px] animate-road-strip opacity-70" />
              <div className="absolute left-3 top-1 text-[9px] font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1 pointer-events-none">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8ce80e] animate-ping" />
                <span className="text-[#8ce80e]">Cabzone Express</span>
                <span>·</span>
                <span>Live Route</span>
              </div>
              <div className="absolute bottom-1.5 animate-bike-flow flex items-center pointer-events-none will-change-transform">
                <div className="relative flex items-center">
                  <div className="flex items-center gap-0.5 mr-1 text-[#8ce80e]/60 font-mono text-[9px] tracking-tighter select-none">
                    <span>~</span>
                    <span>~</span>
                    <span>~</span>
                  </div>
                  <svg
                    viewBox="0 0 64 36"
                    className="w-14 h-8 drop-shadow-[0_2px_8px_rgba(140,232,14,0.6)]"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M16 26 L26 26 L34 18 L44 26 L48 26" stroke="#8ce80e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M26 26 L30 16 L40 16 L36 26" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M40 16 L43 11 L46 12" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
                    <polygon points="46,12 60,8 60,18" fill="url(#headlightGradient)" opacity="0.35" />
                    <defs>
                      <linearGradient id="headlightGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#facc15" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <circle cx="33" cy="9" r="4.5" fill="#8ce80e" stroke="#080d19" strokeWidth="1" />
                    <path d="M35 8 L37 10" stroke="#080d19" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M31 13 L26 19 L32 23" stroke="#f1f5f9" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M29 15 L38 14 L42 12" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
                    <g className="animate-wheel-spin" style={{ transformOrigin: '16px 26px' }}>
                      <circle cx="16" cy="26" r="6" stroke="#facc15" strokeWidth="2" fill="#080d19" />
                      <line x1="16" y1="20" x2="16" y2="32" stroke="#64748b" strokeWidth="1" />
                      <line x1="10" y1="26" x2="22" y2="26" stroke="#64748b" strokeWidth="1" />
                    </g>
                    <g className="animate-wheel-spin" style={{ transformOrigin: '48px 26px' }}>
                      <circle cx="48" cy="26" r="6" stroke="#facc15" strokeWidth="2" fill="#080d19" />
                      <line x1="48" y1="20" x2="48" y2="32" stroke="#64748b" strokeWidth="1" />
                      <line x1="42" y1="26" x2="54" y2="26" stroke="#64748b" strokeWidth="1" />
                    </g>
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* AUTOCOMPLETE SUGGESTIONS DROPDOWN */}
          {activeInput && (
            <div className="absolute left-0 right-0 top-[155px] sm:top-[160px] z-50 bg-[#0f172a] border border-slate-700 rounded-2xl shadow-2xl max-h-64 overflow-y-auto divide-y divide-slate-800 animate-in fade-in zoom-in-95">
              <div className="px-3 py-2 bg-slate-900/90 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Verified City Landmarks & Hubs</span>
                <span className="text-[#8ce80e]">Live Autocomplete</span>
              </div>
              {filteredLocations.map((loc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectSuggestion(loc);
                  }}
                  className="w-full px-3.5 py-2.5 text-left flex items-start gap-3 hover:bg-slate-800 transition-colors group cursor-pointer"
                >
                  <div className="p-1.5 rounded-lg bg-slate-800 group-hover:bg-[#8ce80e]/20 text-slate-400 group-hover:text-[#8ce80e] mt-0.5 shrink-0 transition-colors">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-100 group-hover:text-[#8ce80e] transition-colors truncate">
                      {loc.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {loc.city} · {loc.shortName}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 🚗 🛺 THE SWITCHER INDICATOR BOX */}
        <div>
          <div className="max-w-md mx-auto grid grid-cols-2 rounded-xl border border-slate-700/80 bg-[#0f172a] p-1 relative shadow-md">
            <button
              type="button"
              onClick={() => onCategoryChange('cabs')}
              className={`py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
              onClick={() => onCategoryChange('auto_bike')}
              className={`py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
        </div>

        {/* PROCEED TO SCREEN 3 (PRICE MATRIX) BUTTON */}
        <button
          type="button"
          onClick={onCompareRides}
          disabled={!drop}
          className="w-full py-3.5 px-6 rounded-xl font-display font-bold text-base text-[#080d19] bg-gradient-to-r from-[#8ce80e] to-[#facc15] hover:opacity-95 active:scale-[0.99] disabled:opacity-40 disabled:pointer-events-none transition-all shadow-[0_4px_20px_rgba(140,232,14,0.3)] flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{t.find_best_fare}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
