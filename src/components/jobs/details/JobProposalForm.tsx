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

interface JobProposalFormProps {
  quoteInput: string;
  onQuoteChange: (val: string) => void;
  durationInput: string;
  onDurationChange: (val: string) => void;
  noteInput: string;
  onNoteChange: (val: string) => void;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export function JobProposalForm({
  quoteInput,
  onQuoteChange,
  durationInput,
  onDurationChange,
  noteInput,
  onNoteChange,
  isSubmitting,
  onSubmit,
}: JobProposalFormProps) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.cardHeaderTitle}>Submit Proposal & Quote</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>YOUR ESTIMATED FEE (₦) *</Text>
        <TextInput
          style={styles.textInput}
          value={quoteInput}
          onChangeText={onQuoteChange}
          keyboardType="numeric"
          placeholder="e.g. 25000"
          placeholderTextColor={Palette.neutrals.ash}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>ESTIMATED COMPLETION TIME (DAYS) *</Text>
        <TextInput
          style={styles.textInput}
          value={durationInput}
          onChangeText={onDurationChange}
          keyboardType="numeric"
          placeholder="e.g. 1"
          placeholderTextColor={Palette.neutrals.ash}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>AVAILABILITY & COVER NOTE *</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={noteInput}
          onChangeText={onNoteChange}
          multiline
          numberOfLines={3}
          placeholder="Describe your availability, qualifications, and tools..."
          placeholderTextColor={Palette.neutrals.ash}
        />
      </View>

      <TouchableOpacity
        style={[styles.applyBtn, isSubmitting && { opacity: 0.6 }]}
        activeOpacity={0.85}
        disabled={isSubmitting}
        onPress={onSubmit}
      >
        {isSubmitting ? (
          <ActivityIndicator color={Palette.neutrals.white} size="small" />
        ) : (
          <>
            <Ionicons name="paper-plane-outline" size={18} color={Palette.neutrals.white} />
            <Text style={styles.applyBtnText}>Submit Proposal</Text>
          </>
        )}
      </TouchableOpacity>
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
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.neutrals.ash,
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
    fontFamily: 'P400',
  },
  applyBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  applyBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
});
