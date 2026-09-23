import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface PremiumFeatureListCardProps {
  title: string;
  features: string[];
}

export const PremiumFeatureListCard: React.FC<PremiumFeatureListCardProps> = ({
  title,
  features,
}) => {
  const featureList = Array.isArray(features) ? features : [];

  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>What's Included in {title}</Text>

      <View style={styles.featureList}>
        {featureList.map((feat, idx) => (
          <View key={idx} style={styles.featureRow}>
            <View style={styles.checkIconBox}>
              <Ionicons name="checkmark" size={16} color={Palette.primary.darkGreen} />
            </View>
            <Text style={styles.featureText}>{feat}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  featureList: {
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkIconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
    flex: 1,
  },
});
