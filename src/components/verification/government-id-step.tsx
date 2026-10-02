import { AppInput } from '@/components/ui/app-input';
import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { DocumentOption } from '@/hooks/useVerification';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface GovernmentIdStepProps {
  accountCategory: 'personal' | 'corporate';
  onSelectAccountCategory: (cat: 'personal' | 'corporate') => void;
  selectedDocOption: DocumentOption;
  onSelectDocOption: (opt: DocumentOption) => void;
  availableDocOptions: DocumentOption[];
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
  accountCategory,
  onSelectAccountCategory,
  selectedDocOption,
  onSelectDocOption,
  availableDocOptions,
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
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <View style={styles.card}>
      <Text style={styles.stepTitle}>Identity & Verification</Text>

      {/* Account Category Selector (Personal vs Corporate) */}
      <View style={styles.categoryToggleContainer}>
        <TouchableOpacity
          style={[
            styles.categoryToggleBtn,
            accountCategory === 'personal' && styles.categoryToggleBtnActive,
          ]}
          onPress={() => onSelectAccountCategory('personal')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="person-outline"
            size={16}
            color={
              accountCategory === 'personal'
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text
            style={[
              styles.categoryToggleText,
              accountCategory === 'personal' && styles.categoryToggleTextActive,
            ]}
          >
            Personal Account
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.categoryToggleBtn,
            accountCategory === 'corporate' && styles.categoryToggleBtnActive,
          ]}
          onPress={() => onSelectAccountCategory('corporate')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="business-outline"
            size={16}
            color={
              accountCategory === 'corporate'
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text
            style={[
              styles.categoryToggleText,
              accountCategory === 'corporate' && styles.categoryToggleTextActive,
            ]}
          >
            Corporate Account
          </Text>
        </TouchableOpacity>
      </View>

      {/* Document Type Dropdown */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>
          {accountCategory === 'corporate'
            ? 'Select Corporate Verification Document'
            : 'Select Government ID Type'}
        </Text>
        <TouchableOpacity
          style={styles.dropdownBox}
          activeOpacity={0.7}
          onPress={() => setDropdownOpen((prev) => !prev)}
        >
          <Text style={styles.dropdownText}>{selectedDocOption.label}</Text>
          <Ionicons
            name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={Palette.neutrals.ink}
          />
        </TouchableOpacity>

        {dropdownOpen && (
          <View style={styles.dropdownList}>
            {availableDocOptions.map((opt) => {
              const isSelected = selectedDocOption.key === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.dropdownItem,
                    isSelected && styles.dropdownItemActive,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => {
                    onSelectDocOption(opt);
                    setDropdownOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownItemText,
                      isSelected && styles.dropdownItemTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {isSelected && (
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={Palette.primary.forestGreen}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {/* ID Number */}
      <AppInput
        label={`${selectedDocOption.label} Number`}
        placeholder={`Enter your ${selectedDocOption.label} Number`}
        value={idNumber}
        onChangeText={setIdNumber}
      />

      {/* Document Upload Box */}
      {isUploadingDocument ? (
        <View style={styles.uploadDropzone}>
          <ActivityIndicator color={Palette.primary.darkGreen} />
          <Text style={styles.uploadTitle}>Uploading Document...</Text>
        </View>
      ) : idImageUrl ? (
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: idImageUrl }}
            style={styles.idPreviewImage}
            resizeMode="cover"
          />
          <View style={styles.previewOverlay}>
            <View style={styles.badgeSuccess}>
              <Ionicons
                name="checkmark-circle"
                size={14}
                color={Palette.neutrals.white}
              />
              <Text style={styles.badgeSuccessText}>Document Attached</Text>
            </View>
            <TouchableOpacity
              style={styles.changeDocBtn}
              onPress={handlePickDocument}
              activeOpacity={0.8}
            >
              <Ionicons
                name="camera-reverse-outline"
                size={14}
                color={Palette.neutrals.white}
              />
              <Text style={styles.changeDocText}>Change</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.uploadDropzone}
          activeOpacity={0.8}
          onPress={handlePickDocument}
        >
          <Ionicons
            name="cloud-upload-outline"
            size={32}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.uploadTitle}>
            Upload {selectedDocOption.label}
          </Text>
          <Text style={styles.uploadSubtext}>
            Upload a clear photo or scanned document
          </Text>
        </TouchableOpacity>
      )}

      {/* Location of Operation / Residence */}
      <View style={{ marginBottom: 4 }}>
        <LocationPicker
          label={
            accountCategory === 'corporate'
              ? 'Business State of Operation'
              : 'State of Residence'
          }
          placeholder="Select State"
          value={stateName}
          options={statesList}
          isLoading={isLoadingStates}
          onSelect={handleStateSelect}
        />
      </View>

      <View style={{ marginBottom: 4 }}>
        <LocationPicker
          label={
            accountCategory === 'corporate'
              ? 'Business LGA of Operation'
              : 'LGA of Residence'
          }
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
        <Text style={styles.actionBtnText}>Continue to Selfie Verification</Text>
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
  categoryToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  categoryToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  categoryToggleBtnActive: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryToggleText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  categoryToggleTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  dropdownBox: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  dropdownList: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    marginTop: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownItemActive: {
    backgroundColor: Palette.primary.paleGreen,
  },
  dropdownItemText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  dropdownItemTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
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
    marginTop: SpacingScale.sm,
  },
  actionBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  previewContainer: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    backgroundColor: '#F3F4F6',
    height: 180,
    overflow: 'hidden',
    position: 'relative',
  },
  idPreviewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgeSuccessText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
  changeDocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  changeDocText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
});
