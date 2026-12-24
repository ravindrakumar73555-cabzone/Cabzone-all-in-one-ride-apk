export type AppPermissionType =
  | 'location'
  | 'storage'
  | 'camera'
  | 'microphone'
  | 'notification';

export type AppPermissionStatus = 'prompt' | 'granted' | 'denied';

export interface PermissionDetails {
  type: AppPermissionType;
  titleHi: string;
  titleEn: string;
  descHi: string;
  descEn: string;
  icon: string;
  androidPermissionTags: string[];
}
