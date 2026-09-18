import { Palette, SpacingScale } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

interface RequestDetailsCardProps {
  address: string;
  onAddressChange: (val: string) => void;
  contactPhone: string;
  onContactPhoneChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
}

export function RequestDetailsCard({
  address,
  onAddressChange,
  contactPhone,
  onContactPhoneChange,
  description,
  onDescriptionChange,
}: RequestDetailsCardProps) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Request Details</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Property Address / Location</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. Apt 4B, Victoria Island, Lagos"
          placeholderTextColor="#9CA3AF"
          value={address}
          onChangeText={onAddressChange}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Contact Phone Number</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. 08012345678"
          placeholderTextColor="#9CA3AF"
          keyboardType="phone-pad"
          value={contactPhone}
          onChangeText={onContactPhoneChange}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Issue Description</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="Describe the issue in detail (e.g. leaking sink under kitchen pipe, needs urgent seal)..."
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={description}
          onChangeText={onDescriptionChange}
        />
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
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  textArea: {
    height: 100,
  },
});
