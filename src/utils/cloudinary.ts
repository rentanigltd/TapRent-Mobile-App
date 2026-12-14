import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  format?: string;
  width?: number;
  height?: number;
}

/**
 * Uploads a local file URI or base64 string directly to Cloudinary.
 */
export const uploadImageToCloudinary = async (
  uri: string,
  base64Data?: string
): Promise<CloudinaryUploadResponse> => {
  const rawCloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || 'renta_upload';
  const rawUploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'renta_upload';

  const cloudName = rawCloudName.trim();
  const uploadPreset = rawUploadPreset.trim();

  if (!cloudName || cloudName === 'your_cloud_name') {
    throw new Error(
      'Cloudinary Cloud Name is not configured. Please set EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME in your .env file.'
    );
  }

  if (!uploadPreset || uploadPreset === 'your_upload_preset') {
    throw new Error(
      'Cloudinary Upload Preset is not configured. Please set EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET in your .env file.'
    );
  }

  console.log(`[Cloudinary Uploading...] Cloud: "${cloudName}", Preset: "${uploadPreset}"`);

  const formData = new FormData();
  formData.append('upload_preset', uploadPreset);

  if (base64Data) {
    const filename = uri.split('/').pop() || 'upload.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const mimeType = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';
    const fileDataUri = base64Data.startsWith('data:')
      ? base64Data
      : `data:${mimeType};base64,${base64Data}`;
    formData.append('file', fileDataUri);
  } else {
    const filename = uri.split('/').pop() || 'upload.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';
    formData.append('file', {
      uri,
      name: filename,
      type,
    } as any);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const targetUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
    xhr.open('POST', targetUrl);
    xhr.timeout = 45000;
    xhr.ontimeout = () =>
      reject(new Error('Image upload timed out. Please check your connection and try again.'));

    xhr.onload = () => {
      try {
        const response = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && response.secure_url) {
          resolve({
            secure_url: response.secure_url,
            public_id: response.public_id,
            format: response.format,
            width: response.width,
            height: response.height,
          });
        } else {
          console.error('[Cloudinary Response Error]:', xhr.status, response);
          const detail = response.error?.message || 'Upload failed';
          const guidance = detail.includes('Unknown API key')
            ? `Cloudinary error: "Unknown API key". Please ensure "${uploadPreset}" is created as an UNSIGNED upload preset in Cloudinary (Dashboard > Settings > Upload > Add upload preset > Signing Mode: Unsigned).`
            : detail;
          reject(new Error(guidance));
        }
      } catch (e: any) {
        reject(new Error('Invalid response from Cloudinary server'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during Cloudinary image upload'));
    xhr.send(formData);
  });
};

export interface SingleUploadOptions extends ImagePicker.ImagePickerOptions {
  /** Called immediately after user selects photo, passing local file URI */
  onImageSelected?: (localUri: string) => void;
}

/**
 * Helper to open device image picker and upload the selected photo to Cloudinary.
 */
export const pickAndUploadImage = async (
  options?: SingleUploadOptions
): Promise<string | null> => {
  try {
    if (!ImagePicker || !ImagePicker.requestMediaLibraryPermissionsAsync) {
      throw new Error(
        'Native module ExponentImagePicker is not loaded. Please restart your Metro bundler using: npx expo start --clear'
      );
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      throw new Error('Permission to access camera roll is required!');
    }

    const { onImageSelected, ...pickerOptions } = options || {};

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.9,
      base64: false,
      ...pickerOptions,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];
    if (onImageSelected && asset.uri) {
      onImageSelected(asset.uri);
    }

    const uploadResult = await uploadImageToCloudinary(asset.uri, asset.base64 || undefined);
    return uploadResult.secure_url;
  } catch (err: any) {
    if (err?.message?.includes('ExponentImagePicker') || err?.message?.includes('Native module')) {
      throw new Error(
        'Image Picker native module not loaded. Please restart Expo Metro server with: npx expo start -c'
      );
    }
    throw err;
  }
};

export interface TakePhotoOptions extends ImagePicker.ImagePickerOptions {
  /** Called immediately after user captures and confirms photo, passing local file URI */
  onPhotoCaptured?: (localUri: string) => void;
}

/**
 * Helper to open device camera (defaulting to front camera for selfies)
 * and upload the captured photo to Cloudinary.
 */
export const takePhotoAndUploadImage = async (
  options?: TakePhotoOptions
): Promise<string | null> => {
  try {
    if (!ImagePicker || !ImagePicker.requestCameraPermissionsAsync) {
      throw new Error(
        'Native module ExponentImagePicker is not loaded. Please restart your Metro bundler using: npx expo start --clear'
      );
    }

    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      throw new Error('Camera permission is required to take a selfie!');
    }

    const { onPhotoCaptured, ...pickerOptions } = options || {};

    const result = await ImagePicker.launchCameraAsync({
      cameraType: ImagePicker.CameraType.front,
      // Disable Android UCrop editor to prevent OOM & Activity kill crashes on low/mid-RAM devices
      allowsEditing: Platform.OS === 'ios',
      aspect: [1, 1],
      quality: 0.6,
      base64: false,
      ...pickerOptions,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];
    if (onPhotoCaptured && asset.uri) {
      onPhotoCaptured(asset.uri);
    }

    const uploadResult = await uploadImageToCloudinary(asset.uri, asset.base64 || undefined);
    return uploadResult.secure_url;
  } catch (err: any) {
    if (err?.message?.includes('ExponentImagePicker') || err?.message?.includes('Native module')) {
      throw new Error(
        'Camera native module not loaded. Please restart Expo Metro server with: npx expo start -c'
      );
    }
    throw err;
  }
};

export interface MultiUploadCallbacks {
  /** Called immediately after user selects photos in native gallery, passing local file URIs */
  onImagesSelected?: (localUris: string[]) => void;
  /** Called when an individual photo finishes uploading to Cloudinary */
  onSingleSuccess?: (localUri: string, secureUrl: string) => void;
  /** Called if an individual photo fails to upload to Cloudinary */
  onSingleError?: (localUri: string, error: Error) => void;
  /** Progress callback (completedCount, totalCount) */
  onProgress?: (completed: number, total: number) => void;
}

/**
 * Helper to open device image picker in multi-selection mode, return local URIs immediately,
 * and upload all selected photos to Cloudinary concurrently in parallel.
 */
export const pickAndUploadMultipleImages = async (
  selectionLimit: number = 8,
  callbacks?: MultiUploadCallbacks
): Promise<string[]> => {
  try {
    if (!ImagePicker || !ImagePicker.requestMediaLibraryPermissionsAsync) {
      throw new Error(
        'Native module ExponentImagePicker is not loaded. Please restart your Metro bundler using: npx expo start --clear'
      );
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      throw new Error('Permission to access camera roll is required!');
    }

    const maxLimit = Math.max(1, Math.min(8, selectionLimit));

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: maxLimit,
      quality: 0.9,
      base64: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return [];
    }

    const assets = result.assets;
    const localUris = assets.map((a) => a.uri);

    // 1. Notify caller with local URIs INSTANTLY so UI renders images right away
    callbacks?.onImagesSelected?.(localUris);

    const total = assets.length;
    let completedCount = 0;
    callbacks?.onProgress?.(0, total);

    // 2. Upload all assets CONCURRENTLY in parallel
    const uploadPromises = assets.map(async (asset) => {
      try {
        const uploadResult = await uploadImageToCloudinary(asset.uri, asset.base64 || undefined);
        completedCount++;
        callbacks?.onProgress?.(completedCount, total);

        if (uploadResult.secure_url) {
          callbacks?.onSingleSuccess?.(asset.uri, uploadResult.secure_url);
          return uploadResult.secure_url;
        } else {
          throw new Error('Cloudinary response missing secure_url');
        }
      } catch (err: any) {
        callbacks?.onSingleError?.(asset.uri, err instanceof Error ? err : new Error(String(err)));
        return null;
      }
    });

    const results = await Promise.all(uploadPromises);
    const successfulUrls = results.filter((url): url is string => Boolean(url));
    return successfulUrls;
  } catch (err: any) {
    if (err?.message?.includes('ExponentImagePicker') || err?.message?.includes('Native module')) {
      throw new Error(
        'Image Picker native module not loaded. Please restart Expo Metro server with: npx expo start -c'
      );
    }
    throw err;
  }
};

/**
 * Recovers a pending camera capture on Android if the OS killed MainActivity
 * while the external camera app was open, and uploads it to Cloudinary.
 */
export const recoverPendingCameraUpload = async (
  onPhotoRecovered?: (localUri: string) => void
): Promise<string | null> => {
  if (Platform.OS !== 'android') return null;
  if (!ImagePicker || typeof ImagePicker.getPendingResultAsync !== 'function') {
    return null;
  }
  try {
    const pending = await ImagePicker.getPendingResultAsync();
    if (!Array.isArray(pending) || pending.length === 0) return null;
    const latest = pending[pending.length - 1];
    if (!latest || 'code' in latest || latest.canceled || !latest.assets?.length) {
      return null;
    }
    const asset = latest.assets[0];
    if (!asset?.uri) return null;
    onPhotoRecovered?.(asset.uri);
    const uploadResult = await uploadImageToCloudinary(asset.uri, asset.base64 || undefined);
    return uploadResult.secure_url;
  } catch {
    return null;
  }
};



