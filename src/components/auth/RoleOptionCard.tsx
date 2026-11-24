import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface RoleOptionCardProps {
  id: string;
  label: string;
  description: string;
  isSelected: boolean;
  onSelect: (id: any) => void;
}

export function RoleOptionCard({
  id,
  label,
  description,
  isSelected,
  onSelect,
}: RoleOptionCardProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[styles.optionCard, isSelected && styles.optionCardSelected]}
      onPress={() => onSelect(id)}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ selected: isSelected }}
    >
      <View style={styles.cardHeaderRow}>
        <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
          {label}
        </Text>
        {isSelected ? (
          <Ionicons name="checkmark-circle" size={22} color={Palette.primary.darkGreen} />
        ) : (
          <View style={styles.unselectedRing} />
        )}
      </View>
      <Text style={styles.optionDescription}>{description}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  optionCard: {
    width: '100%',
    minHeight: TouchTarget.min,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.base,
    gap: SpacingScale.xs,
  },
  optionCardSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Surface.tint,
    borderWidth: 1.5,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  optionText: {
    ...Typography.h4,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  optionTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  unselectedRing: {
    width: 20,
    height: 20,
    borderRadius: Radii.pill,
    borderWidth: 1.5,
    borderColor: Surface.inputBorder,
    backgroundColor: Surface.card,
  },
  optionDescription: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 18,
  },
});
