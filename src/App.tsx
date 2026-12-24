import React, { useState, useEffect } from 'react';
import { Header, AppScreen } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import { WelcomeSplashScreen } from './components/WelcomeSplashScreen';
import { ActiveMap } from './components/ActiveMap';
import { SearchDashboard } from './components/SearchDashboard';
import { PriceMatrixScreen } from './components/PriceMatrixScreen';
import { InDriveBargainModal } from './components/InDriveBargainModal';
import { WebViewModal } from './components/WebViewModal';
import { ActiveRideShield } from './components/ActiveRideShield';
import { RidesScreen } from './components/RidesScreen';
import { WalletScreen } from './components/WalletScreen';
import { AccountScreen } from './components/AccountScreen';
import { SosModal } from './components/SosModal';
import { VoiceSaarthiBot } from './components/VoiceSaarthiBot';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  Language,
  LocationPoint,
  VehicleCategory,
  RideOption,
  ActiveRide,
} from './types';
import { AppPermissionType } from './types/permissions';
import { getPermissionStatus } from './services/permissionService';
import { PermissionModal } from './components/PermissionModal';
import { POPULAR_LOCATIONS } from './data/mockData';
import {
  getAuthSession,
  clearAuthSession,
  AuthSession,
  getActiveRide,
  saveActiveRide,
  wipeActiveRide,
  getLanguagePreference,
  saveLanguagePreference,
  UserProfile,
  getUserProfile,
  getWalletBalance,
} from './services/storage';

export default function App() {
  const [authSession, setAuthSession] = useState<AuthSession | null>(() => getAuthSession());
  const [userProfile, setUserProfile] = useState<UserProfile>(() => getUserProfile());
  const [walletBalance, setWalletBalance] = useState<number>(() => getWalletBalance());

  const [showWelcomeSplash, setShowWelcomeSplash] = useState<boolean>(() => {
    const session = getAuthSession();
    return !!(session && session.isLoggedIn);
  });

  const [currentScreen, setCurrentScreen] = useState<AppScreen>(() => {
    const session = getAuthSession();
    const activeRide = getActiveRide();
    if (session && session.isLoggedIn) {
      return activeRide ? 'active_ride' : 'dashboard';
    }
    return 'login';
  });

  const [language, setLanguage] = useState<Language>('en');
  const [pickup, setPickup] = useState<LocationPoint>(POPULAR_LOCATIONS[0]);
  const [drop, setDrop] = useState<LocationPoint | null>(POPULAR_LOCATIONS[1]);
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory>('auto_bike');

  // Modals
  const [selectedBargainOption, setSelectedBargainOption] = useState<RideOption | null>(null);
  const [selectedWebViewOption, setSelectedWebViewOption] = useState<RideOption | null>(null);
  const [isSosOpen, setIsSosOpen] = useState(false);

  // Active Ride
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  // Runtime Permissions
  const [activePermissionPrompt, setActivePermissionPrompt] = useState<AppPermissionType | null>(null);
  const [onPermissionGrantedCallback, setOnPermissionGrantedCallback] = useState<(() => void) | null>(null);

  const requestAppPermission = (type: AppPermissionType, onGranted: () => void) => {
    const status = getPermissionStatus(type);
    if (status === 'granted') {
      onGranted();
    } else {
      setOnPermissionGrantedCallback(() => onGranted);
      setActivePermissionPrompt(type);
    }
  };

  const navigateToScreen = (targetScreen: AppScreen, replace = false) => {
    setIsSosOpen(false);
    setSelectedBargainOption(null);
    setSelectedWebViewOption(null);

    const stateObj = { screen: targetScreen, modal: null };
    const url = `#${targetScreen}`;

    if (replace) {
      window.history.replaceState(stateObj, '', url);
    } else {
      window.history.pushState(stateObj, '', url);
    }
    setCurrentScreen(targetScreen);
  };

  const handleOpenSos = () => {
    window.history.pushState(
      { screen: currentScreen, modal: 'sos' },
      '',
      `#${currentScreen}?modal=sos`
    );
    setIsSosOpen(true);
  };

  const handleCloseSos = () => {
    if (window.history.state?.modal === 'sos') {
      window.history.back();
    } else {
      setIsSosOpen(false);
    }
  };

  const handleOpenBargain = (option: RideOption) => {
    window.history.pushState(
      { screen: currentScreen, modal: 'bargain' },
      '',
      `#${currentScreen}?modal=bargain`
    );
    setSelectedBargainOption(option);
  };

  const handleCloseBargain = () => {
    if (window.history.state?.modal === 'bargain') {
      window.history.back();
    } else {
      setSelectedBargainOption(null);
    }
  };

  const handleOpenWebView = (option: RideOption) => {
    window.history.pushState(
      { screen: currentScreen, modal: 'webview' },
      '',
      `#${currentScreen}?modal=webview`
    );
    setSelectedWebViewOption(option);
  };

  const handleCloseWebView = () => {
    if (window.history.state?.modal === 'webview') {
      window.history.back();
    } else {
      setSelectedWebViewOption(null);
    }
  };

  const handleStepBack = () => {
    if (isSosOpen) return handleCloseSos();
    if (selectedBargainOption) return handleCloseBargain();
    if (selectedWebViewOption) return handleCloseWebView();
    if (currentScreen === 'price_matrix') {
      if (window.history.state?.screen === 'price_matrix') {
        window.history.back();
      } else {
        navigateToScreen('dashboard');
      }
      return;
    }
    if (currentScreen === 'active_ride') {
      navigateToScreen('dashboard');
    }
  };

  const canStepBack =
    isSosOpen ||
    !!selectedBargainOption ||
    !!selectedWebViewOption ||
    currentScreen === 'price_matrix' ||
    currentScreen === 'active_ride';

  useEffect(() => {
    const savedLang = getLanguagePreference() as Language;
    if (savedLang) setLanguage(savedLang);

    const session = getAuthSession();
    if (session) setAuthSession(session);

    const savedRide = getActiveRide();
    if (savedRide) setActiveRide(savedRide);

    const isLoggedIn = !!(session && session.isLoggedIn);
    const initialScreen: AppScreen = isLoggedIn
      ? savedRide
        ? 'active_ride'
        : 'dashboard'
      : 'login';

    window.history.replaceState({ screen: initialScreen, modal: null }, '', `#${initialScreen}`);
    setCurrentScreen(initialScreen);
    if (isLoggedIn) setShowWelcomeSplash(true);

    const onPopState = (event: PopStateEvent) => {
      const state = event.state;
      if (!state) {
        setIsSosOpen(false);
        setSelectedBargainOption(null);
        setSelectedWebViewOption(null);
        const activeSess = getAuthSession();
        setCurrentScreen(activeSess?.isLoggedIn ? 'dashboard' : 'login');
        return;
      }

      const activeModal = state.modal;
      setIsSosOpen(activeModal === 'sos');
      if (activeModal !== 'bargain') setSelectedBargainOption(null);
      if (activeModal !== 'webview') setSelectedWebViewOption(null);

      if (state.screen) {
        const activeSess = getAuthSession();
        if (state.screen === 'login' && activeSess?.isLoggedIn) {
          setCurrentScreen('dashboard');
        } else {
          setCurrentScreen(state.screen as AppScreen);
        }
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    saveLanguagePreference(lang);
  };

  const handleLoginSuccess = (session: AuthSession) => {
    setAuthSession(session);
    setShowWelcomeSplash(true);
    const savedRide = getActiveRide();
    if (savedRide) {
      setActiveRide(savedRide);
      navigateToScreen('active_ride', true);
    } else {
      navigateToScreen('dashboard', true);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setAuthSession(null);
    setShowWelcomeSplash(false);
    navigateToScreen('login', true);
  };

  const handleDetectGps = () => {
    setIsDetectingGps(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setPickup({
            name: `Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
            shortName: 'Current Location',
            lat,
            lng,
            city: 'Live GPS',
          });
          setIsDetectingGps(false);
        },
        () => {
          setPickup(POPULAR_LOCATIONS[0]);
          setIsDetectingGps(false);
        },
        { timeout: 7000 }
      );
    } else {
      setPickup(POPULAR_LOCATIONS[0]);
      setIsDetectingGps(false);
    }
  };

  useEffect(() => {
    if (authSession?.isLoggedIn && !showWelcomeSplash && currentScreen === 'dashboard') {
      const locStatus = getPermissionStatus('location');
      if (locStatus === 'prompt') {
        const timer = setTimeout(() => {
          requestAppPermission('location', handleDetectGps);
        }, 900);
        return () => clearTimeout(timer);
      }
    }
  }, [authSession?.isLoggedIn, showWelcomeSplash, currentScreen]);

  const handleGpsClick = () => {
    requestAppPermission('location', handleDetectGps);
  };

  const handleSelectRideOption = (option: RideOption) => {
    if (!drop) return;

    if (option.actionType === 'direct_ondc') {
      const isAuto = option.category === 'auto_bike';
      const cityLow = (pickup.city || '').toLowerCase();
      let plate = 'PB 10 BM 2981';
      let driver = isAuto ? 'Baldev Singh' : 'Jaswinder Kumar';

      if (cityLow.includes('kolkata')) {
        plate = isAuto ? 'WB 04 B 7892' : 'WB 02 AH 5410';
        driver = isAuto ? 'Subhash Mondal' : 'Debabrata Ghosh';
      } else if (cityLow.includes('chandigarh')) {
        plate = isAuto ? 'CH 01 TA 4120' : 'CH 01 BV 8934';
        driver = isAuto ? 'Harpreet Singh' : 'Sukhwinder Sharma';
      } else if (cityLow.includes('bengaluru')) {
        plate = isAuto ? 'KA 05 AJ 3321' : 'KA 01 MH 6620';
        driver = isAuto ? 'Manjunath Gowda' : 'Suresh Kumar';
      } else if (cityLow.includes('delhi')) {
        plate = isAuto ? 'DL 1R TA 9081' : 'DL 1Z C 4521';
        driver = isAuto ? 'Rajesh Yadav' : 'Sunil Rawat';
      }

      const newRide: ActiveRide = {
        id: `ride-${Date.now()}`,
        provider: option.provider,
        providerName: option.providerName,
        vehicleType: option.vehicleType,
        driverName: driver,
        driverPhone: '+91 98765 11245',
        vehicleNumber: plate,
        driverRating: 4.9,
        otp: Math.floor(1000 + Math.random() * 9000).toString(),
        fare: option.finalFare,
        pickup,
        drop,
        startTime: Date.now(),
        status: 'driver_assigned',
        bookingChannel: 'ondc_direct',
      };
      saveActiveRide(newRide);
      setActiveRide(newRide);
      navigateToScreen('active_ride');
    } else if (option.actionType === 'bargain') {
      handleOpenBargain(option);
    } else {
      handleOpenWebView(option);
    }
  };

  const handleConfirmRideFromModal = (ride: ActiveRide) => {
    saveActiveRide(ride);
    setActiveRide(ride);
    setSelectedBargainOption(null);
    setSelectedWebViewOption(null);
    navigateToScreen('active_ride');
  };

  const handleRideWiped = () => {
    wipeActiveRide();
    setActiveRide(null);
  };

  const handleNewBooking = () => {
    wipeActiveRide();
    setActiveRide(null);
    navigateToScreen('dashboard');
  };

  const isLoggedIn = !!authSession?.isLoggedIn;

  return (
    <div className="min-h-screen bg-[#080d19] text-slate-100 flex flex-col font-sans selection:bg-[#8ce80e]/30 selection:text-[#8ce80e]">
      {showWelcomeSplash && isLoggedIn && authSession && (
        <WelcomeSplashScreen
          language={language}
          authSession={authSession}
          userProfile={userProfile}
          durationMs={2600}
          onComplete={() => {
            setShowWelcomeSplash(false);
            if (currentScreen === 'login') {
              navigateToScreen('dashboard', true);
            }
          }}
        />
      )}

      {/* Original Top Header with Rotating Ad Banner, Wallet & Profile */}
      <Header
        language={language}
        authSession={authSession}
        currentScreen={currentScreen}
        userProfile={userProfile}
        walletBalance={walletBalance}
        canStepBack={canStepBack}
        onStepBack={handleStepBack}
        onNavigateHome={() => navigateToScreen(activeRide ? 'active_ride' : 'dashboard')}
        onOpenWallet={() => navigateToScreen('wallet')}
        onOpenProfile={() => navigateToScreen('account')}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-x-hidden">
        {currentScreen === 'login' && (
          <div className="flex-1 flex flex-col justify-center">
            <WelcomeScreen
              language={language}
              existingSession={authSession}
              activeRide={activeRide}
              onLoginSuccess={handleLoginSuccess}
              onResumeActiveRide={() => navigateToScreen('active_ride')}
              onProceedToDashboard={() => navigateToScreen('dashboard')}
            />
          </div>
        )}

        {/* Original Vertical Stacked Dashboard: Live Map above Search Panel */}
        {currentScreen === 'dashboard' && (
          <div className="flex-1 flex flex-col pb-20">
            <div className="h-[38vh] min-h-[280px] sm:min-h-[340px] w-full relative border-b border-slate-800/80">
              <ActiveMap pickup={pickup} drop={drop} />
            </div>

            <div className="flex-1">
              <SearchDashboard
                language={language}
                pickup={pickup}
                drop={drop}
                selectedCategory={selectedCategory}
                onPickupChange={setPickup}
                onDropChange={setDrop}
                onCategoryChange={setSelectedCategory}
                onCompareRides={() => navigateToScreen('price_matrix')}
                onUseCurrentGps={handleGpsClick}
                isDetectingGps={isDetectingGps}
              />
            </div>
          </div>
        )}

        {currentScreen === 'price_matrix' && drop && (
          <PriceMatrixScreen
            language={language}
            pickup={pickup}
            drop={drop}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onBack={handleStepBack}
            onSelectOption={handleSelectRideOption}
          />
        )}

        {currentScreen === 'active_ride' && activeRide && (
          <ActiveRideShield
            language={language}
            ride={activeRide}
            onRideCompleted={(updated) => setActiveRide(updated)}
            onRideWiped={handleRideWiped}
            onNewBooking={handleNewBooking}
            onOpenSos={handleOpenSos}
          />
        )}

        {currentScreen === 'rides' && (
          <RidesScreen
            language={language}
            activeRide={activeRide}
            onResumeActiveRide={() => navigateToScreen('active_ride')}
            onBookNewRide={() => navigateToScreen('dashboard')}
          />
        )}

        {currentScreen === 'wallet' && (
          <WalletScreen
            language={language}
            onBalanceChange={(bal) => setWalletBalance(bal)}
          />
        )}

        {currentScreen === 'account' && (
          <AccountScreen
            language={language}
            authSession={authSession}
            userProfile={userProfile}
            onLanguageChange={handleLanguageChange}
            onProfileUpdate={(updated) => setUserProfile(updated)}
            onOpenFullSos={handleOpenSos}
            onSwitchAccount={() => navigateToScreen('login')}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Kept Bottom Navigation Bar: Home, Activity, Wallet, Profile */}
      {isLoggedIn && currentScreen !== 'login' && (
        <BottomNav
          language={language}
          currentScreen={currentScreen}
          hasActiveRide={!!activeRide}
          onNavigate={(screen) => navigateToScreen(screen)}
        />
      )}

      {/* SOS Modal */}
      {isSosOpen && (
        <SosModal
          language={language}
          pickup={pickup}
          drop={drop}
          activeRide={activeRide}
          onClose={handleCloseSos}
        />
      )}

      {/* inDrive Bargaining Modal */}
      {selectedBargainOption && drop && (
        <InDriveBargainModal
          language={language}
          option={selectedBargainOption}
          pickup={pickup}
          drop={drop}
          onClose={handleCloseBargain}
          onConfirmBargainedRide={handleConfirmRideFromModal}
        />
      )}

      {/* Smart App-First + Web-Fallback Redirect Sheet */}
      {selectedWebViewOption && drop && (
        <WebViewModal
          language={language}
          option={selectedWebViewOption}
          pickup={pickup}
          drop={drop}
          onClose={handleCloseWebView}
          onConfirmPartnerRide={handleConfirmRideFromModal}
        />
      )}

      {/* Cabzone Saarthi Floating Voice Assistant */}
      {isLoggedIn && (
        <VoiceSaarthiBot
          pickup={pickup}
          selectedCategory={selectedCategory}
          onDestinationSelected={(loc) => setDrop(loc)}
          onCategoryChange={(cat) => setSelectedCategory(cat)}
          onCompareRides={() => navigateToScreen('price_matrix')}
          onDirectBook={(option) => handleSelectRideOption(option)}
        />
      )}

      {/* Runtime Permission Prompt */}
      {activePermissionPrompt && (
        <PermissionModal
          permissionType={activePermissionPrompt}
          onGranted={() => {
            const cb = onPermissionGrantedCallback;
            setActivePermissionPrompt(null);
            setOnPermissionGrantedCallback(null);
            if (cb) cb();
          }}
          onDenied={() => {
            setActivePermissionPrompt(null);
            setOnPermissionGrantedCallback(null);
          }}
          onClose={() => {
            setActivePermissionPrompt(null);
            setOnPermissionGrantedCallback(null);
          }}
        />
      )}
      {/* Offline Connectivity Banner */}
      <OfflineIndicator />
    </div>
  );
}
