import * as ImagePicker from 'expo-image-picker';

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  format?: string;
  width?: number;
  height?: number;
}

/**
 * Uploads a local file URI (from image picker or camera) directly to Cloudinary.
 */
export const uploadImageToCloudinary = async (
  uri: string
): Promise<CloudinaryUploadResponse> => {
  const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || 'your_cloud_name';
  const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'your_upload_preset';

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

  const filename = uri.split('/').pop() || 'upload.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';

  const formData = new FormData();
  formData.append('file', {
    uri,
    name: filename,
    type,
  } as any);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
      headers: {
        Accept: 'application/json',
      },
    }
  );

  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error?.message || 'Failed to upload image to Cloudinary');
  }

  return {
    secure_url: data.secure_url,
    public_id: data.public_id,
    format: data.format,
    width: data.width,
    height: data.height,
  };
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
      ...options,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const selectedImageUri = result.assets[0].uri;
    const uploadResult = await uploadImageToCloudinary(selectedImageUri);
    return uploadResult.secure_url;
  } catch (err: any) {
    if (err?.message?.includes('ExponentImagePicker') || err?.message?.includes('Native module')) {
      throw new Error(
        'Image Picker native module not loaded. Please restart Expo Metro server with: npx expo start -c (and re-run expo run:ios or run:android if using custom dev build).'
      );
    }
    throw err;
  }
};
