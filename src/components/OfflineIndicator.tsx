import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-3 z-50 flex items-center gap-2 rounded-xl bg-amber-500/95 text-[#080d19] px-3 py-2 text-xs font-bold shadow-lg border border-amber-300/70 backdrop-blur-sm">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — कैश किया हुआ डेटा दिख रहा है</span>
    </div>
  );
};
