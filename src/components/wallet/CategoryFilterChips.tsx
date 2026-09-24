import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface CategoryFilterChipsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const CATEGORIES: Array<{ code: string; label: string; icon: IconName }> = [
  { code: 'all', label: 'All', icon: 'grid-outline' },
  { code: 'job_plug', label: 'Job Plug', icon: 'hammer-outline' },
  { code: 'listing_boost', label: 'Listing Boost', icon: 'rocket-outline' },
  { code: 'match_alerts', label: 'Match Alerts', icon: 'flash-outline' },
  { code: 'legal_docs', label: 'Legal Docs', icon: 'document-text-outline' },
];

export function CategoryFilterChips({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterRow}
    >
      {CATEGORIES.map((chip) => {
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
