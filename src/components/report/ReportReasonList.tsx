import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export interface ReasonOption {
  id: string;
  label: string;
  icon: string;
}

interface ReportReasonListProps {
  reasons: ReasonOption[];
  selectedReasonId: string;
  onSelectReason: (id: string) => void;
  detailsText: string;
  onDetailsChange: (text: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
  canSubmit: boolean;
}

export function ReportReasonList({
  reasons,
  selectedReasonId,
  onSelectReason,
  detailsText,
  onDetailsChange,
  onSubmit,
  onCancel,
  isSubmitting,
  canSubmit,
}: ReportReasonListProps) {
  return (
    <>
      {/* Heading & Subtitle */}
      <View style={styles.headingSection}>
        <Text style={styles.mainTitle}>What's the issue?</Text>
        <Text style={styles.subtitle}>
          Select the option that best describes what you observed. Accurate reports help us
          investigate quickly and keep the community secure.
        </Text>
      </View>

      {/* Issue Options List */}
      <View style={styles.optionsContainer}>
        {reasons.map((item) => {
          const isSelected = selectedReasonId === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => onSelectReason(item.id)}
              style={[styles.optionPill, isSelected && styles.optionPillSelected]}
            >
              <View
                style={[
                  styles.optionIconCircle,
                  isSelected && styles.optionIconCircleSelected,
                ]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={18}
                  color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.white}
                />
              </View>
              <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                {item.label}
              </Text>
              {isSelected && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={Palette.primary.paleGreen}
                  style={styles.checkIcon}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Additional Details Text Area */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailsHeaderRow}>
          <Text style={styles.inputLabel}>Additional Details (Optional)</Text>
          <Text style={styles.charCount}>{detailsText.length}/500</Text>
        </View>
        <TextInput
          style={styles.textArea}
          placeholder="Describe any specifics (e.g. date, discrepancies, contact details)..."
          placeholderTextColor={Palette.neutrals.silver}
          multiline
          numberOfLines={4}
          maxLength={500}
          value={detailsText}
          onChangeText={onDetailsChange}
          textAlignVertical="top"
        />
      </View>

      {/* Actions Row */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.cancelBtn}
          activeOpacity={0.85}
          onPress={onCancel}
          disabled={isSubmitting}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
          activeOpacity={0.85}
          onPress={onSubmit}
          disabled={!canSubmit}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
          ) : (
            <>
              <Ionicons name="send" size={16} color={Palette.neutrals.white} />
              <Text style={styles.submitBtnText}>Submit Report</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  headingSection: {
    gap: 4,
  },
  mainTitle: {
    fontFamily: 'P700',
    fontSize: 20,
    color: Palette.neutrals.ink,
  },
  subtitle: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    lineHeight: 18,
  },
  optionsContainer: {
    gap: 10,
  },
  optionPill: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionPillSelected: {
    borderWidth: 2,
    borderColor: Palette.primary.paleGreen,
  },
  optionIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconCircleSelected: {
    backgroundColor: Palette.primary.paleGreen,
  },
  optionLabel: {
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    flex: 1,
    fontSize: 13,
  },
  optionLabelSelected: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  checkIcon: {
    marginLeft: 4,
  },
  detailsContainer: {
    gap: 6,
  },
  detailsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  charCount: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.silver,
  },
  textArea: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
    minHeight: 80,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.xl,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.neutrals.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
  },
  submitBtn: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});
