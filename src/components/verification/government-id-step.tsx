import { AppInput } from '@/components/ui/app-input';
import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface GovernmentIdStepProps {
  docTypeLabel: string;
  idNumber: string;
  setIdNumber: (val: string) => void;
  handlePickDocument: () => void;
  isUploadingDocument: boolean;
  idImageUrl: string;
  stateName: string;
  statesList: string[];
  isLoadingStates: boolean;
  handleStateSelect: (state: string) => void;
  lga: string;
  lgasList: string[];
  isLoadingLgas: boolean;
  setLga: (lga: string) => void;
  handleVerifyStep1: () => void;
}

export const GovernmentIdStep: React.FC<GovernmentIdStepProps> = ({
  docTypeLabel,
  idNumber,
  setIdNumber,
  handlePickDocument,
  isUploadingDocument,
  idImageUrl,
  stateName,
  statesList,
  isLoadingStates,
  handleStateSelect,
  lga,
  lgasList,
  isLoadingLgas,
  setLga,
  handleVerifyStep1,
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.stepTitle}>Government Issued ID</Text>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Select ID Type</Text>
        <View style={styles.dropdownBox}>
          <Text style={styles.dropdownText}>{docTypeLabel}</Text>
          <Ionicons name="chevron-down" size={18} color={Palette.neutrals.ink} />
        </View>
      </View>

      <AppInput
        label="ID Number"
        placeholder="Enter your ID / NIN number"
        value={idNumber}
        onChangeText={setIdNumber}
        keyboardType="number-pad"
      />

      <TouchableOpacity
        style={styles.uploadDropzone}
        activeOpacity={0.8}
        onPress={handlePickDocument}
        disabled={isUploadingDocument}
      >
        {isUploadingDocument ? (
          <ActivityIndicator color={Palette.primary.darkGreen} />
        ) : idImageUrl ? (
          <>
            <Ionicons name="checkmark-circle-outline" size={32} color={Palette.primary.darkGreen} />
            <Text style={styles.uploadTitle}>Document Uploaded to Cloudinary!</Text>
            <Text numberOfLines={1} style={styles.uploadSubtext}>{idImageUrl}</Text>
          </>
        ) : (
          <>
            <Ionicons name="cloud-upload-outline" size={32} color={Palette.primary.darkGreen} />
            <Text style={styles.uploadTitle}>Upload ID Document</Text>
            <Text style={styles.uploadSubtext}>Tap to pick photo from gallery or camera</Text>
          </>
        )}
      </TouchableOpacity>

      <View style={{ marginBottom: 12 }}>
        <LocationPicker
          label="State of Residence"
          placeholder="Select State"
          value={stateName}
          options={statesList}
          isLoading={isLoadingStates}
          onSelect={handleStateSelect}
        />
      </View>

      <View style={{ marginBottom: 12 }}>
        <LocationPicker
          label="LGA of Residence"
          placeholder="Select LGA"
          value={lga}
          options={lgasList}
          isLoading={isLoadingLgas}
          onSelect={setLga}
        />
      </View>

      <TouchableOpacity
        style={styles.actionBtn}
        activeOpacity={0.85}
        onPress={handleVerifyStep1}
      >
        <Text style={styles.actionBtnText}>Verify</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stepTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  fieldGroup: {
    gap: 4,
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  dropdownBox: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  uploadDropzone: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    borderStyle: 'dashed',
    backgroundColor: Palette.primary.paleGreen,
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  uploadSubtext: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    textAlign: 'center',
  },
  actionBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
  },
  actionBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
