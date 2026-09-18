import { Palette, SpacingScale } from '@/constants/theme';
import { BoostPackage } from '@/hooks/useBoostListing';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface BoostPackageCardProps {
  pkg: BoostPackage;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function BoostPackageCard({ pkg, isSelected, onSelect }: BoostPackageCardProps) {
  return (
    <TouchableOpacity
      style={[styles.pkgCard, isSelected && styles.pkgCardSelected]}
      activeOpacity={0.85}
      onPress={() => onSelect(pkg.id)}
    >
      <View style={styles.pkgHeader}>
        <View style={styles.pkgTitleRow}>
          <View style={styles.pkgIconBox}>
            <Ionicons name={pkg.icon as any} size={20} color={Palette.primary.darkGreen} />
          </View>
          <View style={styles.pkgMeta}>
            <Text style={styles.pkgTitle}>{pkg.title}</Text>
            <Text style={styles.pkgDuration}>{pkg.duration}</Text>
          </View>
        </View>

        <View style={styles.pkgPriceContainer}>
          <Text style={styles.pkgPrice}>{pkg.price}</Text>
          <View style={styles.badgeTag}>
            <Text style={styles.badgeTagText}>{pkg.badge}</Text>
          </View>
        </View>
      </View>

      <View style={styles.pkgDivider} />

      <View style={styles.featuresList}>
        {pkg.features.map((feat, idx) => (
          <View key={idx} style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{feat}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pkgCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  pkgCardSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.neutrals.white,
    shadowColor: Palette.primary.darkGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  pkgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  pkgTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  pkgIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pkgMeta: {
    flex: 1,
  },
  pkgTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  pkgDuration: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  pkgPriceContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  pkgPrice: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  badgeTag: {
    backgroundColor: Palette.semantic.warningBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeTagText: {
    fontFamily: 'P700',
    fontSize: 9,
    color: Palette.semantic.warning,
  },
  pkgDivider: {
    height: 1,
    backgroundColor: Palette.neutrals.mist,
  },
  featuresList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
});
