import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SelfieStepProps {
  handlePickSelfie: () => void;
  isUploadingSelfie: boolean;
  avatarUrl: string;
  isSubmittingKyc: boolean;
  handleConfirmSelfie: () => void;
}

export const SelfieStep: React.FC<SelfieStepProps> = ({
  handlePickSelfie,
  isUploadingSelfie,
  avatarUrl,
  isSubmittingKyc,
  handleConfirmSelfie,
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.stepTitleCenter}>Take a Selfie</Text>

      <View style={styles.selfieGraphicWrapper}>
        <View style={styles.circleOuterWrapper}>
          <TouchableOpacity
            style={styles.selfieCircle}
            onPress={handlePickSelfie}
            disabled={isUploadingSelfie}
            activeOpacity={0.8}
          >
            {avatarUrl ? (
              <>
                <Image source={{ uri: avatarUrl }} style={styles.selfieImage} resizeMode="cover" />
                {isUploadingSelfie && (
                  <View style={styles.uploadingOverlay}>
                    <ActivityIndicator size="small" color={Palette.neutrals.white} />
                    <Text style={styles.uploadingText}>Uploading...</Text>
                  </View>
                )}
              </>
            ) : isUploadingSelfie ? (
              <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            ) : (
              <Ionicons name="camera" size={48} color={Palette.primary.darkGreen} />
            )}
          </TouchableOpacity>
          {avatarUrl && !isUploadingSelfie && (
            <TouchableOpacity
              style={styles.badgeRetake}
              onPress={handlePickSelfie}
              activeOpacity={0.8}
            >
              <Ionicons name="camera-reverse" size={16} color={Palette.neutrals.white} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {avatarUrl ? (
        <View style={styles.selfieAttachedContainer}>
          <View style={styles.selfieSuccessRow}>
            <Ionicons name="checkmark-circle" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.selfieSuccessText}>Selfie photo captured</Text>
          </View>
          <TouchableOpacity
            onPress={handlePickSelfie}
            disabled={isUploadingSelfie}
            style={styles.retakeBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="camera-reverse-outline" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.retakeBtnText}>Retake Photo</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={styles.selfieGuidance}>
          Tap the circle above to open your camera and take a selfie. Ensure your face is centered and environment has good lighting.
        </Text>
      )}

      <TouchableOpacity
        style={[styles.actionBtn, (isSubmittingKyc || !avatarUrl || isUploadingSelfie) && styles.actionBtnDisabled]}
        activeOpacity={0.85}
        onPress={handleConfirmSelfie}
        disabled={isSubmittingKyc || !avatarUrl || isUploadingSelfie}
      >
        {isSubmittingKyc ? (
          <ActivityIndicator color={Palette.neutrals.white} />
        ) : (
          <Text style={styles.actionBtnText}>Confirm</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stepTitleCenter: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 18,
    textAlign: 'center',
  },
  selfieGraphicWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale.lg,
  },
  circleOuterWrapper: {
    width: 140,
    height: 140,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfieCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 2,
    borderColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  selfieImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  badgeRetake: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.darkGreen,
    borderWidth: 2.5,
    borderColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  uploadingText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 11,
  },
  selfieAttachedContainer: {
    alignItems: 'center',
    gap: 8,
  },
  selfieSuccessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selfieSuccessText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: Palette.primary.paleGreen,
  },
  retakeBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  selfieGuidance: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: SpacingScale.md,
  },
  actionBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
  },
  actionBtnDisabled: {
    opacity: 0.5,
  },
  actionBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
