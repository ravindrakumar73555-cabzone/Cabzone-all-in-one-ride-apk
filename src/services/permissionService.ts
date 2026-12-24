import { AppPermissionType, AppPermissionStatus, PermissionDetails } from '../types/permissions';

const STORAGE_KEY_PERMISSIONS = 'cabzone_app_permissions';

export const PERMISSION_METADATA: Record<AppPermissionType, PermissionDetails> = {
  location: {
    type: 'location',
    titleHi: 'लोकेशन की अनुमति (Location Permission)',
    titleEn: 'Allow Cabzone to access this device’s location?',
    descHi: 'आस-पास मौजूद कैब, ऑटो, सही पिकअप पॉइंट ढूंढने और सटीक किराया व समय बताने के लिए सटीक लोकेशन की जरूरत है।',
    descEn: 'Required to detect your exact pickup point, find nearby drivers, and calculate lowest fares and accurate ETAs.',
    icon: '📍',
    androidPermissionTags: [
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
    ],
  },
  storage: {
    type: 'storage',
    titleHi: 'फोटो व गैलरी की अनुमति (Photos & Media Permission)',
    titleEn: 'Allow Cabzone to access photos and media?',
    descHi: 'आपकी फोन गैलरी से प्रोफ़ाइल फोटो चुनने और सुरक्षित रूप से सेट करने के लिए इस अनुमति की आवश्यकता है।',
    descEn: 'Required to let you select and upload your profile picture from your phone gallery.',
    icon: '🖼️',
    androidPermissionTags: [
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_EXTERNAL_STORAGE',
    ],
  },
  camera: {
    type: 'camera',
    titleHi: 'कैमरा की अनुमति (Camera Permission)',
    titleEn: 'Allow Cabzone to take pictures and record video?',
    descHi: 'सीधे अपने कैमरे से नई प्रोफ़ाइल फोटो खींचने और लाइव वेरिफिकेशन के लिए कैमरा अनुमति की आवश्यकता है।',
    descEn: 'Required to capture a fresh profile photo or selfie directly using your phone’s camera.',
    icon: '📷',
    androidPermissionTags: ['android.permission.CAMERA'],
  },
  microphone: {
    type: 'microphone',
    titleHi: 'माइक की अनुमति (Microphone Permission)',
    titleEn: 'Allow Cabzone to record audio?',
    descHi: 'Cabzone सारथी वॉइस असिस्टेंट से बोलकर कैब बुक करने और अपनी आवाज़ में गंतव्य बताने के लिए माइक जरूरी है।',
    descEn: 'Required for Cabzone Saarthi Voice AI to listen to your voice when booking rides hands-free.',
    icon: '🎙️',
    androidPermissionTags: ['android.permission.RECORD_AUDIO'],
  },
  notification: {
    type: 'notification',
    titleHi: 'नोटिफिकेशन की अनुमति (Notifications Permission)',
    titleEn: 'Allow Cabzone to send you notifications?',
    descHi: 'ड्राइवर के आने का अलर्ट, राइड का ओटीपी, और महत्वपूर्ण सेफ्टी अपडेट प्राप्त करने के लिए नोटिफिकेशन ऑन रखें।',
    descEn: 'Required to send real-time ride updates, start OTP, and driver arrival notifications.',
    icon: '🔔',
    androidPermissionTags: ['android.permission.POST_NOTIFICATIONS'],
  },
};

export function getAllPermissionStatuses(): Record<AppPermissionType, AppPermissionStatus> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PERMISSIONS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading permissions:', e);
  }
  return {
    location: 'prompt',
    storage: 'prompt',
    camera: 'prompt',
    microphone: 'prompt',
    notification: 'prompt',
  };
}

export function getPermissionStatus(type: AppPermissionType): AppPermissionStatus {
  const all = getAllPermissionStatuses();
  return all[type] || 'prompt';
}

export function setPermissionStatus(
  type: AppPermissionType,
  status: AppPermissionStatus
): Record<AppPermissionType, AppPermissionStatus> {
  const current = getAllPermissionStatuses();
  const updated = { ...current, [type]: status };
  try {
    localStorage.setItem(STORAGE_KEY_PERMISSIONS, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving permissions:', e);
  }
  return updated;
}

/**
 * Triggers native browser API to request hardware permission if supported
 */
export async function requestNativePermission(type: AppPermissionType): Promise<boolean> {
  try {
    if (type === 'location') {
      if ('geolocation' in navigator) {
        return new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            () => resolve(true),
            () => resolve(false),
            { timeout: 8000, enableHighAccuracy: true }
          );
        });
      }
      return true;
    }

    if (type === 'microphone') {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach((track) => track.stop());
          return true;
        } catch {
          return false;
        }
      }
      return true;
    }

    if (type === 'camera') {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          stream.getTracks().forEach((track) => track.stop());
          return true;
        } catch {
          return false;
        }
      }
      return true;
    }

    if (type === 'notification') {
      if ('Notification' in window) {
        const result = await Notification.requestPermission();
        return result === 'granted';
      }
      return true;
    }

    // Storage: Browsers do not have a separate storage prompt; handled by file input or storage quota
    if (type === 'storage') {
      return true;
    }
  } catch (e) {
    console.warn(`Native request for ${type} failed:`, e);
  }
  return true;
}
