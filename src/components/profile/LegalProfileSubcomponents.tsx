import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { LegalPractitionerProfileData, LegalProfileStatusSummary } from '@/types/legalProfile';
import { isValidRemoteAssetUrl } from '@/utils/legalProfileForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface LegalProfileStatusCardProps {
  isOnboardingMode: boolean;
  statusSummary: LegalProfileStatusSummary;
  existingProfile?: LegalPractitionerProfileData | null;
}

export const LegalProfileStatusCard = React.memo(function LegalProfileStatusCard({
  isOnboardingMode,
  statusSummary,
  existingProfile,
}: LegalProfileStatusCardProps) {
  const badgeStyle =
    statusSummary.statusTone === 'verified'
      ? styles.badgeVerified
      : statusSummary.statusTone === 'saved'
      ? styles.badgeSaved
      : styles.badgeNeutral;

  const badgeTextStyle =
    statusSummary.statusTone === 'verified'
      ? styles.badgeTextVerified
      : statusSummary.statusTone === 'saved'
      ? styles.badgeTextSaved
      : styles.badgeTextNeutral;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={[styles.badge, badgeStyle]}>
          <Ionicons
            name={
              statusSummary.statusTone === 'verified'
                ? 'checkmark-circle'
                : statusSummary.statusTone === 'saved'
                ? 'document-text-outline'
                : 'create-outline'
            }
            size={14}
            color={
              statusSummary.statusTone === 'verified'
                ? Palette.primary.darkGreen
                : statusSummary.statusTone === 'saved'
                ? '#1E40AF'
                : '#92400E'
            }
          />
          <Text style={[styles.badgeText, badgeTextStyle]}>
            {statusSummary.statusLabel}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>
        {isOnboardingMode
          ? 'Complete Your Legal Practitioner Profile'
          : 'Legal Practitioner Credentials'}
      </Text>

      <Text style={styles.subtitle}>{statusSummary.statusDescription}</Text>

      <View style={styles.statusGrid}>
        <View style={styles.statusItem}>
          <Ionicons
            name={
              statusSummary.isProfileSaved
                ? 'checkmark-circle'
                : 'ellipse-outline'
            }
            size={16}
            color={
              statusSummary.isProfileSaved
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text style={styles.statusItemText}>
            Profile Record: {statusSummary.isProfileSaved ? 'Saved' : 'Not Saved Yet'}
          </Text>
        </View>

        <View style={styles.statusItem}>
          <Ionicons
            name={
              statusSummary.isRequiredInfoComplete
                ? 'checkmark-circle'
                : 'ellipse-outline'
            }
            size={16}
            color={
              statusSummary.isRequiredInfoComplete
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text style={styles.statusItemText}>
            Required Details:{' '}
            {statusSummary.isRequiredInfoComplete ? 'Complete' : 'Incomplete'}
          </Text>
        </View>

        <View style={styles.statusItem}>
          <Ionicons
            name={
              statusSummary.isCredentialsVerified
                ? 'shield-checkmark'
                : 'time-outline'
            }
            size={16}
            color={
              statusSummary.isCredentialsVerified
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text style={styles.statusItemText}>
            Credential Verification:{' '}
            {statusSummary.isCredentialsVerified
              ? 'Confirmed by Backend'
              : existingProfile
              ? 'Unverified / Pending Backend Confirmation'
              : 'Not Submitted'}
          </Text>
        </View>

        <View style={styles.statusItem}>
          <Ionicons
            name={
              statusSummary.hasStampingAssetsConfigured
                ? 'checkmark-circle'
                : 'ellipse-outline'
            }
            size={16}
            color={
              statusSummary.hasStampingAssetsConfigured
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text style={styles.statusItemText}>
            Signature & Stamp URLs:{' '}
            {statusSummary.hasStampingAssetsConfigured
              ? 'Both Configured'
              : 'Optional / Not Configured'}
          </Text>
        </View>
      </View>
    </View>
  );
});

export interface LegalAssetPreviewProps {
  label: string;
  assetUrl?: string | null;
}

export const LegalAssetPreview = React.memo(function LegalAssetPreview({
  label,
  assetUrl,
}: LegalAssetPreviewProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const trimmedUrl = typeof assetUrl === 'string' ? assetUrl.trim() : '';

  if (!trimmedUrl || !isValidRemoteAssetUrl(trimmedUrl)) {
    return null;
  }

  const hasLoadFailed = failedUrl === trimmedUrl;

  return (
    <View style={styles.previewBox}>
      <Text style={styles.previewLabel}>{label} Preview</Text>
      {hasLoadFailed ? (
        <View style={styles.previewErrorRow}>
          <Ionicons
            name="alert-circle-outline"
            size={16}
            color={Palette.neutrals.ash}
          />
          <Text style={styles.previewErrorText}>
            Unable to load image preview from the provided URL. Verify that the link points directly to a public PNG/JPG image.
          </Text>
        </View>
      ) : (
        <Image
          source={{ uri: trimmedUrl }}
          style={styles.previewImage}
          contentFit="contain"
          onError={() => setFailedUrl(trimmedUrl)}
        />
      )}
    </View>
  );
});

export interface LegalProfileStateViewProps {
  title: string;
  message: string;
  iconName: React.ComponentProps<typeof Ionicons>['name'];
  actionLabel?: string;
  onActionPress?: () => void;
  secondaryActionLabel?: string;
  onSecondaryActionPress?: () => void;
}

export const LegalProfileStateView = React.memo(function LegalProfileStateView({
  title,
  message,
  iconName,
  actionLabel,
  onActionPress,
  secondaryActionLabel,
  onSecondaryActionPress,
}: LegalProfileStateViewProps) {
  return (
    <View style={styles.stateContainer}>
      <View style={styles.stateIconCircle}>
        <Ionicons
          name={iconName}
          size={28}
          color={Palette.primary.darkGreen}
        />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateMessage}>{message}</Text>

      {actionLabel && onActionPress ? (
        <TouchableOpacity
          style={styles.primaryActionBtn}
          activeOpacity={0.85}
          onPress={onActionPress}
        >
          <Text style={styles.primaryActionText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}

      {secondaryActionLabel && onSecondaryActionPress ? (
        <TouchableOpacity
          style={styles.secondaryActionBtn}
          activeOpacity={0.8}
          onPress={onSecondaryActionPress}
        >
          <Text style={styles.secondaryActionText}>{secondaryActionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeVerified: {
    backgroundColor: Palette.primary.paleGreen,
  },
  badgeSaved: {
    backgroundColor: '#EFF6FF',
  },
  badgeNeutral: {
    backgroundColor: '#FEF3C7',
  },
  badgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
  },
  badgeTextVerified: {
    color: Palette.primary.darkGreen,
  },
  badgeTextSaved: {
    color: '#1E40AF',
  },
  badgeTextNeutral: {
    color: '#92400E',
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  subtitle: {
    ...Typography.bodyS,
    fontSize: 13,
    lineHeight: 19,
    color: Palette.neutrals.charcoal,
  },
  statusGrid: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.neutrals.border,
    gap: 6,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusItemText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  previewBox: {
    marginTop: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    backgroundColor: '#F9FAFB',
    gap: 6,
  },
  previewLabel: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  previewImage: {
    width: '100%',
    height: 76,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 6,
  },
  previewErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  previewErrorText: {
    flex: 1,
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
    lineHeight: 16,
  },
  stateContainer: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.xl,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    gap: 10,
    marginVertical: SpacingScale.md,
  },
  stateIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stateTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 17,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  stateMessage: {
    ...Typography.bodyS,
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 19,
  },
  primaryActionBtn: {
    marginTop: 8,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 10,
  },
  primaryActionText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  secondaryActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  secondaryActionText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
});
