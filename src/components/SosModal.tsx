import React, { useState } from 'react';
import {
  X,
  PhoneCall,
  ShieldAlert,
  Send,
  AlertTriangle,
  UserPlus,
  Volume2,
  VolumeX,
  MapPin,
  Share2,
  Check,
} from 'lucide-react';
import { Language, LocationPoint, ActiveRide, EmergencyContact } from '../types';
import { TRANSLATIONS } from '../data/mockData';
import { getEmergencyContacts, saveEmergencyContacts } from '../services/storage';

interface SosModalProps {
  language: Language;
  pickup: LocationPoint;
  drop: LocationPoint | null;
  activeRide: ActiveRide | null;
  onClose: () => void;
}

export const SosModal: React.FC<SosModalProps> = ({
  language,
  pickup,
  drop,
  activeRide,
  onClose,
}) => {
  const [contacts, setContacts] = useState<EmergencyContact[]>(getEmergencyContacts());
  const [isSirenActive, setIsSirenActive] = useState(false);
  const [copiedAlert, setCopiedAlert] = useState(false);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');

  const t = TRANSLATIONS[language];

  // Construct SOS Alert Message
  const alertMessage = `🚨 CABZONE SOS EMERGENCY ALERT!
I need urgent assistance.
📍 Current Location: ${pickup.name} (${pickup.lat.toFixed(4)}, ${pickup.lng.toFixed(4)})
🏁 Destination: ${drop ? drop.name : 'En route'}
${
  activeRide
    ? `🚗 Ride Details: ${activeRide.vehicleType}
🚘 Plate Number: ${activeRide.vehicleNumber}
👤 Driver: ${activeRide.driverName} (${activeRide.driverPhone})
🔑 Start OTP: ${activeRide.otp}`
    : 'Waiting for ride / comparing options'
}
Sent via Cabzone 24x7 Safety Shield`;

  const handleShareWhatsApp = () => {
    const encoded = encodeURIComponent(alertMessage);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const handleShareSms = () => {
    const encoded = encodeURIComponent(alertMessage);
    window.open(`sms:?body=${encoded}`, '_self');
  };

  const handleCopyAlert = () => {
    navigator.clipboard.writeText(alertMessage);
    setCopiedAlert(true);
    setTimeout(() => setCopiedAlert(false), 2500);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    const updated = [
      ...contacts,
      {
        id: `ec-${Date.now()}`,
        name: newContactName.trim(),
        phone: newContactPhone.trim(),
        relationship: 'Trusted Contact',
      },
    ];
    setContacts(updated);
    saveEmergencyContacts(updated);
    setNewContactName('');
    setNewContactPhone('');
    setShowAddContact(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full max-w-lg bg-[#0f172a] border-2 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto ${
          isSirenActive
            ? 'border-rose-500 animate-pulse shadow-[0_0_40px_rgba(244,63,94,0.4)]'
            : 'border-rose-600/60'
        }`}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center text-xl shadow-[0_0_15px_rgba(244,63,94,0.5)]">
              🚨
            </div>
            <div>
              <h2 className="font-display font-black text-lg text-white tracking-tight flex items-center gap-1.5">
                <span>{t.sos_title}</span>
                <span className="bg-rose-500 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded">
                  24x7 Live
                </span>
              </h2>
              <p className="text-xs text-rose-300">
                Direct Indian Police, Helpline & Live Location Dispatch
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

        {/* PRIMARY ONE-TAP EMERGENCY DIALERS */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* 112 NATIONAL EMERGENCY */}
          <a
            href="tel:112"
            className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-700 text-white hover:opacity-95 active:scale-95 transition-all shadow-lg shadow-rose-900/40 flex items-center justify-between"
          >
            <div>
              <span className="block text-[10px] uppercase font-bold text-rose-200">
                National Helpline
              </span>
              <span className="font-mono-num font-black text-2xl text-white">
                112
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/20">
              <PhoneCall className="w-5 h-5" />
            </div>
          </a>

          {/* 100 POLICE CONTROL */}
          <a
            href="tel:100"
            className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-800 text-white hover:opacity-95 active:scale-95 transition-all shadow-lg flex items-center justify-between"
          >
            <div>
              <span className="block text-[10px] uppercase font-bold text-blue-200">
                Police Dispatch
              </span>
              <span className="font-mono-num font-black text-2xl text-white">
                100
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/20">
              <PhoneCall className="w-5 h-5" />
            </div>
          </a>

          {/* 1091 WOMEN SAFETY */}
          <a
            href="tel:1091"
            className="p-3.5 rounded-2xl bg-slate-900 border border-purple-500/40 hover:border-purple-400 text-purple-200 hover:text-white transition-all flex items-center justify-between"
          >
            <div>
              <span className="block text-[10px] uppercase font-bold text-purple-300">
                Women Safety
              </span>
              <span className="font-mono-num font-black text-xl text-purple-400">
                1091
              </span>
            </div>
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300">
              <PhoneCall className="w-4 h-4" />
            </div>
          </a>

          {/* CABZONE SAFETY DESK */}
          <a
            href="tel:18002229663"
            className="p-3.5 rounded-2xl bg-slate-900 border border-[#8ce80e]/40 hover:border-[#8ce80e] text-slate-200 hover:text-white transition-all flex items-center justify-between"
          >
            <div>
              <span className="block text-[10px] uppercase font-bold text-[#8ce80e]">
                Cabzone 24x7
              </span>
              <span className="font-mono-num font-bold text-sm text-white">
                1800 222 9663
              </span>
            </div>
            <div className="p-2 rounded-xl bg-[#8ce80e]/20 text-[#8ce80e]">
              <PhoneCall className="w-4 h-4" />
            </div>
          </a>
        </div>

        {/* BROADCAST LIVE GPS & TRIP DETAILS */}
        <div className="bg-[#080d19] border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>Share Live GPS & Ride Coordinates</span>
            </span>
            <button
              onClick={handleCopyAlert}
              className="text-[11px] font-semibold text-[#8ce80e] hover:underline flex items-center gap-1"
            >
              {copiedAlert ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Copied</span>
                </>
              ) : (
                <span>Copy Text</span>
              )}
            </button>
          </div>

          <div className="text-[11px] text-slate-400 bg-slate-900/90 rounded-xl p-2.5 font-mono line-clamp-3">
            {alertMessage}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Send on WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleShareSms}
              className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send SMS Alert</span>
            </button>
          </div>
        </div>

        {/* EMERGENCY CONTACTS */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>{t.emergency_contacts}</span>
            <button
              type="button"
              onClick={() => setShowAddContact(!showAddContact)}
              className="text-[11px] text-[#8ce80e] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <UserPlus className="w-3 h-3" />
              <span>+ Add Contact</span>
            </button>
          </div>

          {showAddContact && (
            <form onSubmit={handleAddContact} className="p-3 rounded-xl bg-slate-900 border border-slate-700 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Contact Name"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white outline-none"
                  required
                />
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white outline-none"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddContact(false)}
                  className="px-2.5 py-1 text-xs text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded-lg bg-[#8ce80e] text-[#080d19] font-bold text-xs"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-800 bg-[#080d19] rounded-2xl border border-slate-800/80 overflow-hidden">
            {contacts.map((contact) => (
              <div key={contact.id} className="p-3 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">
                    {contact.name}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono-num">
                    {contact.phone} · {contact.relationship}
                  </span>
                </div>
                <a
                  href={`tel:${contact.phone}`}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 text-xs font-bold flex items-center gap-1"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>Call</span>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* LOUD SIREN / DISTRESS ALARM TOGGLE */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setIsSirenActive(!isSirenActive)}
            className={`w-full py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isSirenActive
                ? 'bg-rose-600 border-rose-500 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {isSirenActive ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-rose-500" />}
            <span>{isSirenActive ? 'Stop Emergency Alarm' : 'Sound Emergency Siren Alert'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
