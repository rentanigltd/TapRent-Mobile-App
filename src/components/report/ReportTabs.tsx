import { BorderRadius, Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ReportTabsProps {
  activeTab: 'form' | 'history';
  onTabChange: (tab: 'form' | 'history') => void;
  reportsCount: number;
}

export function ReportTabs({ activeTab, onTabChange, reportsCount }: ReportTabsProps) {
  return (
    <View style={styles.tabBar}>
      <TouchableOpacity
        style={[styles.tabButton, activeTab === 'form' && styles.tabButtonActive]}
        onPress={() => onTabChange('form')}
        activeOpacity={0.8}
      >
        <Ionicons
          name="flag-outline"
          size={16}
          color={activeTab === 'form' ? Palette.primary.darkGreen : Palette.neutrals.ash}
        />
        <Text style={[styles.tabButtonText, activeTab === 'form' && styles.tabButtonTextActive]}>
          Submit Report
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tabButton, activeTab === 'history' && styles.tabButtonActive]}
        onPress={() => onTabChange('history')}
        activeOpacity={0.8}
      >
        <Ionicons
          name="time-outline"
          size={16}
          color={activeTab === 'history' ? Palette.primary.darkGreen : Palette.neutrals.ash}
        />
        <Text style={[styles.tabButtonText, activeTab === 'history' && styles.tabButtonTextActive]}>
          My Reports
        </Text>
        {reportsCount > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{reportsCount}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    gap: SpacingScale.sm,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    gap: 6,
  },
  tabButtonActive: {
    backgroundColor: Palette.neutrals.offWhite,
  },
  tabButtonText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.mist,
  },
  tabButtonTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  countBadge: {
    backgroundColor: Palette.accent.gold,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  countBadgeText: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.neutrals.ink,
  },
});
