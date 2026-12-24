import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, Check } from 'lucide-react';
import { Language, WalletTransaction } from '../types';
import { getWalletBalance, getWalletTransactions, addWalletFunds } from '../services/storage';

interface WalletScreenProps {
  language: Language;
  onBalanceChange: (newBalance: number) => void;
}

export const WalletScreen: React.FC<WalletScreenProps> = ({
  language,
  onBalanceChange,
}) => {
  const [balance, setBalance] = useState<number>(() => getWalletBalance());
  const [txns, setTxns] = useState<WalletTransaction[]>(() => getWalletTransactions());
  const [notice, setNotice] = useState<string | null>(null);

  const handleAddMoney = (amount: number) => {
    const updated = addWalletFunds(amount, `UPI Top-up (₹${amount})`, 'upi');
    setBalance(updated);
    setTxns(getWalletTransactions());
    onBalanceChange(updated);
    setNotice(`₹${amount} added to Cabzone Wallet`);
    setTimeout(() => setNotice(null), 2400);
  };

  const formatDate = (ts: number) => {
    try {
      return new Date(ts).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Recent';
    }
  };

  const heading =
    language === 'hi' ? 'Cabzone वॉलेट' : language === 'pa' ? 'Cabzone ਵਾਲਿਟ' : 'Wallet';
  const subheading =
    language === 'hi'
      ? 'डायरेक्ट ONDC राइड के लिए तेज़ और सुरक्षित भुगतान'
      : language === 'pa'
      ? 'ਸਿੱਧੀ ONDC ਰਾਈਡ ਲਈ ਸੁਰੱਖਿਅਤ ਭੁਗਤਾਨ'
      : 'Use Cabzone Wallet for direct ONDC bookings and instant refunds.';

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24 md:pb-12">
      <div className="pb-4 border-b border-slate-800/80">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
          {heading}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{subheading}</p>
      </div>

      {/* Balance Card */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400">
              {language === 'hi' ? 'उपलब्ध बैलेंस' : 'Available balance'}
            </p>
            <p className="font-mono-num font-bold text-4xl text-white mt-1 tabular-nums">
              ₹{balance.toFixed(2)}
            </p>
          </div>
          {notice && (
            <span className="text-xs font-medium text-[#8ce80e] flex items-center gap-1">
              <Check className="w-4 h-4" />
              <span>{notice}</span>
            </span>
          )}
        </div>

        <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
          <p className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-[#8ce80e]" />
            <span>{language === 'hi' ? 'पैसे जोड़ें (UPI)' : 'Add money (Demo UPI)'}</span>
          </p>
          <div className="grid grid-cols-4 gap-2">
            {[100, 200, 500, 1000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => handleAddMoney(amt)}
                className="min-h-[44px] rounded-xl bg-[#080d19] hover:bg-[#8ce80e] hover:text-[#080d19] border border-slate-700 hover:border-[#8ce80e] text-sm font-mono-num font-semibold text-white transition-colors cursor-pointer tabular-nums"
              >
                +₹{amt}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            Live UPI/Card processing connects via Razorpay or Cashfree server keys when publishing.
          </p>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="space-y-3">
        <h2 className="font-display font-semibold text-base text-white">
          {language === 'hi' ? 'लेन-देन इतिहास' : 'Recent transactions'}
        </h2>
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl divide-y divide-slate-800/80 overflow-hidden">
          {txns.map((tx) => (
            <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-full bg-[#080d19] border border-slate-800 flex items-center justify-center shrink-0">
                  {tx.type === 'credit' ? (
                    <ArrowDownLeft className="w-4 h-4 text-[#8ce80e]" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4 text-rose-400" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{tx.description}</p>
                  <p className="text-xs text-slate-500 tabular-nums">{formatDate(tx.timestamp)}</p>
                </div>
              </div>
              <span
                className={`font-mono-num font-semibold text-sm shrink-0 tabular-nums ${
                  tx.type === 'credit' ? 'text-[#8ce80e]' : 'text-rose-400'
                }`}
              >
                {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
