import { BorderRadius, Palette, SpacingScale } from '@/constants/theme';
import { ReportTargetType } from '@/types/report';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const TARGET_TYPES: { id: ReportTargetType; label: string; icon: string }[] = [
  { id: 'property', label: 'Property', icon: 'home-outline' },
  { id: 'agent', label: 'Agent', icon: 'briefcase-outline' },
  { id: 'service_provider', label: 'Artisan', icon: 'construct-outline' },
  { id: 'user', label: 'User / Host', icon: 'person-outline' },
];

interface ReportTargetCardProps {
  targetType: ReportTargetType;
  onTargetTypeChange: (type: ReportTargetType) => void;
  targetId?: string;
  targetTitle?: string;
  targetImage?: string;
  customTargetId: string;
  onCustomTargetIdChange: (val: string) => void;
}

export function ReportTargetCard({
  targetType,
  onTargetTypeChange,
  targetId,
  targetTitle,
  targetImage,
  customTargetId,
  onCustomTargetIdChange,
}: ReportTargetCardProps) {
  if (targetId) {
    return (
      <View style={styles.targetContextCard}>
        {targetImage ? (
          <Image source={{ uri: targetImage }} style={styles.targetImage} />
        ) : (
          <View style={styles.targetImagePlaceholder}>
            <Ionicons
              name={
                targetType === 'property'
                  ? 'home'
                  : targetType === 'service_provider'
                  ? 'construct'
                  : 'person'
              }
              size={28}
              color={Palette.primary.forestGreen}
            />
          </View>
        )}
        <View style={styles.targetContextMeta}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>
              {targetType.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
          <Text style={styles.targetTitle} numberOfLines={1}>
            {targetTitle || `Target ID: ${targetId}`}
          </Text>
          <Text style={styles.targetIdSubtitle} numberOfLines={1}>
            Ref: {targetId}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.manualTargetSection}>
      <Text style={styles.sectionLabel}>What are you reporting?</Text>
      <View style={styles.targetTypeChipsRow}>
        {TARGET_TYPES.map((t) => {
          const isSelected = targetType === t.id;
          return (
            <TouchableOpacity
              key={t.id}
              style={[styles.targetTypeChip, isSelected && styles.targetTypeChipSelected]}
              onPress={() => onTargetTypeChange(t.id)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={t.icon as any}
                size={16}
                color={isSelected ? Palette.neutrals.white : Palette.primary.darkGreen}
              />
              <Text
                style={[
                  styles.targetTypeChipText,
                  isSelected && styles.targetTypeChipTextSelected,
                ]}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>
          Target Reference / ID / Name <Text style={styles.requiredAsterisk}>*</Text>
        </Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. Listing reference, name, or phone"
          placeholderTextColor={Palette.neutrals.silver}
          value={customTargetId}
          onChangeText={onCustomTargetIdChange}
          autoCapitalize="none"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  targetContextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  targetImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: Palette.neutrals.lightGrey,
  },
  targetImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetContextMeta: {
    flex: 1,
    gap: 2,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  typeBadgeText: {
    fontFamily: 'P700',
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  targetTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  targetIdSubtitle: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  manualTargetSection: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  sectionLabel: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  targetTypeChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  targetTypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    gap: 6,
  },
  targetTypeChipSelected: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  targetTypeChipText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  targetTypeChipTextSelected: {
    color: Palette.neutrals.white,
  },
  inputWrapper: {
    marginTop: 6,
    gap: 6,
  },
  inputLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  requiredAsterisk: {
    color: Palette.semantic.error,
  },
  textInput: {
    backgroundColor: Palette.neutrals.mist,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
});
