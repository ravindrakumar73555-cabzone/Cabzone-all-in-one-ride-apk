import { LocationPoint, ProviderType } from '../types';

/**
 * 💰 CABZONE MONETIZATION & AFFILIATE COMMISSION CONFIGURATION
 * 
 * यहाँ आप अपनी सभी राइड कंपनियों की Client ID, Partner Token या Affiliate Ref ID डाल सकते हैं।
 * जब भी कोई ग्राहक Cabzone से Uber, Ola, Rapido या inDrive पर जाएगा, तो ये IDs लिंक में जुड़कर
 * कंपनियों के सिस्टम में दर्ज हो जाएंगी, और आपकी रेफरल कमाई (Affiliate Bounty / Commission)
 * आपके खाते में जुड़ेगी।
 */
export interface AffiliateCredentials {
  uberClientId: string;
  olaPartnerToken: string;
  rapidoAffiliateId: string;
  inDriveRefCode: string;
  blusmartPartnerCode: string;
  directConvenienceFee: number; // सुविधा शुल्क (e.g., ₹2.50 - ₹10.00 प्रति डायरेक्ट राइड)
}

const STORAGE_KEY_AFFILIATE = 'cabzone_affiliate_credentials';

export const DEFAULT_AFFILIATE_CONFIG: AffiliateCredentials = {
  // 1. UBER: developer.uber.com पर ऐप रजिस्टर करके मिलने वाली Client ID
  uberClientId: 'cabzone_uber_rider_india',

  // 2. OLA: developers.olacabs.com या Cuelinks/Earnkaro से मिलने वाला Partner Token
  olaPartnerToken: 'cabzone_partner_token',

  // 3. RAPIDO: रैपिडो एफिलिएट / रेफरल पार्टनर आईडी
  rapidoAffiliateId: 'cabzone_rapido_ref',

  // 4. INDRIVE: इनड्राइव कम्युनिटी / एफिलिएट रेफरल कोड
  inDriveRefCode: 'CABZONE99',

  // 5. BLUSMART: ब्लूस्मार्ट इलेक्ट्रिक कैब पार्टनर कोड
  blusmartPartnerCode: 'CABZONE_EV',

  // 6. डायरेक्ट बुकिंग कमीशन / सुविधा शुल्क (प्रति राइड मालिक की सीधी कमाई)
  directConvenienceFee: 2.50,
};

export function getAffiliateCredentials(): AffiliateCredentials {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AFFILIATE);
    if (raw) {
      return { ...DEFAULT_AFFILIATE_CONFIG, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Error reading affiliate config:', e);
  }
  return DEFAULT_AFFILIATE_CONFIG;
}

export function saveAffiliateCredentials(config: Partial<AffiliateCredentials>): AffiliateCredentials {
  const current = getAffiliateCredentials();
  const updated = { ...current, ...config };
  try {
    localStorage.setItem(STORAGE_KEY_AFFILIATE, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving affiliate config:', e);
  }
  return updated;
}

export interface ProviderLaunchInfo {
  supportsPrefill: boolean;
  appSchemeUrl: string;
  webUrl: string;
  androidPackage?: string;
  playStoreUrl?: string;
  modeLabel: string;
}

const ANDROID_PACKAGES: Partial<Record<ProviderType, string>> = {
  uber: 'com.ubercab',
  ola: 'com.olacabs.customer',
  rapido: 'com.rapido.passenger',
  indrive: 'sinet.startup.inDriver',
  blusmart: 'com.blusmart.rider',
  bharattaxi: 'com.bharattaxi.rider',
  nammayatri: 'in.juspay.nammayatri',
  yatrisathi: 'in.juspay.yatrisathi',
};

const PREFILL_PROVIDERS = new Set<ProviderType>(['uber', 'ola', 'rapido', 'indrive']);

/**
 * Generates safe official HTTPS web URLs with affiliate/partner tags attached.
 */
export function buildAffiliateDeeplink(
  provider: ProviderType,
  pickup: LocationPoint,
  drop: LocationPoint
): string {
  const creds = getAffiliateCredentials();
  const pickLat = pickup.lat.toFixed(6);
  const pickLng = pickup.lng.toFixed(6);
  const dropLat = drop.lat.toFixed(6);
  const dropLng = drop.lng.toFixed(6);
  const pickName = encodeURIComponent(pickup.name);
  const dropName = encodeURIComponent(drop.name);

  switch (provider) {
    case 'uber':
      return `https://m.uber.com/ul/?action=setPickup&client_id=${encodeURIComponent(
        creds.uberClientId
      )}&pickup[latitude]=${pickLat}&pickup[longitude]=${pickLng}&pickup[nickname]=${pickName}&dropoff[latitude]=${dropLat}&dropoff[longitude]=${dropLng}&dropoff[nickname]=${dropName}&utm_source=cabzone`;

    case 'ola':
      return `https://book.olacabs.com/?partner_token=${encodeURIComponent(
        creds.olaPartnerToken
      )}&pickup_lat=${pickLat}&pickup_lng=${pickLng}&pickup_name=${pickName}&drop_lat=${dropLat}&drop_lng=${dropLng}&drop_name=${dropName}&ref=cabzone`;

    case 'rapido':
      return `https://www.rapido.bike/?affiliate_id=${encodeURIComponent(
        creds.rapidoAffiliateId
      )}&pickup_lat=${pickLat}&pickup_lng=${pickLng}&drop_lat=${dropLat}&drop_lng=${dropLng}&source=cabzone`;

    case 'indrive':
      return `https://indrive.com/en/ride?ref=${encodeURIComponent(
        creds.inDriveRefCode
      )}&from_lat=${pickLat}&from_lng=${pickLng}&to_lat=${dropLat}&to_lng=${dropLng}`;

    case 'blusmart':
      return `https://blu-smart.com/?partner=${encodeURIComponent(
        creds.blusmartPartnerCode
      )}`;

    case 'bharattaxi':
      return `https://www.bharattaxi.com/?source=cabzone&pickup=${pickName}&drop=${dropName}`;

    case 'yatrisathi':
      return `https://yatrisathi.in/?source=cabzone`;

    case 'nammayatri':
      return `https://nammayatri.in/?source=cabzone`;

    case 'snapecabs':
      return `https://snapecabs.com/?partner=cabzone`;

    case 'jugnoo':
      return `https://jugnoo.in/?ref=cabzone`;

    case 'meru':
      return `https://www.merucabs.com/?ref=cabzone`;

    case 'shoffr':
      return `https://shoffr.in/?ref=cabzone`;

    case 'ondc':
      return `https://ondc.org/ondc-mobility/`;

    default:
      return `https://ondc.org/`;
  }
}

/**
 * Generates native app scheme URL for supported partners.
 */
function buildNativeAppUrl(
  provider: ProviderType,
  pickup: LocationPoint,
  drop: LocationPoint
): string {
  const creds = getAffiliateCredentials();
  const pickLat = pickup.lat.toFixed(6);
  const pickLng = pickup.lng.toFixed(6);
  const dropLat = drop.lat.toFixed(6);
  const dropLng = drop.lng.toFixed(6);
  const pickName = encodeURIComponent(pickup.shortName || pickup.name);
  const dropName = encodeURIComponent(drop.shortName || drop.name);

  switch (provider) {
    case 'uber':
      return `uber://?action=setPickup&client_id=${encodeURIComponent(
        creds.uberClientId
      )}&pickup[latitude]=${pickLat}&pickup[longitude]=${pickLng}&pickup[nickname]=${pickName}&dropoff[latitude]=${dropLat}&dropoff[longitude]=${dropLng}&dropoff[nickname]=${dropName}`;
    case 'ola':
      return `olacabs://app/launch?landing_page=bk&lat=${pickLat}&lng=${pickLng}&drop_lat=${dropLat}&drop_lng=${dropLng}&partner_token=${encodeURIComponent(
        creds.olaPartnerToken
      )}`;
    case 'rapido':
      return `rapido://book?pickup_lat=${pickLat}&pickup_lng=${pickLng}&drop_lat=${dropLat}&drop_lng=${dropLng}`;
    case 'indrive':
      return `indrive://ride?from_lat=${pickLat}&from_lng=${pickLng}&to_lat=${dropLat}&to_lng=${dropLng}`;
    default:
      return '';
  }
}

export function getProviderLaunchInfo(
  provider: ProviderType,
  pickup: LocationPoint,
  drop: LocationPoint
): ProviderLaunchInfo {
  const webUrl = buildAffiliateDeeplink(provider, pickup, drop);
  const appSchemeUrl = buildNativeAppUrl(provider, pickup, drop);
  const androidPackage = ANDROID_PACKAGES[provider];
  const playStoreUrl = androidPackage
    ? `https://play.google.com/store/apps/details?id=${androidPackage}`
    : undefined;
  const supportsPrefill = PREFILL_PROVIDERS.has(provider);

  return {
    supportsPrefill,
    appSchemeUrl,
    webUrl,
    androidPackage,
    playStoreUrl,
    modeLabel: supportsPrefill ? 'Auto-fill Supported' : 'Copy & Paste Route',
  };
}

/**
 * Crash-proof smart launcher:
 * - On Android browsers, uses an Intent URL with browser_fallback_url so missing apps open the official website cleanly.
 * - On desktop / iOS / other environments, falls back cleanly to the official HTTPS website in a new tab.
 */
export function openPartnerRideSmart(
  provider: ProviderType,
  pickup: LocationPoint,
  drop: LocationPoint,
  preferWebOnly = false
): 'app_with_fallback' | 'web' {
  const info = getProviderLaunchInfo(provider, pickup, drop);

  // Guard: allow only https URLs for web fallback
  const safeWebUrl = info.webUrl.startsWith('https://') ? info.webUrl : 'https://ondc.org/';

  if (preferWebOnly || typeof navigator === 'undefined') {
    const anchor = document.createElement('a');
    anchor.href = safeWebUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
    return 'web';
  }

  const isAndroid = /Android/i.test(navigator.userAgent || '');

  if (isAndroid && info.androidPackage && info.appSchemeUrl) {
    // Android Intent safely opens the installed app OR silently falls back to the website if not installed — zero crash!
    const fallback = encodeURIComponent(safeWebUrl);
    const scheme = info.appSchemeUrl.split('://')[0];
    const pathAndQuery = info.appSchemeUrl.slice(scheme.length + 3);
    const intentUrl = `intent://${pathAndQuery}#Intent;scheme=${scheme};package=${info.androidPackage};S.browser_fallback_url=${fallback};end`;
    window.location.href = intentUrl;
    return 'app_with_fallback';
  }

  // Fallback for iOS/Desktop/unsupported schemes: safe external tab
  const anchor = document.createElement('a');
  anchor.href = safeWebUrl;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.click();
  return 'web';
}

export async function copyRouteSummary(pickup: LocationPoint, drop: LocationPoint): Promise<boolean> {
  const summary = `Pickup: ${pickup.name}\nDrop: ${drop.name}`;
  try {
    await navigator.clipboard.writeText(summary);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = summary;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  }
}
