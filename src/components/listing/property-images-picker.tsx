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
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';

interface PropertyImagesPickerProps {
  uploadedImages: string[];
  isUploadingImage: boolean;
  uploadProgress?: { current: number; total: number } | null;
  onAddImage: () => void;
  onAddCroppedImage?: () => void;
  onReplaceImageWithCrop?: (index: number) => void;
  onRemoveImage?: (index: number) => void;
}

export function PropertyImagesPicker({
  uploadedImages,
  isUploadingImage,
  uploadProgress,
  onAddImage,
  onAddCroppedImage,
  onReplaceImageWithCrop,
  onRemoveImage,
}: PropertyImagesPickerProps) {
  const maxImages = 8;
  const count = uploadedImages.length;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Property Images</Text>
        <View style={styles.counterBadge}>
          <Text style={styles.counterBadgeText}>
            {count}/{maxImages}
          </Text>
        </View>
      </View>
      <Text style={styles.subTitleText}>
        Add multiple photos at once or crop individual photos (4:3) before uploading (up to {maxImages} total).
      </Text>

      {/* Photo Action Controls: Multi-Select & Single Crop/Resize */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[
            styles.actionBtn,
            (isUploadingImage || count >= maxImages) && styles.actionBtnDisabled,
          ]}
          onPress={onAddImage}
          disabled={isUploadingImage || count >= maxImages}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Add multiple property photos"
        >
          <Ionicons name="images-outline" size={16} color={Palette.primary.darkGreen} />
          <Text style={styles.actionBtnText}>Add Multiple</Text>
        </TouchableOpacity>

        {onAddCroppedImage && (
          <TouchableOpacity
            style={[
              styles.actionBtn,
              styles.cropActionBtn,
              (isUploadingImage || count >= maxImages) && styles.actionBtnDisabled,
            ]}
            onPress={onAddCroppedImage}
            disabled={isUploadingImage || count >= maxImages}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Add and crop photo to 4 by 3 aspect ratio"
          >
            <Ionicons name="crop-outline" size={16} color={Palette.neutrals.white} />
            <Text style={styles.cropActionBtnText}>Add & Crop (4:3)</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Photo Quality Notice Banner */}
      <View style={styles.qualityNoticeBox}>
        <Ionicons name="information-circle" size={16} color={Palette.primary.darkGreen} />
        <Text style={styles.qualityNoticeText}>
          <Text style={styles.qualityNoticeLead}>Photo Tip: </Text>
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
              accessibilityRole={imgUri ? undefined : 'button'}
              accessibilityLabel={imgUri ? `Property photo ${idx + 1}` : `Add photo slot ${idx + 1}`}
            >
              {imgUri ? (
                <View style={styles.imageContainer}>
                  <Image source={{ uri: imgUri }} style={styles.slotImage} />
                  {isSyncingCloud && (
                    <View style={styles.syncOverlay}>
                      <ActivityIndicator size="small" color={Palette.neutrals.white} />
                      <Ionicons name="cloud-upload" size={14} color={Palette.neutrals.white} style={{ marginTop: 2 }} />
                    </View>
                  )}
                  {idx === 0 && !isSyncingCloud && (
                    <View style={styles.coverBadge}>
                      <Text style={styles.coverBadgeText}>Cover</Text>
                    </View>
                  )}
                  {onReplaceImageWithCrop && !isSyncingCloud && (
                    <TouchableOpacity
                      style={styles.replaceCropBadge}
                      onPress={() => onReplaceImageWithCrop(idx)}
                      disabled={isUploadingImage}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      activeOpacity={0.75}
                      accessibilityRole="button"
                      accessibilityLabel={`Crop and replace photo ${idx + 1}`}
                    >
                      <Ionicons name="crop" size={11} color={Palette.neutrals.white} />
                    </TouchableOpacity>
                  )}
                  {onRemoveImage && (
                    <TouchableOpacity
                      style={styles.deleteBadge}
                      onPress={() => onRemoveImage(idx)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove photo ${idx + 1}`}
                    >
                      <Ionicons name="close-sharp" size={12} color={Palette.neutrals.white} />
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
                  <Text style={styles.addLabel}>Add</Text>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Ionicons name="image-outline" size={18} color={Palette.neutrals.ash} />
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
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  counterBadge: {
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  counterBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  subTitleText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    marginBottom: SpacingScale.sm,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.sm,
  },
  actionBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Surface.tint,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  cropActionBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  actionBtnDisabled: {
    opacity: 0.5,
  },
  actionBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    flexShrink: 1,
  },
  cropActionBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    flexShrink: 1,
  },
  replaceCropBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    width: 22,
    height: 22,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qualityNoticeBox: {
    backgroundColor: Surface.tint,
    borderRadius: Radii.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  qualityNoticeLead: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  qualityNoticeText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  imageSlot: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: Radii.md,
    overflow: 'hidden',
  },
  imageSlotFilled: {
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  imageSlotActive: {
    backgroundColor: Surface.tint,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    borderStyle: 'dashed',
  },
  imageSlotDisabled: {
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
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
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  deleteBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    width: 20,
    height: 20,
    borderRadius: Radii.pill,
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
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
    marginTop: 2,
  },
  progressText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
    marginTop: 2,
  },
});
