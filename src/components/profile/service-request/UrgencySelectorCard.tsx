import { Palette, SpacingScale } from '@/constants/theme';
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
            urgency === 'normal' && { backgroundColor: Palette.primary.paleGreen, borderColor: Palette.primary.lightGreen },
          ]}
          onPress={() => onSelectUrgency('normal')}
        >
          <Text style={[styles.urgencyBtnText, urgency === 'normal' && { color: Palette.primary.darkGreen }]}>
            Standard
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.urgencyBtn,
            urgency === 'urgent' && { backgroundColor: '#FEF3C7', borderColor: '#FCD34D' },
          ]}
          onPress={() => onSelectUrgency('urgent')}
        >
          <Text style={[styles.urgencyBtnText, urgency === 'urgent' && { color: '#D97706' }]}>
            Urgent (24h)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.urgencyBtn,
            urgency === 'emergency' && { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' },
          ]}
          onPress={() => onSelectUrgency('emergency')}
        >
          <Text style={[styles.urgencyBtnText, urgency === 'emergency' && { color: '#DC2626' }]}>
            Emergency
          </Text>
        </TouchableOpacity>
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
  urgencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  urgencyBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
});
