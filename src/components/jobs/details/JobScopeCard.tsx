import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface JobScopeCardProps {
  description: string;
  scopeOfWork: string[];
}

export function JobScopeCard({ description, scopeOfWork }: JobScopeCardProps) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.cardHeaderTitle}>Scope of Work & Requirements</Text>
      <Text style={styles.descriptionText}>{description}</Text>

      <View style={styles.bulletList}>
        {scopeOfWork.map((item, idx) => (
          <View key={idx} style={styles.bulletRow}>
            <Ionicons name="checkmark-circle" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.bulletText}>{item}</Text>
          </View>
        ))}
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
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  cardHeaderTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  descriptionText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  bulletList: {
    gap: 8,
    marginTop: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletText: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ink,
    flex: 1,
    lineHeight: 16,
  },
});
