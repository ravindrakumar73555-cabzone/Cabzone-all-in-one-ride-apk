export type Language = 'en' | 'hi' | 'pa';

export type VehicleCategory = 'auto_bike' | 'cabs';

export interface LocationPoint {
  name: string;
  shortName: string;
  lat: number;
  lng: number;
  city: string;
}

export type ProviderType =
  | 'ondc'
  | 'uber'
  | 'ola'
  | 'rapido'
  | 'indrive'
  | 'blusmart'
  | 'yatrisathi'
  | 'nammayatri'
  | 'bharattaxi'
  | 'snapecabs'
  | 'jugnoo'
  | 'meru'
  | 'shoffr';

export type VehicleTier = 'mini' | 'sedan' | 'suv' | 'auto' | 'bike' | 'ev';

export interface RideOption {
  id: string;
  provider: ProviderType;
  providerName: string;
  category: VehicleCategory;
  vehicleTier?: VehicleTier;
  seatingCapacity?: number;
  isAc?: boolean;
  distanceAwayKm?: number;
  vehicleType: string;
  vehicleSubtype: string;
  logo: string;
  badgeColor: string;
  etaMinutes: number;
  baseFare: number;
  finalFare: number; // Includes background ₹2.50 convenience fee for direct ONDC
  rating: number;
  actionType: 'direct_ondc' | 'webview' | 'bargain';
  actionLabelKey: string;
  ecoFriendly?: boolean;
  websiteUrl?: string;
  cityName?: string;
  isRegionalSpecial?: boolean;
}

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  timestamp: number;
  paymentMethod?: 'upi' | 'card' | 'netbanking' | 'wallet_cashback' | 'ride_payment';
}

export type BookingChannel = 'ondc_direct' | 'partner_redirect' | 'indrive_bargain';

export interface ActiveRide {
  id: string;
  provider: ProviderType;
  providerName: string;
  vehicleType: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  driverRating: number;
  otp: string;
  fare: number;
  pickup: LocationPoint;
  drop: LocationPoint;
  startTime: number;
  status: 'driver_assigned' | 'arriving' | 'in_progress' | 'completed';
  completedAt?: number;
  bookingChannel?: BookingChannel;
  trackingUrl?: string;
}

export interface BannerAd {
  id: string;
  headline: string;
  tagline: string;
  brand: string;
  accentColor: string;
  linkText: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface UserProfile {
  name: string;
  mobile: string;
  lastLoginTimestamp: string;
  emergencyContacts: EmergencyContact[];
}

export interface PastTrip {
  id: string;
  date: number; // timestamp in ms
  provider: ProviderType;
  providerName: string;
  vehicleType: string;
  fare: number;
  pickupName: string;
  dropName: string;
  status: 'completed' | 'cancelled';
  bookingChannel?: BookingChannel;
}
