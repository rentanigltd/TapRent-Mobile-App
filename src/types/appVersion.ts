export interface AppVersionData {
  current_version: string;
  min_supported_version: string;
  force_update: boolean;
  release_notes?: string | null;
  ios_store_url?: string | null;
  android_store_url?: string | null;
  updated_by?: string | null;
  updated_at?: string | null;
}

export interface AppVersionApiResponse {
  success: boolean;
  message?: string;
  data: AppVersionData;
}

export interface StoreUpdateState {
  installedVersion: string;
  latestVersion: string;
  minSupportedVersion: string;
  forceUpdate: boolean;
  releaseNotes?: string;
  storeUrl?: string;
}

