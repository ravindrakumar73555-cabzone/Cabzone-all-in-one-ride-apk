import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RotateCw, Home, PhoneCall } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Unexpected application glitch' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Cabzone Crash-Shield intercepted an error:', error, errorInfo);
  }

  private handleRecover = () => {
    // Reset state and try rerendering
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof window !== 'undefined') {
      window.location.hash = '#dashboard';
      window.location.reload();
    }
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#080d19] text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#0e1628] border-2 border-slate-700/80 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            {/* SHIELD ICON */}
            <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-[#8ce80e]/40 mx-auto flex items-center justify-center text-[#8ce80e] shadow-[0_0_20px_rgba(140,232,14,0.2)]">
              <ShieldAlert className="w-8 h-8 text-[#8ce80e]" />
            </div>

            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-display font-black text-white">
                Cabzone ऑटो-शील्ड सक्रिय (Auto-Shield Active)
              </h2>
              <p className="text-xs text-[#8ce80e] font-semibold">
                ऐप क्रैश होने से बचा लिया गया है · आपका डेटा सुरक्षित है
              </p>
            </div>

            <div className="bg-[#080d19] border border-slate-800 rounded-2xl p-3 text-xs text-slate-300 leading-relaxed text-left space-y-1.5">
              <p>
                किसी तकनीकी समस्या की वजह से ऐप बंद नहीं हुआ, ऑटो-प्रोटेक्शन ने इसे सुरक्षित संभाल लिया है।
              </p>
              <p className="text-[11px] text-slate-500 font-mono truncate">
                Status: {this.state.errorMessage}
              </p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={this.handleRecover}
                className="w-full py-3 px-4 rounded-xl font-display font-bold text-sm bg-gradient-to-r from-[#8ce80e] to-[#a3e635] text-[#080d19] hover:opacity-95 active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCw className="w-4 h-4 stroke-[2.5]" />
                <span>ऐप को तुरंत रीफ्रेश करें (Recover App)</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>मुख्य स्क्रीन पर जाएं (Home)</span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <PhoneCall className="w-3 h-3 text-rose-400" />
              <span>इमरजेंसी में सीधे कॉल करें: </span>
              <a href="tel:112" className="text-rose-400 font-bold underline">112</a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
