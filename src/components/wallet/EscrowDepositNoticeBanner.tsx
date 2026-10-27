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
  availableCash: _availableCash,
  onDismiss,
  onCalendarPress,
}) => {
  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.iconTitleRow}>
          <View style={styles.iconCircle}>
            <Ionicons name="calendar" size={18} color={Palette.primary.forestGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.badgeText}>INSPECTION NOTICE</Text>
            <Text style={styles.titleText}>Scheduled Property Inspection</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onDismiss}
          style={styles.closeBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Dismiss inspection notice"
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

      {/* Status Notice */}
      <View style={styles.statusBoxCovered}>
        <Ionicons name="information-circle" size={16} color={Palette.primary.forestGreen} />
        <Text style={styles.statusBoxCoveredText}>
          Inspection bookings are tracked directly on your calendar. Direct wallet escrow deposits are not required or supported for this booking.
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.secondaryBtn}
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
