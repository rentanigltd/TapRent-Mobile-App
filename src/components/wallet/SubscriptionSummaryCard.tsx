import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SubscriptionSummaryCardProps {
  activeCount: number;
  totalServicesCount: number;
  accountType?: string;
  activeTab: 'entitlements' | 'catalog';
  onTabChange: (tab: 'entitlements' | 'catalog') => void;
}

export const SubscriptionSummaryCard: React.FC<SubscriptionSummaryCardProps> = React.memo(
  ({
    activeCount,
    totalServicesCount,
    accountType,
    activeTab,
    onTabChange,
  }) => {
    return (
      <View style={styles.summaryCard}>
        <View style={styles.topRow}>
          <View style={styles.titleGroup}>
            <Ionicons
              name="layers-outline"
              size={16}
              color={Palette.primary.forestGreen}
            />
            <Text style={styles.summaryLabel}>Account Services</Text>
          </View>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {accountType ? accountType.toUpperCase() : 'MEMBER'}
            </Text>
          </View>
        </View>

        <View style={styles.metricRow}>
          <Text style={styles.summaryMetric}>
            {activeCount} {activeCount === 1 ? 'Active Service' : 'Active Services'}
          </Text>
          {totalServicesCount > 0 ? (
            <Text style={styles.summarySubmetric}>
              of {totalServicesCount} tracked
            </Text>
          ) : null}
        </View>

        {/* Segmented Tab Switcher */}
        <View style={styles.tabContainer} accessibilityRole="tablist">
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'entitlements' && styles.tabButtonActive,
            ]}
            onPress={() => onTabChange('entitlements')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'entitlements' }}
            accessibilityLabel="My Services"
          >
            <Ionicons
              name="grid-outline"
              size={15}
              color={
                activeTab === 'entitlements'
                  ? Palette.neutrals.white
                  : Palette.neutrals.slate
              }
            />
            <Text
              style={[
                styles.tabText,
                activeTab === 'entitlements' && styles.tabTextActive,
              ]}
              numberOfLines={1}
            >
              My Services
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'catalog' && styles.tabButtonActive,
            ]}
            onPress={() => onTabChange('catalog')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'catalog' }}
            accessibilityLabel="Plans and Pricing"
          >
            <Ionicons
              name="pricetag-outline"
              size={15}
              color={
                activeTab === 'catalog'
                  ? Palette.neutrals.white
                  : Palette.neutrals.slate
              }
            />
            <Text
              style={[
                styles.tabText,
                activeTab === 'catalog' && styles.tabTextActive,
              ]}
              numberOfLines={1}
            >
              Plans & Pricing
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

SubscriptionSummaryCard.displayName = 'SubscriptionSummaryCard';

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  summaryLabel: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  roleBadge: {
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  roleText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 6,
  },
  summaryMetric: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 22,
  },
  summarySubmetric: {
    fontSize: 12.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.md,
    padding: 3,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
    borderRadius: Radii.sm,
  },
  tabButtonActive: {
    backgroundColor: Palette.primary.forestGreen,
  },
  tabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
    fontSize: 12.5,
  },
  tabTextActive: {
    color: Palette.neutrals.white,
  },
});
