import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useGetPropertyByIdQuery } from '@/services/propertiesApi';
import { PorterLeaseSummary } from '@/types/porter';
import { ClassifiedTenancyError } from '@/utils/tenancyNormalizer';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface TenantLeaseCardProps {
  summary: PorterLeaseSummary;
  pendingAppsCount: number;
  isLoading?: boolean;
  errorInfo?: ClassifiedTenancyError | null;
  onRetry?: () => void;
}

export function TenantLeaseCard({
  summary,
  pendingAppsCount,
  isLoading = false,
  errorInfo = null,
  onRetry,
}: TenantLeaseCardProps) {
  const isDefaultFallbackImage =
    !summary.propertyImage || summary.propertyImage.includes('images.unsplash.com');
  const { data: fetchedPropRes } = useGetPropertyByIdQuery(summary.propertyId || '', {
    skip: !summary.propertyId || !isDefaultFallbackImage,
  });
  const fetchedProp = (fetchedPropRes as any)?.data ?? fetchedPropRes;
  const resolvedPropertyImage =
    fetchedProp?.images?.main ||
    (Array.isArray(fetchedProp?.images?.gallery) ? fetchedProp.images.gallery[0] : undefined) ||
    fetchedProp?.imageUrl ||
    summary.propertyImage;
  const router = useRouter();

  if (errorInfo?.isErrorState) {
    const isForbidden = errorInfo.kind === 'forbidden';
    return (
      <View style={styles.errorCard}>
        <View style={[styles.errorIconBox, isForbidden && styles.restrictedIconBox]}>
          <Ionicons
            name={isForbidden ? 'lock-closed-outline' : 'alert-circle-outline'}
            size={30}
            color={isForbidden ? Palette.semantic.warning : Palette.semantic.error}
          />
        </View>
        <Text style={styles.emptyTitle}>{errorInfo.title}</Text>
        <Text style={styles.emptySubtitle}>{errorInfo.message}</Text>

        {errorInfo.canRetry && onRetry && (
          <TouchableOpacity
            style={styles.retryBtn}
            activeOpacity={0.8}
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel="Retry loading active lease"
          >
            <Ionicons name="refresh-outline" size={16} color={Palette.neutrals.white} />
            <Text style={styles.exploreBtnText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (isLoading && !summary.hasActiveLease) {
    return (
      <View style={styles.emptyCard}>
        <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
        <Text style={styles.emptyTitle}>Loading Active Lease...</Text>
        <Text style={styles.emptySubtitle}>
          Synchronizing your tenancy details from TAPRENT.
        </Text>
      </View>
    );
  }

  const isLeaseActive = summary.hasActiveLease;

  if (!isLeaseActive) {
    return (
      <View style={{ gap: SpacingScale.md }}>
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="home-outline" size={30} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Active Lease</Text>
          <Text style={styles.emptySubtitle}>
            You do not have an active tenancy registered on TAPRENT right now.
          </Text>

          <View style={styles.emptyActionsRow}>
            <TouchableOpacity
              style={styles.exploreBtn}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/(tabs)')}
              accessibilityRole="button"
              accessibilityLabel="Find Property"
            >
              <Ionicons name="search-outline" size={16} color={Palette.neutrals.white} />
              <Text style={styles.exploreBtnText}>Find Property</Text>
            </TouchableOpacity>

            {pendingAppsCount > 0 && (
              <TouchableOpacity
                style={styles.pendingAppsBtn}
                activeOpacity={0.8}
                onPress={() => router.push('/(app)/profile/tenant-invitations')}
                accessibilityRole="button"
                accessibilityLabel={`${pendingAppsCount} Pending Applications`}
              >
                <Text style={styles.pendingAppsText}>
                  {pendingAppsCount} Application{pendingAppsCount > 1 ? 's' : ''} Pending
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  const days = typeof summary.daysRemaining === 'number' ? summary.daysRemaining : null;
  const isExpiringSoon = days !== null && days <= 60 && days > 0;
  const isExpired = days !== null && days <= 0;

  const countdownColor = isExpired
    ? Palette.semantic.error
    : isExpiringSoon
      ? Palette.semantic.warning
      : Palette.primary.darkGreen;

  const countdownBg = isExpired
    ? Palette.semantic.errorLight
    : isExpiringSoon
      ? Palette.semantic.warningLight
      : Surface.tint;

  const countdownLabel =
    summary.leaseCountdownLabel ||
    (days === null
      ? 'Active tenancy period'
      : days < 0
        ? 'Tenancy period ended'
        : days === 0
          ? 'Tenancy ends today'
          : `Tenancy ends in ${days} day${days === 1 ? '' : 's'}`);

  const isPaymentVerified = Boolean(summary.isPaymentVerified);
  const paymentLabel = isPaymentVerified
    ? summary.paymentStatus || 'Coming soon…'
    : 'Coming soon…';
  const paymentCode = summary.paymentStatusCode || 'unavailable';

  const handleMessageLandlord = () => {
    if (summary.landlordId) {
      router.push({
        pathname: '/(app)/message/details',
        params: {
          recipientId: summary.landlordId,
          userName: summary.landlordName || 'Landlord',
          recipientName: summary.landlordName || 'Landlord',
        },
      });
    } else {
      router.push('/(app)/(tabs)/message');
    }
  };

  return (
    <View style={styles.container}>
      {/* Property Overview Header */}
      <View style={styles.propertyRow}>
        <Image
          source={{ uri: resolvedPropertyImage }}
          style={styles.propertyThumb}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.propertyMeta}>
          <View style={styles.badgeRow}>
            <View style={styles.activeTag}>
              <View style={styles.activeDot} />
              <Text style={styles.activeTagText}>Active Lease</Text>
            </View>

            <View
              style={[
                styles.statusTag,
                !isPaymentVerified
                  ? styles.neutralPaymentTag
                  : paymentCode === 'paid'
                    ? styles.paidTag
                    : paymentCode === 'overdue' || paymentCode === 'unpaid'
                      ? styles.overdueTag
                      : styles.dueTag,
              ]}
            >
              <Text
                style={[
                  styles.statusTagText,
                  !isPaymentVerified
                    ? styles.neutralPaymentText
                    : paymentCode === 'paid'
                      ? styles.paidText
                      : paymentCode === 'overdue' || paymentCode === 'unpaid'
                        ? styles.overdueText
                        : styles.dueText,
                ]}
              >
                {paymentLabel}
              </Text>
            </View>
          </View>

          <Text style={styles.propertyTitle} numberOfLines={1}>
            {summary.propertyTitle}
          </Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={Palette.neutrals.ash} />
            <Text style={styles.locationText} numberOfLines={1}>
              {summary.propertyAddress}
            </Text>
          </View>
        </View>
      </View>

      {/* Tenancy Period & Financials (kept strictly separate from payment status inference) */}
      <View style={styles.detailsGrid}>
        <View style={[styles.detailCard, { backgroundColor: countdownBg }]}>
          <Text style={styles.detailLabel}>Tenancy Period</Text>
          <Text style={[styles.detailValue, { color: countdownColor, fontSize: 14 }]}>
            {countdownLabel}
          </Text>
          <Text style={styles.detailSub}>
            Start: {summary.startDateDisplay || summary.startDate || 'N/A'}
          </Text>
          <Text style={styles.detailSub}>
            End: {summary.endDateDisplay || summary.endDate || 'N/A'}
          </Text>
        </View>

        <View style={styles.detailCard}>
          <Text style={styles.detailLabel}>Rent Amount</Text>
          <Text style={[styles.detailValue, { color: Palette.neutrals.ink }]}>
            {summary.rentAmount}
          </Text>
          <Text style={styles.detailSub}>
            {summary.paymentFrequency || 'Annually'} billing
          </Text>
          <Text style={styles.detailSub}>
            Payment Status: {paymentLabel}
          </Text>
        </View>
      </View>

      {/* Landlord Contact Card */}
      <View style={styles.landlordCard}>
        <View style={styles.landlordInfo}>
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={18} color={Palette.primary.darkGreen} />
          </View>
          <View style={styles.landlordMeta}>
            <Text style={styles.landlordTitle}>Landlord</Text>
            <Text style={styles.landlordName}>{summary.landlordName}</Text>
            {summary.landlordPhone ? (
              <Text style={styles.landlordContactSub}>{summary.landlordPhone}</Text>
            ) : null}
            {summary.landlordEmail ? (
              <Text style={styles.landlordContactSub} numberOfLines={1}>
                {summary.landlordEmail}
              </Text>
            ) : null}
          </View>
        </View>

        <TouchableOpacity
          style={styles.messageBtn}
          activeOpacity={0.8}
          onPress={handleMessageLandlord}
          accessibilityRole="button"
          accessibilityLabel={`Message ${summary.landlordName || 'Landlord'}`}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={16} color={Palette.primary.darkGreen} />
          <Text style={styles.messageBtnText}>Message</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  emptyCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  errorCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    gap: SpacingScale.sm,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  errorIconBox: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  restrictedIconBox: {
    backgroundColor: Palette.semantic.warningBg,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: SpacingScale.md,
  },
  emptyActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.sm,
    borderRadius: Radii.md,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.sm,
    borderRadius: Radii.md,
    marginTop: SpacingScale.xs,
  },
  exploreBtnText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  pendingAppsBtn: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    backgroundColor: Surface.subtle,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  pendingAppsText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  propertyRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    alignItems: 'center',
  },
  propertyThumb: {
    width: 76,
    height: 76,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
  },
  propertyMeta: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 2,
  },
  activeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Surface.tint,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primary.darkGreen,
  },
  activeTagText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  statusTag: {
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  neutralPaymentTag: {
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  paidTag: {
    backgroundColor: Palette.semantic.successBg,
  },
  dueTag: {
    backgroundColor: Palette.semantic.warningBg,
  },
  overdueTag: {
    backgroundColor: Palette.semantic.errorBg,
  },
  statusTagText: {
    ...Typography.labelM,
    fontFamily: 'P600',
  },
  neutralPaymentText: {
    color: Palette.neutrals.slate,
  },
  paidText: {
    color: Palette.semantic.successGreen,
  },
  dueText: {
    color: Palette.semantic.warning,
  },
  overdueText: {
    color: Palette.semantic.error,
  },
  propertyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  detailCard: {
    flex: 1,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    gap: 3,
  },
  detailLabel: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  detailValue: {
    ...Typography.bodyL,
    fontFamily: 'P700',
    fontSize: 15,
    marginVertical: 2,
  },
  detailSub: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
  },
  landlordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  landlordInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    flex: 1,
  },
  avatarPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  landlordMeta: {
    flex: 1,
    gap: 1,
  },
  landlordTitle: {
    ...Typography.labelM,
    color: Palette.neutrals.ash,
  },
  landlordName: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  landlordContactSub: {
    ...Typography.bodyS,
    color: Palette.neutrals.charcoal,
  },
  messageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Surface.card,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  messageBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
});
