import { Palette, SpacingScale, Typography } from '@/constants/theme';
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

export function SubscriptionSummaryCard({
  activeCount,
  totalServicesCount,
  accountType,
  activeTab,
  onTabChange,
}: SubscriptionSummaryCardProps) {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.topRow}>
        <View style={styles.titleGroup}>
          <Ionicons
            name="layers-outline"
            size={16}
            color={Palette.primary.darkGreen}
            style={styles.labelIcon}
          />
          <Text style={styles.summaryLabel}>Account Services</Text>
        </View>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {accountType ? accountType.toUpperCase() : 'MEMBER'}
          </Text>
        </View>
      </View>

      <Text style={styles.summaryMetric}>
        {activeCount} {activeCount === 1 ? 'Active Service' : 'Active Services'}
      </Text>

      {/* Segmented Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'entitlements' && styles.tabButtonActive]}
          onPress={() => onTabChange('entitlements')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="grid-outline"
            size={14}
            color={
              activeTab === 'entitlements'
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'entitlements' && styles.tabTextActive,
            ]}
          >
            My Services ({totalServicesCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'catalog' && styles.tabButtonActive]}
          onPress={() => onTabChange('catalog')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="pricetag-outline"
            size={14}
            color={
              activeTab === 'catalog'
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'catalog' && styles.tabTextActive,
            ]}
          >
            Plans & Pricing
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  labelIcon: {
    marginTop: 1,
  },
  summaryLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  roleBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  roleText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  summaryMetric: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 22,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  tabText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  tabTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P600',
  },
});
