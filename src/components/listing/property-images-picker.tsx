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
  uploadProgress?: { current: number; total: number } | null;
  onAddImage: () => void;
  onRemoveImage?: (index: number) => void;
}

export function PropertyImagesPicker({
  uploadedImages,
  isUploadingImage,
  uploadProgress,
  onAddImage,
  onRemoveImage,
}: PropertyImagesPickerProps) {
  const maxImages = 8;
  const count = uploadedImages.length;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Property Images</Text>
        <Text style={styles.counterBadge}>
          {count}/{maxImages}
        </Text>
      </View>
      <Text style={styles.subTitleText}>
        Select multiple photos at once (up to {maxImages} total).
      </Text>

      {/* Photo Quality Warning Banner */}
      <View style={styles.qualityNoticeBox}>
        <Ionicons name="information-circle" size={16} color="#047857" />
        <Text style={styles.qualityNoticeText}>
          <Text style={{ fontFamily: 'P700' }}>Photo Tip: </Text>
          Please upload bright, high-resolution photos. Clear pictures attract up to 3x more renter inquiries!
        </Text>
      </View>

      <View style={styles.imageGrid}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
          const imgUri = uploadedImages[idx];
          const isSyncingCloud = imgUri && !imgUri.startsWith('http');
          const isUploadingSlot = isUploadingImage && idx === count && !isSyncingCloud;
          const isAddSlot = !imgUri && idx === count && !isUploadingImage;

          return (
            <TouchableOpacity
              key={idx}
              style={[
                styles.imageSlot,
                imgUri ? styles.imageSlotFilled : isAddSlot ? styles.imageSlotActive : styles.imageSlotDisabled,
              ]}
              onPress={() => {
                if (!imgUri && !isUploadingImage && count < maxImages) {
                  onAddImage();
                }
              }}
              activeOpacity={imgUri ? 1 : 0.8}
            >
              {imgUri ? (
                <View style={styles.imageContainer}>
                  <Image source={{ uri: imgUri }} style={styles.slotImage} />
                  {isSyncingCloud && (
                    <View style={styles.syncOverlay}>
                      <ActivityIndicator size="small" color="#FFF" />
                      <Ionicons name="cloud-upload" size={14} color="#FFF" style={{ marginTop: 2 }} />
                    </View>
                  )}
                  {idx === 0 && !isSyncingCloud && (
                    <View style={styles.coverBadge}>
                      <Text style={styles.coverBadgeText}>Cover</Text>
                    </View>
                  )}
                  {onRemoveImage && (
                    <TouchableOpacity
                      style={styles.deleteBadge}
                      onPress={() => onRemoveImage(idx)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="close-sharp" size={12} color="#FFF" />
                    </TouchableOpacity>
                  )}
                </View>
              ) : isUploadingSlot ? (
                <View style={styles.uploadPlaceholder}>
                  <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                  {uploadProgress && uploadProgress.total > 0 ? (
                    <Text style={styles.progressText}>
                      {uploadProgress.current}/{uploadProgress.total}
                    </Text>
                  ) : (
                    <Text style={styles.progressText}>Uploading...</Text>
                  )}
                </View>
              ) : isAddSlot ? (
                <View style={styles.uploadPlaceholder}>
                  <Ionicons name="add-circle-outline" size={24} color={Palette.primary.darkGreen} />
                  <Text style={styles.addLabel}>Add Photos</Text>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Ionicons name="image-outline" size={18} color="#94A3B8" />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  counterBadge: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  subTitleText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginBottom: SpacingScale.sm,
  },
  qualityNoticeBox: {
    backgroundColor: '#D1FAE5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  qualityNoticeText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: '#065F46',
    fontSize: 11,
    flex: 1,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.sm,
  },
  imageSlot: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  imageSlotFilled: {
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  imageSlotActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    borderStyle: 'dashed',
  },
  imageSlotDisabled: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  imageContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  slotImage: {
    width: '100%',
    height: '100%',
  },
  syncOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  coverBadgeText: {
    fontFamily: 'P600',
    fontSize: 9,
    color: Palette.neutrals.white,
  },
  deleteBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  addLabel: {
    fontFamily: 'P500',
    fontSize: 10,
    color: Palette.primary.darkGreen,
    marginTop: 2,
  },
  progressText: {
    fontFamily: 'P600',
    fontSize: 10,
    color: Palette.primary.darkGreen,
    marginTop: 2,
  },
});

