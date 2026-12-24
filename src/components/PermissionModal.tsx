import React from 'react';
import {
  MapPin,
  Image as ImageIcon,
  Camera,
  Mic,
  Bell,
  ShieldCheck,
  X,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { AppPermissionType } from '../types/permissions';
import {
  PERMISSION_METADATA,
  setPermissionStatus,
  requestNativePermission,
} from '../services/permissionService';

interface PermissionModalProps {
  permissionType: AppPermissionType;
  onGranted: () => void;
  onDenied: () => void;
  onClose: () => void;
}

export const PermissionModal: React.FC<PermissionModalProps> = ({
  permissionType,
  onGranted,
  onDenied,
  onClose,
}) => {
  const meta = PERMISSION_METADATA[permissionType];

  const handleGrant = async (isTemporary = false) => {
    // 1. Invoke native browser / device permission request
    await requestNativePermission(permissionType);

    // 2. Persist granted state
    setPermissionStatus(permissionType, 'granted');

    // 3. Callback
    onGranted();
  };

  const handleDeny = () => {
    setPermissionStatus(permissionType, 'denied');
    onDenied();
  };

  const getPermissionIcon = () => {
    switch (permissionType) {
      case 'location':
        return <MapPin className="w-8 h-8 text-[#8ce80e]" />;
      case 'storage':
        return <ImageIcon className="w-8 h-8 text-sky-400" />;
      case 'camera':
        return <Camera className="w-8 h-8 text-amber-400" />;
      case 'microphone':
        return <Mic className="w-8 h-8 text-rose-400" />;
      case 'notification':
        return <Bell className="w-8 h-8 text-purple-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center sm:items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      {/* NATIVE SYSTEM-STYLE PERMISSION DIALOG (Material You / Android 14 Flow) */}
      <div className="w-full max-w-sm bg-[#0e1628] border-2 border-slate-700/80 rounded-3xl p-5 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 relative">
        
        {/* TOP BRAND INDICATOR */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg overflow-hidden bg-slate-900 border border-[#8ce80e]/40 p-0.5">
              <img
                src="/assets/aistudio/logo_7cbeb336.png"
                alt="Cabzone"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="font-display font-black text-xs text-white">
                Cabzone
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                · सिस्टम अनुमति
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-full border border-slate-700">
            <ShieldCheck className="w-3 h-3 text-[#8ce80e]" />
            <span>सुरक्षित</span>
          </div>
        </div>

        {/* HERO ICON & TITLE */}
        <div className="text-center space-y-2 pt-1">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 mx-auto flex items-center justify-center shadow-inner relative group">
            <span className="text-2xl select-none">{meta.icon}</span>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#8ce80e] text-[#080d19] flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
          </div>

          <h3 className="font-display font-black text-base sm:text-lg text-white leading-snug">
            {meta.titleEn}
          </h3>

          <p className="text-xs text-[#8ce80e] font-semibold">
            {meta.titleHi}
          </p>
        </div>

        {/* REASON / PURPOSE EXPLANATION */}
        <div className="bg-[#080d19] border border-slate-800 rounded-2xl p-3 text-left space-y-1.5">
          <p className="text-xs text-slate-200 leading-relaxed font-medium">
            {meta.descHi}
          </p>
          <p className="text-[11px] text-slate-400 leading-normal">
            {meta.descEn}
          </p>
        </div>

        {/* ANDROID MANIFEST TAGS BADGE */}
        <div className="bg-slate-900/60 rounded-xl px-2.5 py-1.5 border border-slate-800 flex items-center justify-between text-[9px] text-slate-400 font-mono">
          <span className="text-slate-500">Android Tag:</span>
          <span className="text-[#facc15] truncate max-w-[200px]">
            {meta.androidPermissionTags[0].replace('android.permission.', '')}
          </span>
        </div>

        {/* NATIVE-STYLE ACTION BUTTONS (3 Options) */}
        <div className="space-y-2 pt-1">
          {/* OPTION 1: WHILE USING THE APP (अनुमति दें) */}
          <button
            type="button"
            onClick={() => handleGrant(false)}
            className="w-full py-3 px-4 rounded-xl font-display font-bold text-xs sm:text-sm bg-gradient-to-r from-[#8ce80e] to-[#a3e635] text-[#080d19] hover:opacity-95 active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>ऐप का उपयोग करते समय अनुमति दें</span>
            <span className="text-[11px] font-normal opacity-80">(While using app)</span>
          </button>

          {/* OPTION 2: ONLY THIS TIME (सिर्फ इस बार) */}
          <button
            type="button"
            onClick={() => handleGrant(true)}
            className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-200 hover:text-white bg-slate-800/90 hover:bg-slate-800 border border-slate-700 active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>सिर्फ इस बार अनुमति दें (Only this time)</span>
          </button>

          {/* OPTION 3: DON'T ALLOW (अनुमति न दें) */}
          <button
            type="button"
            onClick={handleDeny}
            className="w-full py-2 px-4 rounded-xl font-semibold text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors cursor-pointer text-center"
          >
            अनुमति न दें (Don’t allow)
          </button>
        </div>

      </div>
    </div>
  );
};
