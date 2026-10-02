import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

interface SettingsPreferencesSectionProps {
  pushEnabled: boolean;
  onTogglePush: (val: boolean) => void;
  emailUpdatesEnabled: boolean;
  onToggleEmailUpdates: (val: boolean) => void;
  listingAlertsEnabled: boolean;
  onToggleListingAlerts: (val: boolean) => void;
}

export function SettingsPreferencesSection({
  pushEnabled,
  onTogglePush,
  emailUpdatesEnabled,
  onToggleEmailUpdates,
  listingAlertsEnabled,
  onToggleListingAlerts,
}: SettingsPreferencesSectionProps) {
  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionHeaderTitle}>Notifications & Alerts</Text>
      <View style={styles.cardGroup}>
        {/* Push Notifications */}
        <View style={styles.menuRow}>
          <View style={styles.iconBox}>
            <Ionicons name="notifications-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Push Notifications</Text>
            <Text style={styles.menuRowSubtitle}>New messages, requests, bookings & updates</Text>
          </View>
          <Switch
            value={pushEnabled}
            onValueChange={onTogglePush}
            trackColor={{
              false: Palette.neutrals.mist,
              true: Palette.primary.forestGreen,
            }}
            thumbColor={Palette.neutrals.white}
          />
        </View>

        <View style={styles.rowDivider} />

        {/* Email Updates */}
        <View style={styles.menuRow}>
          <View style={styles.iconBox}>
            <Ionicons name="mail-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Email Notifications</Text>
            <Text style={styles.menuRowSubtitle}>Receipts, activity updates, & billing invoices</Text>
          </View>
          <Switch
            value={emailUpdatesEnabled}
            onValueChange={onToggleEmailUpdates}
            trackColor={{
              false: Palette.neutrals.mist,
              true: Palette.primary.forestGreen,
            }}
            thumbColor={Palette.neutrals.white}
          />
        </View>

        <View style={styles.rowDivider} />

        {/* Real-Time Activity Alerts */}
        <View style={styles.menuRow}>
          <View style={styles.iconBox}>
            <Ionicons name="pricetags-outline" size={20} color={Palette.primary.forestGreen} />
          </View>
          <View style={styles.menuRowTextContainer}>
            <Text style={styles.menuRowTitle}>Activity & Match Alerts</Text>
            <Text style={styles.menuRowSubtitle}>Real-time matches, lead alerts, & reminders</Text>
          </View>
          <Switch
            value={listingAlertsEnabled}
            onValueChange={onToggleListingAlerts}
            trackColor={{
              false: Palette.neutrals.mist,
              true: Palette.primary.forestGreen,
            }}
            thumbColor={Palette.neutrals.white}
          />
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
});
