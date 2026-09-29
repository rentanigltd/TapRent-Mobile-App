import { BorderRadius, Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SettingsDangerZoneProps {
  onDeleteAccount: () => void;
  isDeleting: boolean;
}

export function SettingsDangerZone({
  onDeleteAccount,
  isDeleting,
}: SettingsDangerZoneProps) {
  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.dangerHeaderTitle}>Danger Zone</Text>
      <View style={styles.dangerCard}>
        <View style={styles.dangerTopRow}>
          <View style={styles.dangerIconBox}>
            <Ionicons name="warning-outline" size={22} color={Palette.semantic.error} />
          </View>
          <View style={styles.dangerTextContainer}>
            <Text style={styles.dangerTitle}>Permanently Delete Account</Text>
            <Text style={styles.dangerSubtitle}>
              This action will immediately erase your profile, property listings, messages, and
              payment records. It cannot be undone.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.deleteButton, isDeleting && styles.deleteButtonDisabled]}
          activeOpacity={0.8}
          onPress={onDeleteAccount}
          disabled={isDeleting}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
          ) : (
            <>
              <Ionicons name="trash-outline" size={18} color={Palette.neutrals.white} />
              <Text style={styles.deleteButtonText}>Delete My Account</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    gap: 8,
  },
  dangerHeaderTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.semantic.error,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: 4,
  },
  dangerCard: {
    backgroundColor: Palette.semantic.errorLight,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: SpacingScale.md,
    gap: SpacingScale.md,
  },
  dangerTopRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  dangerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerTextContainer: {
    flex: 1,
  },
  dangerTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.semantic.error,
  },
  dangerSubtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
    marginTop: 4,
  },
  deleteButton: {
    backgroundColor: Palette.semantic.error,
    borderRadius: BorderRadius.md,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteButtonDisabled: {
    opacity: 0.6,
  },
  deleteButtonText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});
