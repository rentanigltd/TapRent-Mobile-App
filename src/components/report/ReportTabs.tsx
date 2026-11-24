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

interface ReportTabsProps {
  activeTab: 'form' | 'history';
  onTabChange: (tab: 'form' | 'history') => void;
  reportsCount: number;
}

export function ReportTabs({ activeTab, onTabChange, reportsCount }: ReportTabsProps) {
  return (
    <View style={styles.tabBar} accessibilityRole="tablist">
      <TouchableOpacity
        style={[styles.tabButton, activeTab === 'form' && styles.tabButtonActive]}
        onPress={() => onTabChange('form')}
        activeOpacity={0.8}
        accessibilityRole="tab"
        accessibilityLabel="Submit Report"
        accessibilityState={{ selected: activeTab === 'form' }}
      >
        <Ionicons
          name="flag-outline"
          size={16}
          color={activeTab === 'form' ? Palette.neutrals.white : Palette.neutrals.ash}
        />
        <Text style={[styles.tabButtonText, activeTab === 'form' && styles.tabButtonTextActive]}>
          Submit Report
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tabButton, activeTab === 'history' && styles.tabButtonActive]}
        onPress={() => onTabChange('history')}
        activeOpacity={0.8}
        accessibilityRole="tab"
        accessibilityLabel={`My Reports${reportsCount > 0 ? `, ${reportsCount}` : ''}`}
        accessibilityState={{ selected: activeTab === 'history' }}
      >
        <Ionicons
          name="time-outline"
          size={16}
          color={activeTab === 'history' ? Palette.neutrals.white : Palette.neutrals.ash}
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
    backgroundColor: Surface.card,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    gap: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  tabButton: {
    flex: 1,
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 6,
  },
  tabButtonActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  tabButtonText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
  },
  tabButtonTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  countBadge: {
    backgroundColor: Palette.accent.gold,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  countBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
});
