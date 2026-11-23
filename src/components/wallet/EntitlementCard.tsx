import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { UserEntitlement } from '@/types/billing';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface EntitlementCardProps {
  item: UserEntitlement;
  onSelectService: (serviceCode: string) => void;
}

const SERVICE_META: Record<
  string,
  { icon: IconName; label: string }
> = {
  prime_access: {
    icon: 'diamond-outline',
    label: 'Prime Membership',
  },
  match_alerts: {
    icon: 'notifications-outline',
    label: 'Property Match Alerts',
  },
  job_plug: {
    icon: 'briefcase-outline',
    label: 'Service Job Access',
  },
  legal_docs: {
    icon: 'document-text-outline',
    label: 'Legal Document Credits',
  },
  listing_boost: {
    icon: 'rocket-outline',
    label: 'Listing Promotion',
  },
  boost_profile: {
    icon: 'star-outline',
    label: 'Directory Profile Boost',
  },
  inspection_fee: {
    icon: 'shield-checkmark-outline',
    label: 'Inspection Escrow Service',
  },
};

export function formatEntitlementServiceLabel(serviceCode?: string): string {
  if (!serviceCode) return 'Platform Service';
  const normalized = serviceCode.toLowerCase().trim();
  return SERVICE_META[normalized]?.label || 'Platform Service';
}

export const EntitlementCard: React.FC<EntitlementCardProps> = React.memo(
  ({ item, onSelectService }) => {
    const normalizedCode = (item.service_code || '').toLowerCase().trim();
    const meta = SERVICE_META[normalizedCode] || {
      icon: 'cube-outline' as IconName,
      label: 'Platform Service',
    };

    const getStatusBadge = () => {
      if (
        item.has_access &&
        item.status !== 'expired' &&
        item.status !== 'inactive'
      ) {
        return {
          label: 'Active',
          dotColor: Palette.primary.forestGreen,
          textColor: Palette.primary.forestGreen,
          bgColor: Surface.tint,
        };
      }
      if (item.status === 'freemium') {
        return {
          label: 'Freemium',
          dotColor: Palette.semantic.brandBlue,
          textColor: '#1D4ED8',
          bgColor: '#EFF6FF',
        };
      }
      return {
        label: item.status === 'inactive' ? 'Inactive' : 'Expired',
        dotColor: Palette.neutrals.ash,
        textColor: Palette.neutrals.slate,
        bgColor: Surface.subtle,
      };
    };

    const badge = getStatusBadge();
    const actionLabel = item.status === 'active' ? 'Upgrade Plan' : 'View Plans';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconBox}>
            <Ionicons
              name={meta.icon}
              size={18}
              color={Palette.primary.forestGreen}
            />
          </View>

          <View style={styles.headerTextGroup}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.service_name || meta.label}
            </Text>
            <Text style={styles.cardSubtitle} numberOfLines={1}>
              {meta.label}
            </Text>
          </View>

          <View style={[styles.badge, { backgroundColor: badge.bgColor }]}>
            <View style={[styles.badgeDot, { backgroundColor: badge.dotColor }]} />
            <Text style={[styles.badgeText, { color: badge.textColor }]}>
              {badge.label}
            </Text>
          </View>
        </View>

        {/* Metric Chips */}
        <View style={styles.infoRow}>
          {item.days_remaining > 0 ? (
            <View style={styles.metricChip}>
              <Ionicons
                name="time-outline"
                size={13}
                color={Palette.primary.forestGreen}
              />
              <Text style={styles.metricText}>
                {item.days_remaining}{' '}
                {item.days_remaining === 1 ? 'day' : 'days'} remaining
              </Text>
            </View>
          ) : null}

          {item.units_balance > 0 ? (
            <View style={styles.metricChip}>
              <Ionicons
                name="layers-outline"
                size={13}
                color={Palette.primary.forestGreen}
              />
              <Text style={styles.metricText}>
                {item.units_balance}{' '}
                {item.units_balance === 1 ? 'credit' : 'credits'} remaining
              </Text>
            </View>
          ) : null}

          {item.freemium_rules?.trial_days ? (
            <View style={styles.metricChipNeutral}>
              <Ionicons
                name="gift-outline"
                size={13}
                color={Palette.neutrals.charcoal}
              />
              <Text style={styles.metricTextNeutral}>
                {item.freemium_rules.trial_days}-day free trial
              </Text>
            </View>
          ) : null}

          {item.freemium_rules?.free_alerts_limit ? (
            <View style={styles.metricChipNeutral}>
              <Ionicons
                name="notifications-outline"
                size={13}
                color={Palette.neutrals.charcoal}
              />
              <Text style={styles.metricTextNeutral}>
                {item.freemium_rules.free_alerts_limit} free{' '}
                {item.freemium_rules.free_alerts_limit === 1 ? 'alert' : 'alerts'}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Action Row */}
        <TouchableOpacity
          style={styles.actionRow}
          activeOpacity={0.75}
          onPress={() => onSelectService(item.service_code)}
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel} for ${item.service_name || meta.label}`}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
          <Ionicons
            name="arrow-forward"
            size={15}
            color={Palette.primary.forestGreen}
          />
        </TouchableOpacity>
      </View>
    );
  }
);

EntitlementCard.displayName = 'EntitlementCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 14.5,
  },
  cardSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    marginTop: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11.5,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  metricText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.primary.forestGreen,
    fontSize: 11.5,
  },
  metricChipNeutral: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Surface.subtle,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  metricTextNeutral: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    fontSize: 11.5,
  },
  actionRow: {
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  actionText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
    fontSize: 13,
  },
});
