import { Palette, Radii, Surface, TouchTarget } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface CategoryFilterChipsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  accountType?: string;
}

const ALL_CATEGORIES: Array<{
  code: string;
  label: string;
  icon: IconName;
  roles?: string[];
}> = [
  { code: 'all', label: 'All', icon: 'grid-outline' },
  {
    code: 'prime_access',
    label: 'Prime Access',
    icon: 'diamond-outline',
    roles: ['Tenant', 'Landlord', 'Agent', 'Service Provider'],
  },
  {
    code: 'match_alerts',
    label: 'Match Alerts',
    icon: 'flash-outline',
    roles: ['Tenant', 'Landlord', 'Agent'],
  },
  {
    code: 'job_plug',
    label: 'Job Plug',
    icon: 'hammer-outline',
    roles: ['Service Provider'],
  },
  {
    code: 'legal_docs',
    label: 'Legal Docs',
    icon: 'document-text-outline',
    roles: ['Landlord', 'Agent'],
  },
  {
    code: 'listing_boost',
    label: 'Listing Boost',
    icon: 'rocket-outline',
    roles: ['Landlord', 'Agent'],
  },
  {
    code: 'boost_profile',
    label: 'Boost Profile',
    icon: 'star-outline',
    roles: ['Agent', 'Service Provider'],
  },
];

export const CategoryFilterChips: React.FC<CategoryFilterChipsProps> = React.memo(
  ({ selectedCategory, onSelectCategory, accountType }) => {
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
              activeOpacity={0.75}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Filter by ${chip.label}`}
            >
              <Ionicons
                name={chip.icon}
                size={14}
                color={isActive ? Palette.neutrals.white : Palette.neutrals.slate}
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
);

CategoryFilterChips.displayName = 'CategoryFilterChips';

const styles = StyleSheet.create({
  filterRow: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: Radii.pill,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  chipActive: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  chipText: {
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
    fontSize: 12.5,
  },
  chipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
  },
});
