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
        <TouchableOpacity
          style={styles.selfieCircle}
          onPress={handlePickSelfie}
          disabled={isUploadingSelfie}
          activeOpacity={0.8}
        >
          {isUploadingSelfie ? (
            <ActivityIndicator color={Palette.primary.darkGreen} />
          ) : avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={{ width: 120, height: 120, borderRadius: 60 }} />
          ) : (
            <Ionicons name="camera-outline" size={44} color={Palette.primary.darkGreen} />
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.selfieGuidance}>
        Tap the circle above to take or upload your selfie photo to Cloudinary. Ensure environment has good lighting.
      </Text>

      <TouchableOpacity
        style={[styles.actionBtn, isSubmittingKyc && styles.actionBtnDisabled]}
        activeOpacity={0.85}
        onPress={handleConfirmSelfie}
        disabled={isSubmittingKyc}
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
    paddingVertical: SpacingScale.xl,
  },
  selfieCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 2,
    borderColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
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
    opacity: 0.6,
  },
  actionBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
