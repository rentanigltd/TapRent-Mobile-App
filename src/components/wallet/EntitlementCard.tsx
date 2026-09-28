import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { UserEntitlement } from '@/types/billing';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface EntitlementCardProps {
  item: UserEntitlement;
  onSelectService: (serviceCode: string) => void;
}

const SERVICE_ICONS: Record<string, { icon: IconName; color: string; bgColor: string }> = {
  match_alerts: {
    icon: 'flash-outline',
    color: '#0284C7',
    bgColor: '#F0F9FF',
  },
  job_plug: {
    icon: 'hammer-outline',
    color: '#D97706',
    bgColor: '#FFFBEB',
  },
  legal_docs: {
    icon: 'document-text-outline',
    color: '#7C3AED',
    bgColor: '#F5F3FF',
  },
  listing_boost: {
    icon: 'rocket-outline',
    color: '#059669',
    bgColor: '#ECFDF5',
  },
  inspection_fee: {
    icon: 'shield-checkmark-outline',
    color: '#0D9488',
    bgColor: '#F0FDFA',
  },
};

export function EntitlementCard({ item, onSelectService }: EntitlementCardProps) {
  const meta = SERVICE_ICONS[item.service_code] || {
    icon: 'cube-outline' as IconName,
    color: Palette.primary.darkGreen,
    bgColor: '#F3F4F6',
  };

  const getStatusBadge = () => {
    if (item.has_access && item.status !== 'expired' && item.status !== 'inactive') {
      return {
        label: 'Active',
        dotColor: '#10B981',
        textColor: '#047857',
        bgColor: '#ECFDF5',
      };
    }
    if (item.status === 'freemium') {
      return {
        label: 'Freemium',
        dotColor: '#3B82F6',
        textColor: '#1D4ED8',
        bgColor: '#EFF6FF',
      };
    }
    return {
      label: 'Expired',
      dotColor: '#9CA3AF',
      textColor: '#4B5563',
      bgColor: '#F3F4F6',
    };
  };

  const badge = getStatusBadge();

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconBox, { backgroundColor: meta.bgColor }]}>
          <Ionicons name={meta.icon} size={18} color={meta.color} />
        </View>

        <View style={styles.headerTextGroup}>
          <Text style={styles.cardTitle}>{item.service_name}</Text>
          <Text style={styles.cardCode}>{item.service_code}</Text>
        </View>

        <View style={[styles.badge, { backgroundColor: badge.bgColor }]}>
          <View style={[styles.badgeDot, { backgroundColor: badge.dotColor }]} />
          <Text style={[styles.badgeText, { color: badge.textColor }]}>
            {badge.label}
          </Text>
        </View>
      </View>

      {/* Metric Chips with Subtle Icons */}
      <View style={styles.infoRow}>
        {item.days_remaining > 0 ? (
          <View style={styles.metricChip}>
            <Ionicons name="time-outline" size={13} color="#059669" />
            <Text style={styles.metricText}>
              {item.days_remaining} {item.days_remaining === 1 ? 'day' : 'days'} remaining
            </Text>
          </View>
        ) : null}

        {item.units_balance > 0 ? (
          <View style={styles.metricChip}>
            <Ionicons name="layers-outline" size={13} color="#059669" />
            <Text style={styles.metricText}>
              {item.units_balance} {item.units_balance === 1 ? 'unit' : 'units'} left
            </Text>
          </View>
        ) : null}

        {item.freemium_rules?.trial_days ? (
          <View style={styles.metricChipBlue}>
            <Ionicons name="gift-outline" size={13} color="#2563EB" />
            <Text style={styles.metricTextBlue}>
              {item.freemium_rules.trial_days}-day free trial
            </Text>
          </View>
        ) : null}

        {item.freemium_rules?.free_alerts_limit ? (
          <View style={styles.metricChipBlue}>
            <Ionicons name="notifications-outline" size={13} color="#2563EB" />
            <Text style={styles.metricTextBlue}>
              {item.freemium_rules.free_alerts_limit} free alert
            </Text>
          </View>
        ) : null}
      </View>

      {/* Action Row */}
      <TouchableOpacity
        style={styles.actionRow}
        activeOpacity={0.7}
        onPress={() => onSelectService(item.service_code)}
      >
        <Text style={styles.actionText}>
          {item.status === 'active' ? 'Upgrade Plan' : 'Renew Pass'}
        </Text>
        <Ionicons name="arrow-forward" size={13} color={Palette.primary.darkGreen} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextGroup: {
    flex: 1,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 14,
  },
  cardCode: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metricText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: '#065F46',
    fontSize: 11,
  },
  metricChipBlue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metricTextBlue: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: '#1E40AF',
    fontSize: 11,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
});
