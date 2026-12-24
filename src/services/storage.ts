import { ActiveRide, EmergencyContact, PastTrip, WalletTransaction } from '../types';

const STORAGE_KEY_AUTH = 'cabzone_auth_session';
const STORAGE_KEY_ACTIVE_RIDE = 'cabzone_active_ride_buffer';
const STORAGE_KEY_LANGUAGE = 'cabzone_lang';
const STORAGE_KEY_EMERGENCY = 'cabzone_emergency_contacts';
const STORAGE_KEY_USER_NAME = 'cabzone_user_name';
const STORAGE_KEY_TRIP_HISTORY = 'cabzone_trip_history';

export interface AuthSession {
  mobile: string;
  lastLoginTimestamp: string;
  isLoggedIn: boolean;
}

export function saveAuthSession(mobile: string): AuthSession {
  const session: AuthSession = {
    mobile,
    lastLoginTimestamp: new Date().toISOString(),
    isLoggedIn: true,
  };
  try {
    localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(session));
  } catch (e) {
    console.error('Storage error:', e);
  }
  return session;
}

export function getAuthSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_AUTH);
  } catch (e) {
    console.error(e);
  }
}

/**
 * Emergency Contacts Management for SOS
 */
const DEFAULT_EMERGENCY_CONTACTS: EmergencyContact[] = [
  { id: 'ec-1', name: 'Family Contact', phone: '+91 98140 11223', relationship: 'Home / Family' },
  { id: 'ec-2', name: 'Emergency Friend', phone: '+91 98721 44556', relationship: 'Friend' },
];

export function getEmergencyContacts(): EmergencyContact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EMERGENCY);
    if (!raw) return DEFAULT_EMERGENCY_CONTACTS;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_EMERGENCY_CONTACTS;
  }
}

export function saveEmergencyContacts(contacts: EmergencyContact[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_EMERGENCY, JSON.stringify(contacts));
  } catch (e) {
    console.error(e);
  }
}

export interface UserProfile {
  name: string;
  age: string;
  photoUrl: string;
}

const STORAGE_KEY_USER_PROFILE = 'cabzone_user_profile_data';

export function getUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER_PROFILE);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        name: parsed.name || localStorage.getItem(STORAGE_KEY_USER_NAME) || 'Cabzone Rider',
        age: parsed.age || '26',
        photoUrl: parsed.photoUrl || '',
      };
    }
  } catch {}
  return {
    name: localStorage.getItem(STORAGE_KEY_USER_NAME) || 'Cabzone Rider',
    age: '26',
    photoUrl: '',
  };
}

export function saveUserProfile(profile: Partial<UserProfile>): UserProfile {
  try {
    const current = getUserProfile();
    const updated: UserProfile = { ...current, ...profile };
    localStorage.setItem(STORAGE_KEY_USER_PROFILE, JSON.stringify(updated));
    if (updated.name) {
      localStorage.setItem(STORAGE_KEY_USER_NAME, updated.name);
    }
    return updated;
  } catch (e) {
    console.error('Error saving user profile:', e);
    return {
      name: profile.name || 'Cabzone Rider',
      age: profile.age || '26',
      photoUrl: profile.photoUrl || '',
    };
  }
}

export function getUserName(): string {
  try {
    return getUserProfile().name || 'Cabzone Rider';
  } catch {
    return 'Cabzone Rider';
  }
}

export function saveUserName(name: string): void {
  try {
    saveUserProfile({ name });
  } catch (e) {
    console.error(e);
  }
}


/**
 * Trip History Management (stored in localStorage)
 */
const INITIAL_SEED_TRIPS: PastTrip[] = [
  {
    id: 'cz-trip-101',
    date: Date.now() - 26 * 60 * 60 * 1000, // yesterday
    provider: 'ondc',
    providerName: 'ONDC Namma Yatri',
    vehicleType: 'ONDC Auto',
    fare: 48,
    pickupName: 'Makar Colony, Giaspura',
    dropName: 'Ludhiana Railway Station',
    status: 'completed',
  },
  {
    id: 'cz-trip-102',
    date: Date.now() - 74 * 60 * 60 * 1000, // 3 days ago
    provider: 'uber',
    providerName: 'Uber India',
    vehicleType: 'Uber Go (AC Hatchback)',
    fare: 112,
    pickupName: 'Clock Tower (Ghanta Ghar)',
    dropName: 'MBD Neopolis Mall',
    status: 'completed',
  },
];

export function getTripHistory(): PastTrip[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TRIP_HISTORY);
    if (!raw) {
      // Seed with initial realistic records
      localStorage.setItem(STORAGE_KEY_TRIP_HISTORY, JSON.stringify(INITIAL_SEED_TRIPS));
      return INITIAL_SEED_TRIPS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_SEED_TRIPS;
  }
}

export function addTripToHistory(ride: ActiveRide): void {
  try {
    const existing = getTripHistory();
    const newTrip: PastTrip = {
      id: `cz-trip-${Date.now()}`,
      date: ride.completedAt || Date.now(),
      provider: ride.provider,
      providerName: ride.providerName,
      vehicleType: ride.vehicleType,
      fare: ride.fare,
      pickupName: ride.pickup.shortName || ride.pickup.name,
      dropName: ride.drop.shortName || ride.drop.name,
      status: 'completed',
      bookingChannel: ride.bookingChannel,
    };
    // Prepend new trip to the top
    const updated = [newTrip, ...existing];
    localStorage.setItem(STORAGE_KEY_TRIP_HISTORY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving trip history:', e);
  }
}

export function clearTripHistory(): void {
  try {
    localStorage.setItem(STORAGE_KEY_TRIP_HISTORY, JSON.stringify([]));
  } catch (e) {
    console.error(e);
  }
}

/**
 * Crash Protection & Active Buffer Shield
 */
export function saveActiveRide(ride: ActiveRide): void {
  try {
    localStorage.setItem(STORAGE_KEY_ACTIVE_RIDE, JSON.stringify(ride));
  } catch (e) {
    console.error(e);
  }
}

export function getActiveRide(): ActiveRide | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ACTIVE_RIDE);
    if (!raw) return null;
    const ride: ActiveRide = JSON.parse(raw);

    // If completed, check 1-hour auto wipe rule (3600 seconds)
    if (ride.status === 'completed' && ride.completedAt) {
      const elapsedMs = Date.now() - ride.completedAt;
      const oneHourMs = 60 * 60 * 1000;
      if (elapsedMs >= oneHourMs) {
        // Auto-wipe expired ride!
        wipeActiveRide();
        return null;
      }
    }
    return ride;
  } catch {
    return null;
  }
}

export function wipeActiveRide(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_ACTIVE_RIDE);
  } catch (e) {
    console.error(e);
  }
}

export function saveLanguagePreference(lang: string): void {
  try {
    localStorage.setItem(STORAGE_KEY_LANGUAGE, lang);
  } catch (e) {
    console.error(e);
  }
}

export function getLanguagePreference(): string {
  try {
    return localStorage.getItem(STORAGE_KEY_LANGUAGE) || 'en';
  } catch {
    return 'en';
  }
}

/**
 * 💳 CABZONE WALLET SYSTEM (कैबज़ोन वॉलेट व भुगतान)
 */
const STORAGE_KEY_WALLET_BALANCE = 'cabzone_wallet_balance';
const STORAGE_KEY_WALLET_TRANSACTIONS = 'cabzone_wallet_txns';

const INITIAL_WALLET_BALANCE = 250; // ₹250 welcome bonus for instant testing
const INITIAL_WALLET_TXNS: WalletTransaction[] = [
  {
    id: 'tx-init-01',
    type: 'credit',
    amount: 250,
    description: 'Welcome Bonus · Cabzone Wallet Active',
    timestamp: Date.now() - 24 * 60 * 60 * 1000,
    paymentMethod: 'wallet_cashback',
  },
];

export function getWalletBalance(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WALLET_BALANCE);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY_WALLET_BALANCE, INITIAL_WALLET_BALANCE.toString());
      return INITIAL_WALLET_BALANCE;
    }
    const val = parseFloat(raw);
    return isNaN(val) ? 0 : val;
  } catch {
    return INITIAL_WALLET_BALANCE;
  }
}

export function getWalletTransactions(): WalletTransaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WALLET_TRANSACTIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_WALLET_TRANSACTIONS, JSON.stringify(INITIAL_WALLET_TXNS));
      return INITIAL_WALLET_TXNS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_WALLET_TXNS;
  }
}

export function addWalletFunds(
  amount: number,
  description = 'Wallet Top-up via UPI',
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'wallet_cashback' = 'upi'
): number {
  try {
    const current = getWalletBalance();
    const updated = Math.round((current + amount) * 100) / 100;
    localStorage.setItem(STORAGE_KEY_WALLET_BALANCE, updated.toString());

    const txns = getWalletTransactions();
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      type: 'credit',
      amount,
      description,
      timestamp: Date.now(),
      paymentMethod,
    };
    localStorage.setItem(STORAGE_KEY_WALLET_TRANSACTIONS, JSON.stringify([newTx, ...txns]));
    return updated;
  } catch (e) {
    console.error('Wallet error:', e);
    return getWalletBalance();
  }
}

export function deductWalletFunds(
  amount: number,
  description = 'Ride Booking Payment'
): { success: boolean; newBalance: number } {
  try {
    const current = getWalletBalance();
    if (current < amount) {
      return { success: false, newBalance: current };
    }
    const updated = Math.round((current - amount) * 100) / 100;
    localStorage.setItem(STORAGE_KEY_WALLET_BALANCE, updated.toString());

    const txns = getWalletTransactions();
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      type: 'debit',
      amount,
      description,
      timestamp: Date.now(),
      paymentMethod: 'ride_payment',
    };
    localStorage.setItem(STORAGE_KEY_WALLET_TRANSACTIONS, JSON.stringify([newTx, ...txns]));
    return { success: true, newBalance: updated };
  } catch (e) {
    console.error('Wallet error:', e);
    return { success: false, newBalance: getWalletBalance() };
  }
}

/**
 * 👑 CABZONE OWNER CONSOLE & REVENUE AUDIT SYSTEM (मालिक कंट्रोल व कमाई का हिसाब)
 */
export interface OwnerEarningEntry {
  id: string;
  timestamp: number;
  type: 'convenience_fee' | 'affiliate_referral' | 'wallet_topup';
  amount: number;
  source: string; // e.g. 'ONDC Auto Ride #PB-10', 'Uber DeepLink Redirect'
  status: 'settled' | 'pending';
}

export interface AppErrorLog {
  id: string;
  timestamp: number;
  message: string;
  context: string;
  severity: 'low' | 'medium' | 'critical';
}

const STORAGE_KEY_OWNER_EARNINGS = 'cabzone_owner_earnings';
const STORAGE_KEY_APP_ERRORS = 'cabzone_app_error_logs';

const INITIAL_OWNER_EARNINGS: OwnerEarningEntry[] = [
  {
    id: 'earn-101',
    timestamp: Date.now() - 3 * 60 * 60 * 1000,
    type: 'convenience_fee',
    amount: 5.0,
    source: 'ONDC Auto Booking (Ludhiana)',
    status: 'settled',
  },
  {
    id: 'earn-102',
    timestamp: Date.now() - 7 * 60 * 60 * 1000,
    type: 'affiliate_referral',
    amount: 50.0,
    source: 'Uber Rider DeepLink Referral',
    status: 'settled',
  },
  {
    id: 'earn-103',
    timestamp: Date.now() - 14 * 60 * 60 * 1000,
    type: 'convenience_fee',
    amount: 5.0,
    source: 'Bharat Taxi Local Mini',
    status: 'settled',
  },
  {
    id: 'earn-104',
    timestamp: Date.now() - 22 * 60 * 60 * 1000,
    type: 'affiliate_referral',
    amount: 25.0,
    source: 'Rapido Bike Booking Referral',
    status: 'settled',
  },
];

export function getOwnerEarnings(): OwnerEarningEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_OWNER_EARNINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_OWNER_EARNINGS, JSON.stringify(INITIAL_OWNER_EARNINGS));
      return INITIAL_OWNER_EARNINGS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_OWNER_EARNINGS;
  }
}

export function recordOwnerEarning(
  type: 'convenience_fee' | 'affiliate_referral' | 'wallet_topup',
  amount: number,
  source: string
): void {
  try {
    const current = getOwnerEarnings();
    const newEntry: OwnerEarningEntry = {
      id: `earn-${Date.now()}`,
      timestamp: Date.now(),
      type,
      amount,
      source,
      status: 'settled',
    };
    localStorage.setItem(STORAGE_KEY_OWNER_EARNINGS, JSON.stringify([newEntry, ...current]));
  } catch (e) {
    console.error('Error recording owner earning:', e);
  }
}

export function getAppErrorLogs(): AppErrorLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_APP_ERRORS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function logAppError(message: string, context = 'General', severity: 'low' | 'medium' | 'critical' = 'low'): void {
  try {
    const current = getAppErrorLogs();
    const newLog: AppErrorLog = {
      id: `err-${Date.now()}`,
      timestamp: Date.now(),
      message,
      context,
      severity,
    };
    localStorage.setItem(STORAGE_KEY_APP_ERRORS, JSON.stringify([newLog, ...current].slice(0, 50)));
  } catch (e) {
    console.error('Error logging app error:', e);
  }
}

