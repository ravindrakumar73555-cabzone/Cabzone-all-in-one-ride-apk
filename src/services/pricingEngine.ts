import { LocationPoint, RideOption, VehicleCategory, VehicleTier } from '../types';

/**
 * Calculates straight line distance using Haversine formula in km
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightDist = R * c;

  // Indian urban road curvature factor ~ 1.25x
  const roadDist = straightDist * 1.25;
  return Math.max(2.2, Number(roadDist.toFixed(1)));
}

/**
 * City & Region detection engine across all states in India
 */
export function detectCityRegion(pickup: LocationPoint): {
  key: 'kolkata' | 'chandigarh' | 'bengaluru' | 'delhi' | 'mumbai' | 'punjab' | 'all_india';
  displayName: string;
} {
  const text = (
    (pickup.city || '') +
    ' ' +
    (pickup.name || '') +
    ' ' +
    (pickup.shortName || '')
  ).toLowerCase();

  if (
    text.includes('kolkata') ||
    text.includes('howrah') ||
    text.includes('salt lake') ||
    text.includes('calcutta') ||
    text.includes('park street')
  ) {
    return { key: 'kolkata', displayName: 'Kolkata' };
  }

  if (
    text.includes('chandigarh') ||
    text.includes('mohali') ||
    text.includes('panchkula') ||
    text.includes('sukhna')
  ) {
    return { key: 'chandigarh', displayName: 'Chandigarh Tri-City' };
  }

  if (
    text.includes('bengaluru') ||
    text.includes('bangalore') ||
    text.includes('koramangala') ||
    text.includes('indiranagar') ||
    text.includes('whitefield')
  ) {
    return { key: 'bengaluru', displayName: 'Bengaluru' };
  }

  if (
    text.includes('delhi') ||
    text.includes('gurugram') ||
    text.includes('gurgaon') ||
    text.includes('noida') ||
    text.includes('ghaziabad') ||
    text.includes('faridabad')
  ) {
    return { key: 'delhi', displayName: 'Delhi NCR' };
  }

  if (
    text.includes('mumbai') ||
    text.includes('thane') ||
    text.includes('bkc') ||
    text.includes('pune')
  ) {
    return { key: 'mumbai', displayName: 'Mumbai' };
  }

  if (
    text.includes('ludhiana') ||
    text.includes('amritsar') ||
    text.includes('jalandhar') ||
    text.includes('punjab')
  ) {
    return { key: 'punjab', displayName: 'Punjab' };
  }

  return { key: 'all_india', displayName: pickup.city || 'Pan-India' };
}

/**
 * COMPREHENSIVE MULTI-VEHICLE PAN-INDIA PRICING & QUOTE ENGINE
 * Generates the FULL spectrum of vehicles:
 * - Chhoti Gadi (Mini / Hatchback AC)
 * - Sedan (Comfort AC / Executive)
 * - Badi Gadi / SUV / XL (6-7 Seater Innova / Ertiga)
 * - 100% Electric EV
 * - Auto & Bike
 * Across Ola, Uber, inDrive, Rapido, BluSmart, Bharat Taxi, Yatri Sathi, Namma Yatri, Jugnoo, Meru.
 * Strictly sorted Low to High Price.
 */
export function generateLiveRideOptions(
  pickup: LocationPoint,
  drop: LocationPoint,
  categoryFilter?: VehicleCategory,
  tierFilter?: VehicleTier | 'all'
): RideOption[] {
  const distanceKm = calculateHaversineDistance(
    pickup.lat,
    pickup.lng,
    drop.lat,
    drop.lng
  );

  const region = detectCityRegion(pickup);

  // Baseline standard per-km calculations in INR
  const bikeRateKm = 6.5;
  const autoRateKm = 10.5;
  const miniRateKm = 15.5;
  const sedanRateKm = 20.0;
  const suvRateKm = 27.0; // Badi Gadi (6-7 Seater Innova / Ertiga)

  const rawBikeFare = 20 + distanceKm * bikeRateKm;
  const rawAutoFare = 30 + distanceKm * autoRateKm;
  const rawMiniFare = 60 + distanceKm * miniRateKm;
  const rawSedanFare = 85 + distanceKm * sedanRateKm;
  const rawSuvFare = 120 + distanceKm * suvRateKm;

  // Background convenience fee strictly included for direct ONDC
  const CONVENIENCE_FEE = 2.50;

  const options: RideOption[] = [];

  // ==========================================
  // 1. AUTO & BIKE VEHICLES
  // ==========================================

  // Rapido Bike Taxi (Fastest traffic buster, 1 Seater)
  options.push({
    id: 'rapido-bike-01',
    provider: 'rapido',
    providerName: 'Rapido',
    category: 'auto_bike',
    vehicleTier: 'bike',
    seatingCapacity: 1,
    isAc: false,
    distanceAwayKm: 0.3,
    vehicleType: 'Rapido Bike Taxi',
    vehicleSubtype: '1 Seater · Helmet Provided · Traffic Buster',
    logo: '🏍️',
    badgeColor: '#eab308',
    etaMinutes: 1,
    baseFare: Math.round(rawBikeFare * 0.9),
    finalFare: Math.round(rawBikeFare * 0.9),
    rating: 4.7,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://rapido.bike',
  });

  // Uber Moto
  options.push({
    id: 'uber-moto-01',
    provider: 'uber',
    providerName: 'Uber',
    category: 'auto_bike',
    vehicleTier: 'bike',
    seatingCapacity: 1,
    isAc: false,
    distanceAwayKm: 0.5,
    vehicleType: 'Uber Moto Bike',
    vehicleSubtype: '1 Seater · Quick & Affordable Bike',
    logo: '🏍️',
    badgeColor: '#000000',
    etaMinutes: 2,
    baseFare: Math.round(rawBikeFare * 0.95),
    finalFare: Math.round(rawBikeFare * 0.95),
    rating: 4.8,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://uber.com',
  });

  // Ola Bike
  options.push({
    id: 'ola-bike-01',
    provider: 'ola',
    providerName: 'Ola',
    category: 'auto_bike',
    vehicleTier: 'bike',
    seatingCapacity: 1,
    isAc: false,
    distanceAwayKm: 0.7,
    vehicleType: 'Ola Bike',
    vehicleSubtype: '1 Seater · Daily Fast Commute',
    logo: '🏍️',
    badgeColor: '#84cc16',
    etaMinutes: 2,
    baseFare: Math.round(rawBikeFare * 0.96),
    finalFare: Math.round(rawBikeFare * 0.96),
    rating: 4.6,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://olacabs.com',
  });

  // Rapido Auto
  options.push({
    id: 'rapido-auto-01',
    provider: 'rapido',
    providerName: 'Rapido',
    category: 'auto_bike',
    vehicleTier: 'auto',
    seatingCapacity: 3,
    isAc: false,
    distanceAwayKm: 0.6,
    vehicleType: 'Rapido Auto',
    vehicleSubtype: '3 Seater · Direct Doorstep Auto',
    logo: '🛺',
    badgeColor: '#facc15',
    etaMinutes: 2,
    baseFare: Math.round(rawAutoFare * 1.01),
    finalFare: Math.round(rawAutoFare * 1.01),
    rating: 4.6,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://rapido.bike',
  });

  // Uber Auto
  options.push({
    id: 'uber-auto-01',
    provider: 'uber',
    providerName: 'Uber',
    category: 'auto_bike',
    vehicleTier: 'auto',
    seatingCapacity: 3,
    isAc: false,
    distanceAwayKm: 0.8,
    vehicleType: 'Uber Auto',
    vehicleSubtype: '3 Seater · Cashless Auto Pickup',
    logo: '🛺',
    badgeColor: '#000000',
    etaMinutes: 3,
    baseFare: Math.round(rawAutoFare * 1.05),
    finalFare: Math.round(rawAutoFare * 1.05),
    rating: 4.7,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://uber.com',
  });

  // Ola Auto
  options.push({
    id: 'ola-auto-01',
    provider: 'ola',
    providerName: 'Ola',
    category: 'auto_bike',
    vehicleTier: 'auto',
    seatingCapacity: 3,
    isAc: false,
    distanceAwayKm: 0.9,
    vehicleType: 'Ola Auto',
    vehicleSubtype: '3 Seater · Top Rated Auto Drivers',
    logo: '🛺',
    badgeColor: '#84cc16',
    etaMinutes: 3,
    baseFare: Math.round(rawAutoFare * 1.07),
    finalFare: Math.round(rawAutoFare * 1.07),
    rating: 4.5,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://olacabs.com',
  });

  // inDrive Auto (Bargaining / Mol-Tol)
  options.push({
    id: 'indrive-auto-01',
    provider: 'indrive',
    providerName: 'inDrive',
    category: 'auto_bike',
    vehicleTier: 'auto',
    seatingCapacity: 3,
    isAc: false,
    distanceAwayKm: 0.6,
    vehicleType: 'inDrive Auto (मोल-तोल)',
    vehicleSubtype: '3 Seater · Set Your Own Auto Price',
    logo: '🤝',
    badgeColor: '#06b6d4',
    etaMinutes: 2,
    baseFare: Math.round(rawAutoFare * 0.97),
    finalFare: Math.round(rawAutoFare * 0.97),
    rating: 4.8,
    actionType: 'bargain',
    actionLabelKey: 'bargain_ride',
    websiteUrl: 'https://indrive.com',
  });

  // ==========================================
  // 2. CHHOTI GADI / HATCHBACK / MINI (AC 4 Seater)
  // ==========================================

  // Uber Go (Chhoti Gadi / AC Hatchback)
  options.push({
    id: 'uber-go-01',
    provider: 'uber',
    providerName: 'Uber',
    category: 'cabs',
    vehicleTier: 'mini',
    seatingCapacity: 4,
    isAc: true,
    distanceAwayKm: 0.5,
    vehicleType: 'Uber Go (Chhoti AC Gadi)',
    vehicleSubtype: '4 Seater · WagonR / Indica · Affordable AC',
    logo: '🚗',
    badgeColor: '#111827',
    etaMinutes: 2,
    baseFare: Math.round(rawMiniFare * 1.02),
    finalFare: Math.round(rawMiniFare * 1.02),
    rating: 4.8,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://uber.com',
  });

  // Ola Mini (Chhoti Gadi / AC Hatchback)
  options.push({
    id: 'ola-mini-01',
    provider: 'ola',
    providerName: 'Ola',
    category: 'cabs',
    vehicleTier: 'mini',
    seatingCapacity: 4,
    isAc: true,
    distanceAwayKm: 0.9,
    vehicleType: 'Ola Mini (Chhoti Gadi)',
    vehicleSubtype: '4 Seater · AC Hatchback · Compact Ride',
    logo: '🚕',
    badgeColor: '#65a30d',
    etaMinutes: 3,
    baseFare: Math.round(rawMiniFare * 1.05),
    finalFare: Math.round(rawMiniFare * 1.05),
    rating: 4.6,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://olacabs.com',
  });

  // inDrive Mini Hatchback
  options.push({
    id: 'indrive-mini-01',
    provider: 'indrive',
    providerName: 'inDrive',
    category: 'cabs',
    vehicleTier: 'mini',
    seatingCapacity: 4,
    isAc: true,
    distanceAwayKm: 1.1,
    vehicleType: 'inDrive Mini (मोल-तोल)',
    vehicleSubtype: '4 Seater · AC Hatchback · Offer Your Fare',
    logo: '🤝',
    badgeColor: '#06b6d4',
    etaMinutes: 3,
    baseFare: Math.round(rawMiniFare * 0.94),
    finalFare: Math.round(rawMiniFare * 0.94),
    rating: 4.8,
    actionType: 'bargain',
    actionLabelKey: 'bargain_ride',
    websiteUrl: 'https://indrive.com',
  });

  // Rapido Cab Hatchback
  options.push({
    id: 'rapido-cab-01',
    provider: 'rapido',
    providerName: 'Rapido',
    category: 'cabs',
    vehicleTier: 'mini',
    seatingCapacity: 4,
    isAc: true,
    distanceAwayKm: 0.8,
    vehicleType: 'Rapido Cab Economy',
    vehicleSubtype: '4 Seater · Compact AC Hatchback',
    logo: '🚗',
    badgeColor: '#facc15',
    etaMinutes: 3,
    baseFare: Math.round(rawMiniFare * 0.98),
    finalFare: Math.round(rawMiniFare * 0.98),
    rating: 4.7,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://rapido.bike',
  });

  // ==========================================
  // 3. SEDAN (COMFORT AC / EXECUTIVE - 4 Seater)
  // ==========================================

  // Uber Premier (AC Sedan)
  options.push({
    id: 'uber-premier-01',
    provider: 'uber',
    providerName: 'Uber',
    category: 'cabs',
    vehicleTier: 'sedan',
    seatingCapacity: 4,
    isAc: true,
    distanceAwayKm: 1.2,
    vehicleType: 'Uber Premier (Comfort Sedan)',
    vehicleSubtype: '4 Seater · Dzire / Aura · Extra Legroom AC',
    logo: '🚘',
    badgeColor: '#030712',
    etaMinutes: 4,
    baseFare: Math.round(rawSedanFare * 1.18),
    finalFare: Math.round(rawSedanFare * 1.18),
    rating: 4.9,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://uber.com',
  });

  // Ola Prime Sedan
  options.push({
    id: 'ola-prime-sedan-01',
    provider: 'ola',
    providerName: 'Ola',
    category: 'cabs',
    vehicleTier: 'sedan',
    seatingCapacity: 4,
    isAc: true,
    distanceAwayKm: 1.5,
    vehicleType: 'Ola Prime Sedan',
    vehicleSubtype: '4 Seater · Top Drivers · Free In-Cab Wi-Fi',
    logo: '🚘',
    badgeColor: '#84cc16',
    etaMinutes: 4,
    baseFare: Math.round(rawSedanFare * 1.15),
    finalFare: Math.round(rawSedanFare * 1.15),
    rating: 4.7,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://olacabs.com',
  });

  // inDrive Sedan (Mol-Tol Comfort)
  options.push({
    id: 'indrive-sedan-01',
    provider: 'indrive',
    providerName: 'inDrive',
    category: 'cabs',
    vehicleTier: 'sedan',
    seatingCapacity: 4,
    isAc: true,
    distanceAwayKm: 1.4,
    vehicleType: 'inDrive Sedan (मोल-तोल)',
    vehicleSubtype: '4 Seater · Dzire / Etios · Direct Driver Bid',
    logo: '🤝',
    badgeColor: '#06b6d4',
    etaMinutes: 4,
    baseFare: Math.round(rawSedanFare * 0.95),
    finalFare: Math.round(rawSedanFare * 0.95),
    rating: 4.8,
    actionType: 'bargain',
    actionLabelKey: 'bargain_ride',
    websiteUrl: 'https://indrive.com',
  });

  // ==========================================
  // 4. BADI GADI / SUV / XL (6-7 SEATER SPACIOUS)
  // ==========================================

  // Uber XL (Badi Gadi / 6 Seater SUV)
  options.push({
    id: 'uber-xl-01',
    provider: 'uber',
    providerName: 'Uber',
    category: 'cabs',
    vehicleTier: 'suv',
    seatingCapacity: 6,
    isAc: true,
    distanceAwayKm: 2.1,
    vehicleType: 'Uber XL (Badi Gadi / 6-Seater)',
    vehicleSubtype: '6 Seater · Ertiga / Innova · Luggage & Family',
    logo: '🚙',
    badgeColor: '#000000',
    etaMinutes: 5,
    baseFare: Math.round(rawSuvFare * 1.12),
    finalFare: Math.round(rawSuvFare * 1.12),
    rating: 4.9,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://uber.com',
  });

  // Ola Prime SUV (Badi Gadi / 6-7 Seater Innova)
  options.push({
    id: 'ola-prime-suv-01',
    provider: 'ola',
    providerName: 'Ola',
    category: 'cabs',
    vehicleTier: 'suv',
    seatingCapacity: 7,
    isAc: true,
    distanceAwayKm: 2.4,
    vehicleType: 'Ola Prime SUV (7-Seater)',
    vehicleSubtype: '6-7 Seater · Innova Crysta · Group Commute',
    logo: '🚙',
    badgeColor: '#84cc16',
    etaMinutes: 6,
    baseFare: Math.round(rawSuvFare * 1.15),
    finalFare: Math.round(rawSuvFare * 1.15),
    rating: 4.8,
    actionType: 'webview',
    actionLabelKey: 'check_fare',
    websiteUrl: 'https://olacabs.com',
  });

  // inDrive XL / SUV (Badi Gadi Mol-Tol)
  options.push({
    id: 'indrive-xl-01',
    provider: 'indrive',
    providerName: 'inDrive',
    category: 'cabs',
    vehicleTier: 'suv',
    seatingCapacity: 6,
    isAc: true,
    distanceAwayKm: 1.9,
    vehicleType: 'inDrive XL (Badi Gadi मोल-तोल)',
    vehicleSubtype: '6 Seater · Ertiga / Scorpio · Negotiate Price',
    logo: '🤝',
    badgeColor: '#06b6d4',
    etaMinutes: 5,
    baseFare: Math.round(rawSuvFare * 0.96),
    finalFare: Math.round(rawSuvFare * 0.96),
    rating: 4.8,
    actionType: 'bargain',
    actionLabelKey: 'bargain_ride',
    websiteUrl: 'https://indrive.com',
  });

  // ==========================================
  // 5. REGIONAL LOCAL CHAMPION FLEETS
  // ==========================================

  if (region.key === 'kolkata') {
    // 🟡 Yatri Sathi Auto (Kolkata Special)
    options.push({
      id: 'yatrisathi-auto-01',
      provider: 'yatrisathi',
      providerName: 'Yatri Sathi (Govt. ONDC)',
      category: 'auto_bike',
      vehicleTier: 'auto',
      seatingCapacity: 3,
      isAc: false,
      distanceAwayKm: 0.4,
      vehicleType: 'Yatri Sathi Auto',
      vehicleSubtype: '3 Seater · Kolkata Govt Meter Rate · Zero Surge',
      logo: '🛺',
      badgeColor: '#10b981',
      etaMinutes: 2,
      baseFare: Math.round(rawAutoFare * 0.91),
      finalFare: Math.round(rawAutoFare * 0.91 + CONVENIENCE_FEE),
      rating: 4.9,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://yatrisathi.in',
      isRegionalSpecial: true,
      cityName: 'Kolkata',
    });

    // 🚕 Yatri Sathi Yellow Meter Taxi (Chhoti / Compact Cab)
    options.push({
      id: 'yatrisathi-taxi-01',
      provider: 'yatrisathi',
      providerName: 'Yatri Sathi Heritage Taxi',
      category: 'cabs',
      vehicleTier: 'mini',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 0.7,
      vehicleType: 'Yatri Sathi Yellow / AC Cab',
      vehicleSubtype: '4 Seater · Kolkata Heritage Meter Taxi',
      logo: '🚕',
      badgeColor: '#facc15',
      etaMinutes: 3,
      baseFare: Math.round(rawMiniFare * 0.91),
      finalFare: Math.round(rawMiniFare * 0.91 + CONVENIENCE_FEE),
      rating: 4.8,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://yatrisathi.in',
      isRegionalSpecial: true,
      cityName: 'Kolkata',
    });

    // ⚡ Snap-E Cabs 100% Electric EV (Kolkata Special)
    options.push({
      id: 'snapecabs-ev-01',
      provider: 'snapecabs',
      providerName: 'Snap-E Cabs',
      category: 'cabs',
      vehicleTier: 'ev',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 1.2,
      vehicleType: 'Snap-E 100% Electric EV',
      vehicleSubtype: '4 Seater · Zero Cancellation · Eco Green EV',
      logo: '⚡',
      badgeColor: '#059669',
      etaMinutes: 4,
      baseFare: Math.round(rawMiniFare * 0.95),
      finalFare: Math.round(rawMiniFare * 0.95),
      rating: 4.8,
      actionType: 'webview',
      actionLabelKey: 'check_fare',
      websiteUrl: 'https://snapecabs.com',
      ecoFriendly: true,
      isRegionalSpecial: true,
      cityName: 'Kolkata',
    });
  } else if (region.key === 'chandigarh') {
    // 🚖 Bharat Taxi Sedan (Chandigarh Special)
    options.push({
      id: 'bharattaxi-sedan-01',
      provider: 'bharattaxi',
      providerName: 'Bharat Taxi (ONDC Coop)',
      category: 'cabs',
      vehicleTier: 'sedan',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 0.9,
      vehicleType: 'Bharat Taxi AC Sedan',
      vehicleSubtype: '4 Seater · Dzire / Etios · Tri-City & Airport Specialist',
      logo: '🚖',
      badgeColor: '#d97706',
      etaMinutes: 3,
      baseFare: Math.round(rawSedanFare * 0.92),
      finalFare: Math.round(rawSedanFare * 0.92),
      rating: 4.9,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://bharattaxi.com',
      isRegionalSpecial: true,
      cityName: 'Chandigarh',
    });

    // 🚗 Bharat Taxi Mini Hatchback (Chhoti Gadi)
    options.push({
      id: 'bharattaxi-mini-01',
      provider: 'bharattaxi',
      providerName: 'Bharat Taxi (ONDC Coop)',
      category: 'cabs',
      vehicleTier: 'mini',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 1.1,
      vehicleType: 'Bharat Taxi Mini (Chhoti Gadi)',
      vehicleSubtype: '4 Seater · WagonR · Affordable Tri-City Commute',
      logo: '🚗',
      badgeColor: '#d97706',
      etaMinutes: 4,
      baseFare: Math.round(rawMiniFare * 0.93),
      finalFare: Math.round(rawMiniFare * 0.93),
      rating: 4.7,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://bharattaxi.com',
      isRegionalSpecial: true,
      cityName: 'Chandigarh',
    });

    // 🚙 Bharat Taxi Badi Gadi / SUV (Innova / Ertiga 6-7 Seater)
    options.push({
      id: 'bharattaxi-suv-01',
      provider: 'bharattaxi',
      providerName: 'Bharat Taxi (ONDC Coop)',
      category: 'cabs',
      vehicleTier: 'suv',
      seatingCapacity: 7,
      isAc: true,
      distanceAwayKm: 2.5,
      vehicleType: 'Bharat Taxi SUV (Badi Gadi 7-Seater)',
      vehicleSubtype: '6-7 Seater · Innova Crysta · Family & Hills Trip',
      logo: '🚙',
      badgeColor: '#d97706',
      etaMinutes: 7,
      baseFare: Math.round(rawSuvFare * 0.98),
      finalFare: Math.round(rawSuvFare * 0.98),
      rating: 4.9,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://bharattaxi.com',
      isRegionalSpecial: true,
      cityName: 'Chandigarh',
    });

    // 🛺 Jugnoo Auto Tri-City
    options.push({
      id: 'jugnoo-auto-chd',
      provider: 'jugnoo',
      providerName: 'Jugnoo',
      category: 'auto_bike',
      vehicleTier: 'auto',
      seatingCapacity: 3,
      isAc: false,
      distanceAwayKm: 0.5,
      vehicleType: 'Jugnoo Auto Tri-City',
      vehicleSubtype: '3 Seater · Chandigarh Local Auto Network',
      logo: '🛺',
      badgeColor: '#f97316',
      etaMinutes: 2,
      baseFare: Math.round(rawAutoFare * 0.96),
      finalFare: Math.round(rawAutoFare * 0.96),
      rating: 4.7,
      actionType: 'webview',
      actionLabelKey: 'check_fare',
      websiteUrl: 'https://jugnoo.in',
      isRegionalSpecial: true,
      cityName: 'Chandigarh',
    });
  } else if (region.key === 'bengaluru') {
    // 🛺 Namma Yatri Auto (Bengaluru Community App)
    options.push({
      id: 'nammayatri-auto-01',
      provider: 'nammayatri',
      providerName: 'Namma Yatri',
      category: 'auto_bike',
      vehicleTier: 'auto',
      seatingCapacity: 3,
      isAc: false,
      distanceAwayKm: 0.4,
      vehicleType: 'Namma Yatri Auto',
      vehicleSubtype: '3 Seater · 100% Direct to Driver · Zero Commission',
      logo: '🛺',
      badgeColor: '#eab308',
      etaMinutes: 2,
      baseFare: Math.round(rawAutoFare * 0.93),
      finalFare: Math.round(rawAutoFare * 0.93 + CONVENIENCE_FEE),
      rating: 4.9,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://nammayatri.in',
      isRegionalSpecial: true,
      cityName: 'Bengaluru',
    });

    // 🚗 Namma Yatri AC Cab
    options.push({
      id: 'nammayatri-cab-01',
      provider: 'nammayatri',
      providerName: 'Namma Yatri',
      category: 'cabs',
      vehicleTier: 'mini',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 0.9,
      vehicleType: 'Namma Yatri AC Cab',
      vehicleSubtype: '4 Seater · No Surge Pricing · Direct Driver Deal',
      logo: '🚗',
      badgeColor: '#eab308',
      etaMinutes: 3,
      baseFare: Math.round(rawMiniFare * 0.93),
      finalFare: Math.round(rawMiniFare * 0.93 + CONVENIENCE_FEE),
      rating: 4.8,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://nammayatri.in',
      isRegionalSpecial: true,
      cityName: 'Bengaluru',
    });

    // ⚡ BluSmart 100% Electric Sedan Bengaluru
    options.push({
      id: 'blusmart-ev-blr',
      provider: 'blusmart',
      providerName: 'BluSmart EV',
      category: 'cabs',
      vehicleTier: 'ev',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 1.3,
      vehicleType: 'BluSmart Electric Sedan',
      vehicleSubtype: '4 Seater · Zero Cancellation · Tigor EV',
      logo: '⚡',
      badgeColor: '#0284c7',
      etaMinutes: 4,
      baseFare: Math.round(rawSedanFare * 0.95),
      finalFare: Math.round(rawSedanFare * 0.95),
      rating: 4.9,
      actionType: 'webview',
      actionLabelKey: 'check_fare',
      websiteUrl: 'https://blusmart.com',
      ecoFriendly: true,
      isRegionalSpecial: true,
      cityName: 'Bengaluru',
    });

    // ⚡ Shoffr Executive EV (Bangalore Airport & Luxury)
    options.push({
      id: 'shoffr-ev-blr',
      provider: 'shoffr',
      providerName: 'Shoffr Luxury EV',
      category: 'cabs',
      vehicleTier: 'ev',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 2.8,
      vehicleType: 'Shoffr Executive BYD EV',
      vehicleSubtype: '4 Seater · BYD Atto3 · Airport Guaranteed On-time',
      logo: '⚡',
      badgeColor: '#6366f1',
      etaMinutes: 7,
      baseFare: Math.round(rawSedanFare * 1.35),
      finalFare: Math.round(rawSedanFare * 1.35),
      rating: 4.9,
      actionType: 'webview',
      actionLabelKey: 'check_fare',
      websiteUrl: 'https://shoffr.in',
      ecoFriendly: true,
      cityName: 'Bengaluru',
    });
  } else if (region.key === 'delhi') {
    // ⚡ BluSmart EV Delhi NCR (Largest Electric Fleet)
    options.push({
      id: 'blusmart-ev-delhi',
      provider: 'blusmart',
      providerName: 'BluSmart EV',
      category: 'cabs',
      vehicleTier: 'ev',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 0.9,
      vehicleType: 'BluSmart 100% Electric Sedan',
      vehicleSubtype: '4 Seater · Zero Cancellation · Zero Surge',
      logo: '⚡',
      badgeColor: '#0284c7',
      etaMinutes: 3,
      baseFare: Math.round(rawSedanFare * 0.94),
      finalFare: Math.round(rawSedanFare * 0.94),
      rating: 4.9,
      actionType: 'webview',
      actionLabelKey: 'check_fare',
      websiteUrl: 'https://blusmart.com',
      ecoFriendly: true,
      isRegionalSpecial: true,
      cityName: 'Delhi NCR',
    });

    // 🛺 Yatri Delhi (ONDC Auto)
    options.push({
      id: 'nammayatri-delhi',
      provider: 'nammayatri',
      providerName: 'Yatri Delhi (Govt. ONDC)',
      category: 'auto_bike',
      vehicleTier: 'auto',
      seatingCapacity: 3,
      isAc: false,
      distanceAwayKm: 0.5,
      vehicleType: 'Yatri Delhi Auto',
      vehicleSubtype: '3 Seater · Delhi Govt Meter Rate · Direct to Driver',
      logo: '🛺',
      badgeColor: '#10b981',
      etaMinutes: 2,
      baseFare: Math.round(rawAutoFare * 0.93),
      finalFare: Math.round(rawAutoFare * 0.93 + CONVENIENCE_FEE),
      rating: 4.8,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://nammayatri.in',
      isRegionalSpecial: true,
      cityName: 'Delhi NCR',
    });

    // 🚙 Bharat Taxi Badi Gadi Delhi NCR (6-7 Seater)
    options.push({
      id: 'bharattaxi-suv-delhi',
      provider: 'bharattaxi',
      providerName: 'Bharat Taxi (ONDC Coop)',
      category: 'cabs',
      vehicleTier: 'suv',
      seatingCapacity: 7,
      isAc: true,
      distanceAwayKm: 2.6,
      vehicleType: 'Bharat Taxi SUV (7-Seater Innova)',
      vehicleSubtype: '6-7 Seater · IGI Airport & NCR Outstation',
      logo: '🚙',
      badgeColor: '#d97706',
      etaMinutes: 7,
      baseFare: Math.round(rawSuvFare * 0.96),
      finalFare: Math.round(rawSuvFare * 0.96),
      rating: 4.8,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://bharattaxi.com',
      cityName: 'Delhi NCR',
    });

    // Meru Cabs Delhi Airport
    options.push({
      id: 'meru-cab-delhi',
      provider: 'meru',
      providerName: 'Meru Cabs',
      category: 'cabs',
      vehicleTier: 'sedan',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 1.8,
      vehicleType: 'Meru Airport Premier Sedan',
      vehicleSubtype: '4 Seater · T3 Airport Verified Partner',
      logo: '🚗',
      badgeColor: '#2563eb',
      etaMinutes: 5,
      baseFare: Math.round(rawSedanFare * 1.06),
      finalFare: Math.round(rawSedanFare * 1.06),
      rating: 4.7,
      actionType: 'webview',
      actionLabelKey: 'check_fare',
      websiteUrl: 'https://merucabs.com',
      cityName: 'Delhi NCR',
    });
  } else if (region.key === 'punjab') {
    // 🚖 Bharat Taxi Punjab (Sedan & SUV)
    options.push({
      id: 'bharattaxi-punjab-sedan',
      provider: 'bharattaxi',
      providerName: 'Bharat Taxi (ONDC Coop)',
      category: 'cabs',
      vehicleTier: 'sedan',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 1.0,
      vehicleType: 'Bharat Taxi AC Sedan',
      vehicleSubtype: '4 Seater · Ludhiana & Amritsar Daily Commute',
      logo: '🚖',
      badgeColor: '#d97706',
      etaMinutes: 3,
      baseFare: Math.round(rawSedanFare * 0.93),
      finalFare: Math.round(rawSedanFare * 0.93),
      rating: 4.9,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://bharattaxi.com',
      isRegionalSpecial: true,
      cityName: 'Punjab',
    });

    options.push({
      id: 'bharattaxi-punjab-suv',
      provider: 'bharattaxi',
      providerName: 'Bharat Taxi (ONDC Coop)',
      category: 'cabs',
      vehicleTier: 'suv',
      seatingCapacity: 7,
      isAc: true,
      distanceAwayKm: 2.7,
      vehicleType: 'Bharat Taxi SUV (Badi Gadi 7-Seater)',
      vehicleSubtype: '6-7 Seater · Innova Crysta · Family & Outstation',
      logo: '🚙',
      badgeColor: '#d97706',
      etaMinutes: 7,
      baseFare: Math.round(rawSuvFare * 0.97),
      finalFare: Math.round(rawSuvFare * 0.97),
      rating: 4.9,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://bharattaxi.com',
      isRegionalSpecial: true,
      cityName: 'Punjab',
    });

    // 🛺 Jugnoo Auto Punjab
    options.push({
      id: 'jugnoo-auto-punjab',
      provider: 'jugnoo',
      providerName: 'Jugnoo',
      category: 'auto_bike',
      vehicleTier: 'auto',
      seatingCapacity: 3,
      isAc: false,
      distanceAwayKm: 0.5,
      vehicleType: 'Jugnoo Auto Punjab',
      vehicleSubtype: '3 Seater · Ludhiana Fast City Auto',
      logo: '🛺',
      badgeColor: '#f97316',
      etaMinutes: 2,
      baseFare: Math.round(rawAutoFare * 0.96),
      finalFare: Math.round(rawAutoFare * 0.96),
      rating: 4.7,
      actionType: 'webview',
      actionLabelKey: 'check_fare',
      websiteUrl: 'https://jugnoo.in',
      isRegionalSpecial: true,
      cityName: 'Punjab',
    });

    // ONDC Open Network Punjab
    options.push({
      id: 'ondc-auto-punjab',
      provider: 'ondc',
      providerName: 'ONDC Open Network',
      category: 'auto_bike',
      vehicleTier: 'auto',
      seatingCapacity: 3,
      isAc: false,
      distanceAwayKm: 0.7,
      vehicleType: 'ONDC Auto Punjab',
      vehicleSubtype: '3 Seater · Direct Govt Open Network · Zero Surge',
      logo: '🛺',
      badgeColor: '#10b981',
      etaMinutes: 3,
      baseFare: Math.round(rawAutoFare * 0.94),
      finalFare: Math.round(rawAutoFare * 0.94 + CONVENIENCE_FEE),
      rating: 4.8,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://ondc.org',
      cityName: 'Punjab',
    });
  } else {
    // 🌐 ALL OTHER INDIAN CITIES (Pan-India ONDC, Bharat Taxi, Meru)
    options.push({
      id: 'ondc-auto-panindia',
      provider: 'ondc',
      providerName: 'ONDC Open Mobility',
      category: 'auto_bike',
      vehicleTier: 'auto',
      seatingCapacity: 3,
      isAc: false,
      distanceAwayKm: 0.6,
      vehicleType: 'ONDC Auto Network',
      vehicleSubtype: '3 Seater · Direct Govt Open Network · Zero Surge',
      logo: '🛺',
      badgeColor: '#10b981',
      etaMinutes: 2,
      baseFare: Math.round(rawAutoFare * 0.94),
      finalFare: Math.round(rawAutoFare * 0.94 + CONVENIENCE_FEE),
      rating: 4.8,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://ondc.org',
    });

    options.push({
      id: 'bharattaxi-allindia-sedan',
      provider: 'bharattaxi',
      providerName: 'Bharat Taxi (ONDC Coop)',
      category: 'cabs',
      vehicleTier: 'sedan',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 1.3,
      vehicleType: 'Bharat Taxi AC Sedan',
      vehicleSubtype: '4 Seater · Dzire / Etios Local & Outstation',
      logo: '🚖',
      badgeColor: '#d97706',
      etaMinutes: 4,
      baseFare: Math.round(rawSedanFare * 0.94),
      finalFare: Math.round(rawSedanFare * 0.94),
      rating: 4.8,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://bharattaxi.com',
    });

    options.push({
      id: 'bharattaxi-allindia-suv',
      provider: 'bharattaxi',
      providerName: 'Bharat Taxi (ONDC Coop)',
      category: 'cabs',
      vehicleTier: 'suv',
      seatingCapacity: 7,
      isAc: true,
      distanceAwayKm: 2.8,
      vehicleType: 'Bharat Taxi SUV (Badi Gadi 7-Seater)',
      vehicleSubtype: '6-7 Seater · Innova Crysta · Family & Group Travel',
      logo: '🚙',
      badgeColor: '#d97706',
      etaMinutes: 8,
      baseFare: Math.round(rawSuvFare * 0.98),
      finalFare: Math.round(rawSuvFare * 0.98),
      rating: 4.8,
      actionType: 'direct_ondc',
      actionLabelKey: 'direct_book',
      websiteUrl: 'https://bharattaxi.com',
    });

    options.push({
      id: 'meru-cab-allindia',
      provider: 'meru',
      providerName: 'Meru Cabs',
      category: 'cabs',
      vehicleTier: 'sedan',
      seatingCapacity: 4,
      isAc: true,
      distanceAwayKm: 1.7,
      vehicleType: 'Meru Prime Sedan',
      vehicleSubtype: '4 Seater · Pan-India City & Airport Rides',
      logo: '🚗',
      badgeColor: '#2563eb',
      etaMinutes: 5,
      baseFare: Math.round(rawSedanFare * 1.05),
      finalFare: Math.round(rawSedanFare * 1.05),
      rating: 4.6,
      actionType: 'webview',
      actionLabelKey: 'check_fare',
      websiteUrl: 'https://merucabs.com',
    });
  }

  // Filter by category if specified (cabs or auto_bike)
  let filtered = categoryFilter
    ? options.filter((opt) => opt.category === categoryFilter)
    : options;

  // Filter by specific sub-tier if selected (mini, sedan, suv, ev, auto, bike)
  if (tierFilter && tierFilter !== 'all') {
    filtered = filtered.filter((opt) => opt.vehicleTier === tierFilter);
  }

  // STRICT UNIVERSAL SORTING ALGORITHM: LOWEST TO HIGHEST FARE
  return filtered.sort((a, b) => a.finalFare - b.finalFare);
}
