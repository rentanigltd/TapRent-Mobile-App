import { Palette, Radii, SpacingScale, Surface, TouchTarget } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TenantInviteFormCardProps {
  onNavigateToAssignTenant?: () => void;
}

export function TenantInviteFormCard({
  onNavigateToAssignTenant,
}: TenantInviteFormCardProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.headerRow}>
        <View style={styles.iconBadge}>
          <Ionicons name="person-add-outline" size={20} color={Palette.primary.darkGreen} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Tenant Onboarding</Text>
          <Text style={styles.sectionSub}>
            Onboard prospective tenants using verified platform workflows.
          </Text>
        </View>
      </View>

      {/* Supported Workflow 1: Direct Property Assignment */}
      <View style={styles.optionBox}>
        <View style={styles.optionHeader}>
          <Ionicons name="checkmark-circle" size={16} color={Palette.semantic.successGreen} />
          <Text style={styles.optionTitle}>Direct Property Assignment</Text>
        </View>
        <Text style={styles.optionDescription}>
          Directly link an existing or offline tenant to one of your listed properties using their registered phone number or email address.
        </Text>
        {onNavigateToAssignTenant && (
          <TouchableOpacity
            style={styles.assignBtn}
            activeOpacity={0.85}
            onPress={onNavigateToAssignTenant}
            accessibilityRole="button"
            accessibilityLabel="Assign Tenant to Property"
          >
            <Ionicons name="key-outline" size={16} color={Palette.neutrals.white} />
            <Text style={styles.assignBtnText}>Assign Tenant to Property</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Supported Workflow 2: Listing Applications */}
      <View style={styles.optionBox}>
        <View style={styles.optionHeader}>
          <Ionicons name="document-text-outline" size={16} color={Palette.primary.darkGreen} />
          <Text style={styles.optionTitle}>Listing Applications</Text>
        </View>
        <Text style={styles.optionDescription}>
          Prospective tenants can apply directly from your active property listings. Submitted applications will automatically appear below for your review, acceptance, or rejection.
        </Text>
      </View>

      {/* Notice on External Invitation Links */}
      <View style={styles.noticeBox}>
        <Ionicons name="information-circle-outline" size={16} color={Palette.semantic.warning} />
        <Text style={styles.noticeText}>
          Direct link invitation token generation is currently unavailable. Please onboard tenants via Direct Property Assignment above or direct them to apply on your listing page.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  sectionSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
    marginTop: 2,
  },
  optionBox: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionTitle: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  optionDescription: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  assignBtn: {
    backgroundColor: Palette.primary.darkGreen,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  assignBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  noticeBox: {
    backgroundColor: Palette.semantic.warningBg,
    borderRadius: Radii.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderWidth: 1,
    borderColor: Palette.semantic.warningBorder,
  },
  noticeText: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.semantic.warning,
    lineHeight: 17,
  },
});
