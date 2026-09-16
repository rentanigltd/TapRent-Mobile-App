import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';

interface PropertyImagesPickerProps {
  uploadedImages: string[];
  isUploadingImage: boolean;
  onAddImage: () => void;
}

export function PropertyImagesPicker({
  uploadedImages,
  isUploadingImage,
  onAddImage,
}: PropertyImagesPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Property Images</Text>
      <View style={styles.imageGrid}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
          const imgUri = uploadedImages[idx];
          return (
            <TouchableOpacity
              key={idx}
              style={styles.imageSlot}
              onPress={onAddImage}
              activeOpacity={0.8}
            >
              {imgUri ? (
                <Image source={{ uri: imgUri }} style={styles.slotImage} />
              ) : (
                <View style={styles.uploadPlaceholder}>
                  {isUploadingImage && idx === uploadedImages.length ? (
                    <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                  ) : (
                    <Ionicons name="cloud-upload-outline" size={22} color={Palette.primary.darkGreen} />
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SpacingScale.sm,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.md,
  },
  imageSlot: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    overflow: 'hidden',
  },
  slotImage: {
    width: '100%',
    height: '100%',
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
