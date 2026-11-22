import { Palette, SpacingScale, Typography } from '@/constants/theme';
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
  const router = useRouter();

  if (errorInfo?.isErrorState) {
    const isForbidden = errorInfo.kind === 'forbidden';
    return (
      <View style={styles.errorCard}>
        <View style={[styles.errorIconBox, isForbidden && styles.restrictedIconBox]}>
          <Ionicons
            name={isForbidden ? 'lock-closed-outline' : 'alert-circle-outline'}
            size={30}
            color={isForbidden ? '#B45309' : '#B91C1C'}
          />
        </View>
        <Text style={styles.emptyTitle}>{errorInfo.title}</Text>
        <Text style={styles.emptySubtitle}>{errorInfo.message}</Text>

        {errorInfo.canRetry && onRetry && (
          <TouchableOpacity
            style={styles.retryBtn}
            activeOpacity={0.8}
            onPress={onRetry}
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
          Synchronizing your tenancy details from TapRent.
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
            <Ionicons name="home-outline" size={32} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Active Lease</Text>
          <Text style={styles.emptySubtitle}>
            You do not have an active tenancy registered on TapRent right now.
          </Text>

          <View style={styles.emptyActionsRow}>
            <TouchableOpacity
              style={styles.exploreBtn}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/(tabs)')}
            >
              <Ionicons name="search-outline" size={16} color={Palette.neutrals.white} />
              <Text style={styles.exploreBtnText}>Find Property</Text>
            </TouchableOpacity>

            {pendingAppsCount > 0 && (
              <TouchableOpacity
                style={styles.pendingAppsBtn}
                activeOpacity={0.8}
                onPress={() => router.push('/(app)/profile/tenant-invitations')}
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
      ? '#D97706'
      : Palette.primary.darkGreen;

  const countdownBg = isExpired
    ? '#FEF2F2'
    : isExpiringSoon
      ? '#FFFBEB'
      : Palette.primary.paleGreen;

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
          source={{ uri: summary.propertyImage }}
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
            <Ionicons name="location-outline" size={13} color={Palette.neutrals.ash} />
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
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  emptyCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  errorCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: SpacingScale.sm,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  errorIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  restrictedIconBox: {
    backgroundColor: '#FEF3C7',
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
    lineHeight: 18,
    paddingHorizontal: SpacingScale.md,
  },
  emptyActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 6,
  },
  exploreBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  pendingAppsBtn: {
    backgroundColor: Palette.neutrals.lightGrey,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  pendingAppsText: {
    ...Typography.caption,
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
    borderRadius: 14,
    backgroundColor: Palette.neutrals.lightGrey,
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
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.primary.darkGreen,
  },
  activeTagText: {
    fontFamily: 'P600',
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  neutralPaymentTag: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  paidTag: {
    backgroundColor: '#DCFCE7',
  },
  dueTag: {
    backgroundColor: '#FEF3C7',
  },
  overdueTag: {
    backgroundColor: '#FEE2E2',
  },
  statusTagText: {
    fontFamily: 'P600',
    fontSize: 10,
  },
  neutralPaymentText: {
    color: '#4B5563',
  },
  paidText: {
    color: Palette.semantic.successGreen,
  },
  dueText: {
    color: '#B45309',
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
    ...Typography.caption,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  detailCard: {
    flex: 1,
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 14,
    padding: SpacingScale.md,
    gap: 2,
  },
  detailLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  detailValue: {
    ...Typography.bodyL,
    fontFamily: 'P700',
    fontSize: 16,
    marginVertical: 2,
  },
  detailSub: {
    ...Typography.caption,
    fontSize: 10,
    color: Palette.neutrals.ash,
  },
  landlordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 14,
    padding: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 8,
  },
  landlordInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  landlordMeta: {
    flex: 1,
    gap: 1,
  },
  landlordTitle: {
    ...Typography.caption,
    fontSize: 10,
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
  },
  landlordName: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  landlordContactSub: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.charcoal,
  },
  messageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.neutrals.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  messageBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
});
