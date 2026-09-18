import { Palette, SpacingScale } from '@/constants/theme';
import { ApplicationItem } from '@/hooks/useTenantInvitations';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TenantApplicationCardProps {
  app: ApplicationItem;
  onUpdateStatus: (id: string, status: 'Approved' | 'Declined') => void;
}

export function TenantApplicationCard({ app, onUpdateStatus }: TenantApplicationCardProps) {
  return (
    <View style={styles.appCard}>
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
          ]}
        >
          <Text
            style={[
              styles.statusText,
              app.status === 'Approved' && { color: Palette.semantic.successGreen },
              app.status === 'Declined' && { color: Palette.semantic.error },
              app.status === 'Verified' && { color: Palette.primary.darkGreen },
              app.status === 'Pending' && { color: Palette.semantic.warning },
            ]}
          >
            {app.status}
          </Text>
        </View>
      </View>

      <View style={styles.appDivider} />

      <View style={styles.propertyInfoRow}>
        <Ionicons name="home-outline" size={16} color={Palette.neutrals.ash} />
        <Text style={styles.propertyText}>{app.property}</Text>
      </View>

      {app.status !== 'Approved' && app.status !== 'Declined' && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.approveBtn}
            onPress={() => onUpdateStatus(app.id, 'Approved')}
          >
            <Ionicons name="checkmark-circle-outline" size={16} color={Palette.neutrals.white} />
            <Text style={styles.approveBtnText}>Approve Lease</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.declineBtn}
            onPress={() => onUpdateStatus(app.id, 'Declined')}
          >
            <Text style={styles.declineBtnText}>Decline</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  appCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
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
    borderRadius: 20,
    backgroundColor: Palette.primary.paleGreen,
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
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontFamily: 'P700',
    fontSize: 11,
  },
  appDivider: {
    height: 1,
    backgroundColor: Palette.neutrals.mist,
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
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  approveBtn: {
    flex: 2,
    backgroundColor: Palette.primary.darkGreen,
    height: 40,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  approveBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  declineBtn: {
    flex: 1,
    backgroundColor: Palette.neutrals.mist,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
});
