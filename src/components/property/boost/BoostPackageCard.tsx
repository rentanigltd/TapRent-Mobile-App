import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
} from '@/constants/theme';
import { BoostPackage } from '@/hooks/useBoostListing';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface BoostPackageCardProps {
  pkg: BoostPackage;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const BoostPackageCard: React.FC<BoostPackageCardProps> = React.memo(
  ({ pkg, isSelected, onSelect }) => {
    return (
      <TouchableOpacity
        style={[styles.pkgCard, isSelected && styles.pkgCardSelected]}
        activeOpacity={0.8}
        onPress={() => onSelect(pkg.id)}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${pkg.title}, ${pkg.duration}, ${pkg.price}`}
      >
        <View style={styles.pkgHeader}>
          <View style={styles.pkgTitleRow}>
            <View
              style={[
                styles.pkgIconBox,
                isSelected && styles.pkgIconBoxSelected,
              ]}
            >
              <Ionicons
                name={pkg.icon as any}
                size={20}
                color={
                  isSelected
                    ? Palette.neutrals.white
                    : Palette.primary.forestGreen
                }
              />
            </View>
            <View style={styles.pkgMeta}>
              <Text style={styles.pkgTitle} numberOfLines={2}>
                {pkg.title}
              </Text>
              <Text style={styles.pkgDuration}>{pkg.duration}</Text>
            </View>
          </View>

          <View style={styles.pkgPriceContainer}>
            <Text
              style={styles.pkgPrice}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {pkg.price}
            </Text>
            <View style={styles.badgeTag}>
              <Text style={styles.badgeTagText}>{pkg.badge}</Text>
            </View>
          </View>
        </View>

        <View style={styles.pkgDivider} />

        <View style={styles.featuresList}>
          {pkg.features.map((feat, idx) => (
            <View key={idx} style={styles.featureItem}>
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={Palette.primary.forestGreen}
              />
              <Text style={styles.featureText}>{feat}</Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>
    );
  }
);

BoostPackageCard.displayName = 'BoostPackageCard';

const styles = StyleSheet.create({
  pkgCard: {
    minHeight: TouchTarget.min,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  pkgCardSelected: {
    borderWidth: 1.5,
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.card,
  },
  pkgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SpacingScale.sm,
  },
  pkgTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  pkgIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pkgIconBoxSelected: {
    backgroundColor: Palette.primary.forestGreen,
  },
  pkgMeta: {
    flex: 1,
    minWidth: 0,
  },
  pkgTitle: {
    fontFamily: 'P700',
    fontSize: 14.5,
    color: Palette.neutrals.ink,
  },
  pkgDuration: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  pkgPriceContainer: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  pkgPrice: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.forestGreen,
  },
  badgeTag: {
    backgroundColor: Surface.tint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  badgeTagText: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.forestGreen,
    letterSpacing: 0.3,
  },
  pkgDivider: {
    height: 1,
    backgroundColor: Surface.hairline,
  },
  featuresList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  featureText: {
    fontFamily: 'P400',
    fontSize: 12.5,
    lineHeight: 18,
    color: Palette.neutrals.ink,
    flex: 1,
  },
});
