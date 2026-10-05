import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface CategoryFilterChipsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  accountType?: string;
}

const ALL_CATEGORIES: Array<{ code: string; label: string; icon: IconName; roles?: string[] }> = [
  { code: 'all', label: 'All', icon: 'grid-outline' },
  { code: 'prime_access', label: 'Prime Access', icon: 'diamond-outline', roles: ['Tenant', 'Landlord', 'Agent', 'Service Provider'] },
  { code: 'match_alerts', label: 'Match Alerts', icon: 'flash-outline', roles: ['Tenant', 'Landlord', 'Agent'] },
  { code: 'job_plug', label: 'Job Plug', icon: 'hammer-outline', roles: ['Service Provider'] },
  { code: 'legal_docs', label: 'Legal Docs', icon: 'document-text-outline', roles: ['Landlord', 'Agent'] },
  { code: 'listing_boost', label: 'Listing Boost', icon: 'rocket-outline', roles: ['Landlord', 'Agent'] },
  { code: 'boost_profile', label: 'Boost Profile', icon: 'star-outline', roles: ['Agent', 'Service Provider'] },
];

export function CategoryFilterChips({
  selectedCategory,
  onSelectCategory,
  accountType,
}: CategoryFilterChipsProps) {
  const visibleCategories = useMemo(() => {
    if (!accountType) return ALL_CATEGORIES;
    return ALL_CATEGORIES.filter((c) => {
      if (c.code === 'all') return true;
      if (!c.roles) return true;
      return c.roles.includes(accountType);
    });
  }, [accountType]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterRow}
    >
      {visibleCategories.map((chip) => {
        const isActive = selectedCategory === chip.code;
        return (
          <TouchableOpacity
            key={chip.code}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onSelectCategory(chip.code)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={chip.icon}
              size={12}
              color={isActive ? Palette.neutrals.white : Palette.neutrals.ash}
            />
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {chip.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    gap: 6,
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  chipText: {
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  chipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
  },
});
