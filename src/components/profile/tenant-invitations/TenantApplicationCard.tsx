import { Palette, Radii, SpacingScale, Surface, TouchTarget } from '@/constants/theme';
import { ApplicationItem } from '@/hooks/useTenantInvitations';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TenantApplicationCardProps {
  app: ApplicationItem;
  onReviewApplication?: (id: string) => void;
  onUpdateStatus?: (id: string, status: 'Approved' | 'Declined') => void;
}

export function TenantApplicationCard({
  app,
  onReviewApplication,
  onUpdateStatus,
}: TenantApplicationCardProps) {
  const handleOpenDetail = () => {
    if (onReviewApplication) {
      onReviewApplication(app.id);
    } else if (onUpdateStatus) {
      onUpdateStatus(app.id, 'Approved');
    }
  };

  return (
    <TouchableOpacity
      style={styles.appCard}
      activeOpacity={0.85}
      onPress={handleOpenDetail}
      accessibilityRole="button"
      accessibilityLabel={`Review application from ${app.name}`}
    >
      <View style={styles.appHeader}>
        <View style={styles.appAvatarBox}>
          <Ionicons name="person" size={20} color={Palette.primary.darkGreen} />
        </View>

        <View style={styles.appMeta}>
          <Text style={styles.appName}>{app.name}</Text>
          <Text style={styles.appPhone}>{app.phone}</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            app.status === 'Approved' && { backgroundColor: Palette.semantic.successBg },
            app.status === 'Declined' && { backgroundColor: Palette.semantic.errorBg },
            app.status === 'Verified' && { backgroundColor: Palette.primary.paleGreen },
            app.status === 'Pending' && { backgroundColor: Palette.semantic.warningBg },
            app.status === 'Withdrawn' && { backgroundColor: Palette.neutrals.mist },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              app.status === 'Approved' && { color: Palette.semantic.successGreen },
              app.status === 'Declined' && { color: Palette.semantic.error },
              app.status === 'Verified' && { color: Palette.primary.darkGreen },
              app.status === 'Pending' && { color: Palette.semantic.warning },
              app.status === 'Withdrawn' && { color: Palette.neutrals.ash },
            ]}
          >
            {app.status}
          </Text>
        </View>
      </View>

      <View style={styles.appDivider} />

      <View style={styles.propertyInfoRow}>
        <Ionicons name="home-outline" size={16} color={Palette.neutrals.ash} />
        <Text style={styles.propertyText} numberOfLines={1}>
          {app.property}
        </Text>
        <Text style={styles.dateText}>{app.date}</Text>
      </View>

      {/* Unmistakable Asking Rent vs Offered Rent Preview */}
      <View style={styles.offerSummaryBox}>
        <View style={styles.offerColumns}>
          <View style={styles.offerCol}>
            <Text style={styles.offerLabel}>Property asking rent</Text>
            <Text
              style={[
                styles.offerAskingValue,
                !app.hasAskingRent && styles.offerNeutralValue,
              ]}
            >
              {app.askingRentDisplay}
            </Text>
          </View>

          <View style={styles.offerColDivider} />

          <View style={styles.offerCol}>
            <Text style={styles.offerLabel}>Applicant&apos;s offer</Text>
            <Text
              style={[
                styles.offerProposedValue,
                app.comparisonStatus === 'below_asking' && { color: Palette.semantic.warning },
                !app.hasOfferedRent && styles.offerNeutralValue,
              ]}
            >
              {app.offeredRentDisplay}
            </Text>
          </View>
        </View>

        <View style={styles.termsMetaRow}>
          <View style={styles.termChip}>
            <Ionicons name="calendar-outline" size={12} color={Palette.neutrals.ash} />
            <Text style={styles.termChipText}>
              Move-in: {app.proposedMoveInDisplay}
            </Text>
          </View>
          <View style={styles.termChip}>
            <Ionicons name="time-outline" size={12} color={Palette.neutrals.ash} />
            <Text style={styles.termChipText}>
              Duration: {app.leaseDurationDisplay}
            </Text>
          </View>
        </View>
      </View>

      {/* Mandatory Decision Gate CTA: Always opens detail modal before any decision */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[
            styles.reviewBtn,
            !app.isActionable && styles.reviewBtnSecondary,
          ]}
          activeOpacity={0.85}
          onPress={handleOpenDetail}
        >
          <Ionicons
            name={app.isActionable ? 'eye-outline' : 'document-text-outline'}
            size={16}
            color={
              app.isActionable
                ? Palette.neutrals.white
                : Palette.primary.darkGreen
            }
          />
          <Text
            style={[
              styles.reviewBtnText,
              !app.isActionable && styles.reviewBtnTextSecondary,
            ]}
          >
            {app.isActionable
              ? 'Review Offer & Decide'
              : 'View Application Details'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  appCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  appAvatarBox: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appMeta: {
    flex: 1,
  },
  appName: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  appPhone: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
  },
  statusText: {
    fontFamily: 'P700',
    fontSize: 12,
  },
  appDivider: {
    height: 1,
    backgroundColor: Surface.hairline,
  },
  propertyInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  propertyText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
    flex: 1,
  },
  dateText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  offerSummaryBox: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: 10,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
  },
  offerColumns: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  offerCol: {
    flex: 1,
    gap: 2,
  },
  offerColDivider: {
    width: 1,
    height: 28,
    backgroundColor: Surface.hairline,
    marginHorizontal: 10,
  },
  offerLabel: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  offerAskingValue: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  offerProposedValue: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  offerNeutralValue: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  termsMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    gap: 8,
  },
  termChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  termChipText: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  reviewBtn: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reviewBtnSecondary: {
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  reviewBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  reviewBtnTextSecondary: {
    color: Palette.primary.darkGreen,
  },
});
