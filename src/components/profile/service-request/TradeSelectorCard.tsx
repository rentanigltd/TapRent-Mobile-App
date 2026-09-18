import { Palette, SpacingScale } from '@/constants/theme';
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
            >
              <Ionicons
                name={cat.icon as any}
                size={22}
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
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: SpacingScale.sm,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  tradeCardSelected: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  tradeLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  tradeLabelSelected: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
});
