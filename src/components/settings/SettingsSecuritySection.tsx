import { BorderRadius, Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SettingsSecuritySectionProps {
  onChangePassword: () => void;
  isSendingPasswordReset: boolean;
  onChangePhoneNumber?: () => void;
  onSecurityQuestion?: () => void;
  hasSecurityQuestion?: boolean;
  securityQuestion?: string;
  twoFactorEnabled?: boolean;
  onToggleTwoFactor?: (val: boolean) => void;
}

export function SettingsSecuritySection({
  onChangePassword,
  isSendingPasswordReset,
  onChangePhoneNumber,
  onSecurityQuestion,
  hasSecurityQuestion = false,
  securityQuestion,
  twoFactorEnabled = true,
  onToggleTwoFactor,
}: SettingsSecuritySectionProps) {
  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionHeaderTitle}>Security & Credentials</Text>
      <View style={styles.cardGroup}>
        {/* Change Password */}
        <TouchableOpacity
          style={styles.menuRow}
          activeOpacity={0.7}
          onPress={onChangePassword}
          disabled={isSendingPasswordReset}
        >
          <View style={styles.iconBox}>
            <Ionicons name="lock-closed-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Change Password</Text>
            <Text style={styles.menuRowSubtitle}>Update your account login password</Text>
          </View>
          {isSendingPasswordReset ? (
            <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
          ) : (
            <Ionicons name="chevron-forward" size={20} color={Palette.neutrals.silver} />
          )}
        </TouchableOpacity>

        <View style={styles.rowDivider} />

        {/* Change Phone Number */}
        <TouchableOpacity
          style={styles.menuRow}
          activeOpacity={0.7}
          onPress={onChangePhoneNumber}
        >
          <View style={styles.iconBox}>
            <Ionicons name="call-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Change Phone Number</Text>
            <Text style={styles.menuRowSubtitle}>Update your verified contact number</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Palette.neutrals.silver} />
        </TouchableOpacity>

        <View style={styles.rowDivider} />

        {/* Security Question & Answer */}
        <TouchableOpacity
          style={styles.menuRow}
          activeOpacity={0.7}
          onPress={onSecurityQuestion}
        >
          <View style={styles.iconBox}>
            <Ionicons name="help-circle-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Security Question & Answer</Text>
            <Text style={styles.menuRowSubtitle} numberOfLines={1}>
              {hasSecurityQuestion && securityQuestion
                ? securityQuestion
                : 'Set a secret Q&A to verify account ownership'}
            </Text>
          </View>
          <View style={hasSecurityQuestion ? styles.statusBadgeGreen : styles.statusBadgeAmber}>
            <Text style={hasSecurityQuestion ? styles.statusBadgeGreenText : styles.statusBadgeAmberText}>
              {hasSecurityQuestion ? 'Configured' : 'Not Set'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Palette.neutrals.silver} />
        </TouchableOpacity>

        <View style={styles.rowDivider} />

        {/* Two-Factor Authentication */}
        <View style={styles.menuRow}>
          <View style={styles.iconBox}>
            <Ionicons name="shield-checkmark-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Two-Factor Authentication (2FA)</Text>
            <Text style={styles.menuRowSubtitle}>Require password verification for sensitive actions</Text>
          </View>
          <View style={styles.statusBadgeGreen}>
            <Text style={styles.statusBadgeGreenText}>Active</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    gap: 8,
  },
  sectionHeaderTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: 4,
  },
  cardGroup: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    overflow: 'hidden',
    shadowColor: Palette.neutrals.ink,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 14,
    gap: SpacingScale.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRowTextContainer: {
    flex: 1,
  },
  menuRowTitle: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  menuRowSubtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: Palette.neutrals.mist,
    marginLeft: 56,
  },
  statusBadgeGreen: {
    backgroundColor: Palette.semantic.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusBadgeGreenText: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.semantic.successGreen,
  },
  statusBadgeAmber: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusBadgeAmberText: {
    fontFamily: 'P600',
    fontSize: 11,
    color: '#B45309',
  },
});
