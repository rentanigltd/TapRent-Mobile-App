import * as ImagePicker from 'expo-image-picker';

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

/**
 * Helper to open device image picker and upload the selected photo to Cloudinary.
 */
export const pickAndUploadImage = async (
  options?: ImagePicker.ImagePickerOptions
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

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
      base64: true,
      ...options,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];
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

