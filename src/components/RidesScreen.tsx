import React, { useState } from 'react';
import { ArrowRight, Trash2, Clock } from 'lucide-react';
import { ActiveRide, Language, PastTrip } from '../types';
import { getTripHistory, clearTripHistory } from '../services/storage';

interface RidesScreenProps {
  language: Language;
  activeRide: ActiveRide | null;
  onResumeActiveRide: () => void;
  onBookNewRide: () => void;
}

export const RidesScreen: React.FC<RidesScreenProps> = ({
  language,
  activeRide,
  onResumeActiveRide,
  onBookNewRide,
}) => {
  const [trips, setTrips] = useState<PastTrip[]>(() => getTripHistory());

  const handleClear = () => {
    clearTripHistory();
    setTrips([]);
  };

  const formatTripDate = (timestamp: number) => {
    try {
      return new Date(timestamp).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Recent';
    }
  };

  const title =
    language === 'hi' ? 'आपकी यात्राएं' : language === 'pa' ? 'ਤੁਹਾਡੀਆਂ ਯਾਤਰਾਵਾਂ' : 'Activity';
  const subtitle =
    language === 'hi'
      ? 'पिछली राइड्स और चल रही बुकिंग'
      : language === 'pa'
      ? 'ਪਿਛਲੀਆਂ ਰਾਈਡਾਂ ਅਤੇ ਚੱਲ ਰਹੀ ਬੁਕਿੰਗ'
      : 'Your recent trips and active ride shortcuts.';

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24 md:pb-12">
      <div className="flex items-end justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">{subtitle}</p>
        </div>

        {trips.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-950/40 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'साफ़ करें' : 'Clear'}</span>
          </button>
        )}
      </div>

      {/* Active ride card if ongoing */}
      {activeRide && (
        <div className="bg-[#0f172a] border border-[#8ce80e]/50 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-[#8ce80e]">
              {activeRide.bookingChannel === 'partner_redirect'
                ? 'Active partner ride shortcut'
                : 'Active ride'}
            </p>
            <h2 className="font-display font-semibold text-base text-white truncate">
              {activeRide.pickup.shortName} → {activeRide.drop.shortName}
            </h2>
            <p className="text-xs text-slate-400">
              {activeRide.providerName} · {activeRide.vehicleType} · ₹{activeRide.fare}
            </p>
          </div>
          <button
            type="button"
            onClick={onResumeActiveRide}
            className="min-h-[44px] px-4 rounded-xl bg-[#8ce80e] text-[#080d19] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer hover:bg-[#9df226] transition-colors"
          >
            <span>{language === 'hi' ? 'ट्रैक करें' : 'Track ride'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Past Trips */}
      {trips.length === 0 ? (
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-8 text-center space-y-4">
          <Clock className="w-8 h-8 text-slate-600 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-white">
              {language === 'hi' ? 'अभी कोई पिछली यात्रा नहीं है' : 'No past rides yet'}
            </p>
            <p className="text-xs text-slate-400">
              {language === 'hi'
                ? 'जब आप अपनी पहली राइड पूरी करेंगे, तो वह यहाँ दिखेगी।'
                : 'Completed rides and saved trips will appear here.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onBookNewRide}
            className="min-h-[44px] px-5 rounded-xl bg-[#8ce80e] text-[#080d19] font-bold text-sm cursor-pointer hover:bg-[#9df226] transition-colors"
          >
            {language === 'hi' ? 'राइड बुक करें' : 'Book a ride'}
          </button>
        </div>
      ) : (
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-display font-semibold text-sm sm:text-base text-white truncate">
                  {trip.pickupName} → {trip.dropName}
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {trip.providerName} · {trip.vehicleType}
                  {trip.bookingChannel === 'partner_redirect' ? ' · External' : ''}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {formatTripDate(trip.date)}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono-num font-bold text-base text-white tabular-nums">
                  ₹{trip.fare}
                </span>
                <span className="block text-[11px] text-slate-400 mt-0.5 capitalize">
                  {trip.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
