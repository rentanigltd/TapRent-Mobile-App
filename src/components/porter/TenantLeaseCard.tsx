import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { PorterLeaseSummary } from '@/types/porter';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface TenantLeaseCardProps {
  summary: PorterLeaseSummary;
  pendingAppsCount: number;
}

export function TenantLeaseCard({ summary, pendingAppsCount }: TenantLeaseCardProps) {
  const router = useRouter();
  const { toast, modal } = useToast();

  const [invitation, setInvitation] = useState<{
    id: string;
    landlordName: string;
    propertyTitle: string;
    unitNumber: string;
    rentAmount: string;
    leasePeriod: string;
    status: 'pending' | 'accepted' | 'declined';
  } | null>({
    id: 'inv-101',
    landlordName: 'Chief Babatunde Alabi',
    propertyTitle: 'Luxury 3-Bedroom Flat, Lekki Phase 1',
    unitNumber: 'Unit 4B',
    rentAmount: '₦2,500,000 / year',
    leasePeriod: '01 Nov 2026 – 31 Oct 2027',
    status: 'pending',
  });

  const isLeaseActive = summary.hasActiveLease || invitation?.status === 'accepted';

  if (!isLeaseActive) {
    return (
      <View style={{ gap: SpacingScale.md }}>
        {/* Landlord Tenancy Invitation Banner */}
        {invitation && invitation.status === 'pending' && (
          <View style={styles.invitationCard}>
            <View style={styles.invitationHeader}>
              <View style={styles.inviteIconCircle}>
                <Ionicons name="mail-unread" size={20} color={Palette.primary.darkGreen} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.invitationTitle}>Landlord Tenancy Invitation</Text>
                <Text style={styles.invitationSub}>From {invitation.landlordName}</Text>
              </View>
              <View style={styles.invitationBadge}>
                <Text style={styles.invitationBadgeText}>New</Text>
              </View>
            </View>

            <View style={styles.inviteDetailsBox}>
              <View style={styles.inviteDetailRow}>
                <Text style={styles.inviteDetailLabel}>Property & Unit:</Text>
                <Text style={styles.inviteDetailVal}>
                  {invitation.propertyTitle} ({invitation.unitNumber})
                </Text>
              </View>
              <View style={styles.inviteDetailRow}>
                <Text style={styles.inviteDetailLabel}>Agreed Rent:</Text>
                <Text style={[styles.inviteDetailVal, { color: Palette.primary.darkGreen, fontFamily: 'P700' }]}>
                  {invitation.rentAmount}
                </Text>
              </View>
              <View style={styles.inviteDetailRow}>
                <Text style={styles.inviteDetailLabel}>Lease Duration:</Text>
                <Text style={styles.inviteDetailVal}>{invitation.leasePeriod}</Text>
              </View>
            </View>

            <View style={styles.inviteActionsRow}>
              <TouchableOpacity
                style={styles.declineBtn}
                activeOpacity={0.8}
                onPress={() => {
                  setInvitation((prev) => (prev ? { ...prev, status: 'declined' } : null));
                  toast.info('Invitation declined');
                }}
              >
                <Text style={styles.declineBtnText}>Decline</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.acceptBtn}
                activeOpacity={0.85}
                onPress={() => {
                  setInvitation((prev) => (prev ? { ...prev, status: 'accepted' } : null));
                  modal.success({
                    title: 'Lease Accepted!',
                    message: `You have accepted the lease for ${invitation.unitNumber} at ${invitation.propertyTitle}. Welcome to your new home!`,
                  });
                }}
              >
                <Ionicons name="checkmark-circle" size={16} color={Palette.neutrals.white} style={{ marginRight: 4 }} />
                <Text style={styles.acceptBtnText}>Accept Invitation</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.emptyCard}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="home-outline" size={32} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Active Lease</Text>
          <Text style={styles.emptySubtitle}>
            You do not have an active tenancy registered on Renta right now.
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

  const days = summary.daysRemaining ?? 0;
  const isExpiringSoon = days <= 60 && days > 0;
  const isExpired = days <= 0;

  const countdownColor = isExpired
    ? Palette.semantic.error
    : isExpiringSoon
    ? '#D97706' // Warm Amber
    : Palette.primary.darkGreen;

  const countdownBg = isExpired
    ? '#FEF2F2'
    : isExpiringSoon
    ? '#FFFBEB'
    : Palette.primary.paleGreen;

  const handleMessageLandlord = () => {
    if (summary.landlordId) {
      router.push({
        pathname: '/(app)/message/details',
        params: {
          recipientId: summary.landlordId,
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
                summary.paymentStatus === 'Paid'
                  ? styles.paidTag
                  : summary.paymentStatus === 'Due Soon'
                  ? styles.dueTag
                  : styles.overdueTag,
              ]}
            >
              <Text
                style={[
                  styles.statusTagText,
                  summary.paymentStatus === 'Paid'
                    ? styles.paidText
                    : summary.paymentStatus === 'Due Soon'
                    ? styles.dueText
                    : styles.overdueText,
                ]}
              >
                {summary.paymentStatus}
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

      {/* Lease Countdown & Financials */}
      <View style={styles.detailsGrid}>
        <View style={[styles.detailCard, { backgroundColor: countdownBg }]}>
          <Text style={styles.detailLabel}>Lease Expiry</Text>
          <Text style={[styles.detailValue, { color: countdownColor }]}>
            {isExpired ? 'Expired' : `${days} Days Left`}
          </Text>
          <Text style={styles.detailSub}>
            Ends {summary.endDate ? new Date(summary.endDate).toLocaleDateString() : 'N/A'}
          </Text>
        </View>

        <View style={styles.detailCard}>
          <Text style={styles.detailLabel}>Rent Schedule</Text>
          <Text style={[styles.detailValue, { color: Palette.neutrals.ink }]}>
            {summary.rentAmount}
          </Text>
          <Text style={styles.detailSub}>{summary.paymentFrequency} billing</Text>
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
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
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
  },
  landlordInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  invitationCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    shadowColor: Palette.primary.darkGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  invitationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  inviteIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  invitationTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  invitationSub: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  invitationBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  invitationBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#15803D',
    fontSize: 10,
  },
  inviteDetailsBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    gap: 6,
    marginBottom: 14,
  },
  inviteDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inviteDetailLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  inviteDetailVal: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  inviteActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  declineBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  acceptBtn: {
    flex: 2,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
