import { Palette, Radii, SpacingScale, Surface, TouchTarget } from '@/constants/theme';
import { TradeCategory } from '@/hooks/useServiceRequest';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TradeSelectorCardProps {
  categories: TradeCategory[];
  selectedTrade: string;
  onSelectTrade: (id: string) => void;
}

export function TradeSelectorCard({
  categories,
  selectedTrade,
  onSelectTrade,
}: TradeSelectorCardProps) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Select Required Trade Service</Text>
      <View style={styles.tradeGrid}>
        {categories.map((cat) => {
          const isSelected = selectedTrade === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[styles.tradeCard, isSelected && styles.tradeCardSelected]}
              activeOpacity={0.8}
              onPress={() => onSelectTrade(cat.id)}
              accessibilityRole="radio"
              accessibilityLabel={cat.label}
              accessibilityState={{ selected: isSelected }}
            >
              <Ionicons
                name={cat.icon as any}
                size={20}
                color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
              <Text style={[styles.tradeLabel, isSelected && styles.tradeLabelSelected]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  tradeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tradeCard: {
    width: '48%',
    minHeight: TouchTarget.min,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.sm,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  tradeCardSelected: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.darkGreen,
    borderWidth: 1.5,
  },
  tradeLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    flex: 1,
  },
  tradeLabelSelected: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
});
