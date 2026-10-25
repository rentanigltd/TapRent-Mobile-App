import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface EscrowDepositNoticeBannerProps {
  title?: string;
  amount?: string | number;
  bookingId?: string;
  availableCash: number | null;
  onDismiss: () => void;
  onTopUpPress: () => void;
  onCalendarPress: () => void;
}

export const EscrowDepositNoticeBanner: React.FC<EscrowDepositNoticeBannerProps> = ({
  title,
  amount = 5000,
  availableCash,
  onDismiss,
  onTopUpPress,
  onCalendarPress,
}) => {
  const numericAmount = typeof amount === 'number' ? amount : Number(amount) || 5000;
  const currentCash = availableCash ?? 0;
  const isCovered = availableCash !== null && currentCash >= numericAmount;
  const shortfall = Math.max(0, numericAmount - currentCash);

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.iconTitleRow}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-closed" size={18} color={Palette.primary.forestGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.badgeText}>INSPECTION ESCROW</Text>
            <Text style={styles.titleText}>Deposit Inspection Fee</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onDismiss}
          style={styles.closeBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Dismiss escrow notice"
        >
          <Ionicons name="close" size={18} color={Palette.neutrals.slate} />
        </TouchableOpacity>
      </View>

      {/* Appointment Subtitle if provided */}
      {Boolean(title) && (
        <Text style={styles.subtitleText} numberOfLines={2}>
          {title}
        </Text>
      )}

      {/* Escrow Protection Guarantee Pill */}
      <View style={styles.protectionPill}>
        <Ionicons name="shield-checkmark" size={15} color="#059669" />
        <Text style={styles.protectionPillText}>
          ₦{numericAmount.toLocaleString()} Escrow Fee • 100% Protected
        </Text>
      </View>

      {/* Balance Assessment Status */}
      {isCovered ? (
        <View style={styles.statusBoxCovered}>
          <Ionicons name="checkmark-circle" size={16} color="#059669" />
          <Text style={styles.statusBoxCoveredText}>
            Your available balance (₦{currentCash.toLocaleString()}) covers this fee.
            Inspection slot is reserved.
          </Text>
        </View>
      ) : (
        <View style={styles.statusBoxShortfall}>
          <Ionicons name="alert-circle" size={16} color="#D97706" />
          <Text style={styles.statusBoxShortfallText}>
            Available balance: ₦{currentCash.toLocaleString()}. Top up ₦
            {shortfall.toLocaleString()} to complete escrow funding.
          </Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        {!isCovered && (
          <TouchableOpacity
            style={styles.primaryBtn}
            activeOpacity={0.85}
            onPress={onTopUpPress}
          >
            <Ionicons name="add-circle-outline" size={16} color={Palette.neutrals.white} />
            <Text style={styles.primaryBtnText}>Top-Up Wallet</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.secondaryBtn, isCovered && styles.secondaryBtnFull]}
          activeOpacity={0.8}
          onPress={onCalendarPress}
        >
          <Ionicons name="calendar-outline" size={16} color={Palette.primary.darkGreen} />
          <Text style={styles.secondaryBtnText}>View in Calendar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
    letterSpacing: 0.5,
  },
  titleText: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  subtitleText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  protectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  protectionPillText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: '#065F46',
  },
  statusBoxCovered: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: 10,
    borderRadius: 10,
  },
  statusBoxCoveredText: {
    fontSize: 11,
    fontFamily: 'P500',
    color: '#065F46',
    flex: 1,
    lineHeight: 16,
  },
  statusBoxShortfall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.semantic.warningLight,
    borderWidth: 1,
    borderColor: Palette.semantic.warningBorder,
    padding: 10,
    borderRadius: 10,
  },
  statusBoxShortfallText: {
    fontSize: 11,
    fontFamily: 'P500',
    color: '#92400E',
    flex: 1,
    lineHeight: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  primaryBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  secondaryBtnFull: {
    flex: 1,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
});
