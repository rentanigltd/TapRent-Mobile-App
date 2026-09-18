import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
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
    >
      <View style={styles.cardHeaderRow}>
        <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
          {label}
        </Text>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={22} color={Palette.primary.darkGreen} />
        )}
      </View>
      <Text style={styles.optionDescription}>{description}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  optionCard: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 14,
    gap: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  optionCardSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionText: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
  },
  optionTextSelected: {
    color: Palette.primary.darkGreen,
  },
  optionDescription: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    lineHeight: 16,
  },
});
