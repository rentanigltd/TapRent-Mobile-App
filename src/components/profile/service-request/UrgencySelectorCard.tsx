import { Palette, Radii, SpacingScale, Surface, TouchTarget } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type UrgencyLevel = 'normal' | 'urgent' | 'emergency';

interface UrgencySelectorCardProps {
  urgency: UrgencyLevel;
  onSelectUrgency: (level: UrgencyLevel) => void;
}

export function UrgencySelectorCard({ urgency, onSelectUrgency }: UrgencySelectorCardProps) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Urgency Level</Text>
      <View style={styles.urgencyRow}>
        <TouchableOpacity
          style={[
            styles.urgencyBtn,
            urgency === 'normal' && { backgroundColor: Surface.tint, borderColor: Palette.primary.darkGreen },
          ]}
          onPress={() => onSelectUrgency('normal')}
          accessibilityRole="radio"
          accessibilityLabel="Standard urgency"
          accessibilityState={{ selected: urgency === 'normal' }}
        >
          <Text style={[styles.urgencyBtnText, urgency === 'normal' && { color: Palette.primary.darkGreen }]}>
            Standard
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.urgencyBtn,
            urgency === 'urgent' && { backgroundColor: Palette.semantic.warningBg, borderColor: Palette.semantic.warningBorder },
          ]}
          onPress={() => onSelectUrgency('urgent')}
          accessibilityRole="radio"
          accessibilityLabel="Urgent within 24 hours"
          accessibilityState={{ selected: urgency === 'urgent' }}
        >
          <Text style={[styles.urgencyBtnText, urgency === 'urgent' && { color: Palette.semantic.warning }]}>
            Urgent (24h)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.urgencyBtn,
            urgency === 'emergency' && { backgroundColor: Palette.semantic.errorBg, borderColor: Palette.semantic.errorBorder },
          ]}
          onPress={() => onSelectUrgency('emergency')}
          accessibilityRole="radio"
          accessibilityLabel="Emergency urgency"
          accessibilityState={{ selected: urgency === 'emergency' }}
        >
          <Text style={[styles.urgencyBtnText, urgency === 'emergency' && { color: Palette.semantic.error }]}>
            Emergency
          </Text>
        </TouchableOpacity>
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
  urgencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    paddingVertical: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Surface.subtle,
  },
  urgencyBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
});
