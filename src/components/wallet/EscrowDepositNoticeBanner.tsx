import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
} from '@/constants/theme';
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

export const EscrowDepositNoticeBanner: React.FC<EscrowDepositNoticeBannerProps> = React.memo(
  ({ title, onDismiss, onCalendarPress }) => {
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.iconTitleRow}>
            <View style={styles.iconCircle}>
              <Ionicons name="calendar" size={18} color={Palette.primary.forestGreen} />
            </View>
            <View style={styles.titleCopy}>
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

        {Boolean(title) && (
          <Text style={styles.subtitleText} numberOfLines={2}>
            {title}
          </Text>
        )}

        <View style={styles.statusBoxCovered}>
          <Ionicons
            name="information-circle-outline"
            size={16}
            color={Palette.primary.forestGreen}
          />
          <Text style={styles.statusBoxCoveredText}>
            Inspection bookings are tracked directly on your calendar. Direct wallet escrow deposits are not required or supported for this booking.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.secondaryBtn}
          activeOpacity={0.8}
          onPress={onCalendarPress}
          accessibilityRole="button"
          accessibilityLabel="View in Calendar"
        >
          <Ionicons
            name="calendar-outline"
            size={16}
            color={Palette.primary.forestGreen}
          />
          <Text style={styles.secondaryBtnText}>View in Calendar</Text>
        </TouchableOpacity>
      </View>
    );
  }
);

EscrowDepositNoticeBanner.displayName = 'EscrowDepositNoticeBanner';

const styles = StyleSheet.create({
  container: {
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  titleCopy: {
    flex: 1,
    minWidth: 0,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
    letterSpacing: 0.6,
  },
  titleText: {
    fontSize: 14.5,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  closeBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitleText: {
    fontSize: 12.5,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  statusBoxCovered: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Surface.tint,
    padding: 10,
    borderRadius: Radii.md,
  },
  statusBoxCoveredText: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    flex: 1,
    lineHeight: 16,
  },
  secondaryBtn: {
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
});
