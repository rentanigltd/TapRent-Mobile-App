import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface BasicInfoCardProps {
  isEditing: boolean;
  userName: string;
  userPhone: string;
  userEmail: string;
  userLocation: string;
  editName: string;
  editPhone: string;
  editState: string;
  editLga: string;
  statesList: string[];
  lgasList: string[];
  isLoadingStates: boolean;
  isLoadingLgas: boolean;
  generalData: any;
  onNameChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onStateSelect: (selectedState: string) => void;
  onLgaSelect: (selectedLga: string) => void;
  onEditPress: () => void;
  onVerifyPhone: () => void;
  onVerifyEmail: () => void;
  isNameLocked?: boolean;
  nameCooldownDaysRemaining?: number;
}

export const BasicInfoCard: React.FC<BasicInfoCardProps> = ({
  isEditing,
  userName,
  userPhone,
  userEmail,
  userLocation,
  editName,
  editPhone,
  editState,
  editLga,
  statesList,
  lgasList,
  isLoadingStates,
  isLoadingLgas,
  generalData,
  onNameChange,
  onPhoneChange,
  onStateSelect,
  onLgaSelect,
  onEditPress,
  onVerifyPhone,
  onVerifyEmail,
  isNameLocked = false,
  nameCooldownDaysRemaining = 0,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>Basic Information</Text>
        {!isEditing && (
          <TouchableOpacity onPress={onEditPress} activeOpacity={0.7}>
            <Text style={styles.editLinkText}>Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Full Name Row */}
      <View style={styles.infoRow}>
        <Ionicons name="person-outline" size={18} color={Palette.primary.darkGreen} />
        {isEditing ? (
          <View style={{ flex: 1 }}>
            <TextInput
              style={[styles.inlineInput, isNameLocked && styles.inlineInputDisabled]}
              value={editName}
              onChangeText={isNameLocked ? undefined : onNameChange}
              editable={!isNameLocked}
              placeholder="Full Name"
              placeholderTextColor="#9CA3AF"
            />
            <View style={[styles.cooldownNoticeRow, isNameLocked && styles.cooldownNoticeRowLocked]}>
              <Ionicons
                name={isNameLocked ? 'lock-closed' : 'information-circle-outline'}
                size={12}
                color={isNameLocked ? Palette.semantic.error : '#D97706'}
              />
              <Text style={[styles.cooldownNoticeText, isNameLocked && styles.cooldownNoticeTextLocked]}>
                {isNameLocked
                  ? `Name locked. You can update your name again in ${nameCooldownDaysRemaining} day${nameCooldownDaysRemaining === 1 ? '' : 's'}.`
                  : 'Name changes are restricted to once every 90 days.'}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.infoText}>{userName || 'Not set'}</Text>
        )}
      </View>

      {/* Phone Number Row */}
      <View style={styles.infoRow}>
        <Ionicons name="call-outline" size={18} color={Palette.primary.darkGreen} />
        {isEditing ? (
          <TextInput
            style={styles.inlineInput}
            value={editPhone}
            onChangeText={onPhoneChange}
            placeholder="Phone Number"
            placeholderTextColor="#9CA3AF"
            keyboardType="phone-pad"
          />
        ) : (
          <>
            <Text style={styles.infoText}>{userPhone || 'Not set'}</Text>
            {generalData?.is_phone_verified ? (
              <View style={styles.badgeSuccess}>
                <Ionicons name="checkmark-circle" size={12} color="#059669" />
                <Text style={styles.badgeSuccessText}>Verified</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.badgeAction}
                activeOpacity={0.7}
                onPress={onVerifyPhone}
              >
                <Text style={styles.badgeActionText}>Verify</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>

      {/* Email Row */}
      <View style={styles.infoRow}>
        <Ionicons name="mail-outline" size={18} color={Palette.primary.darkGreen} />
        <Text style={styles.infoTextMail}>{userEmail || 'Not set'}</Text>
        {!isEditing && (
          generalData?.is_email_verified ? (
            <View style={styles.badgeSuccess}>
              <Ionicons name="checkmark-circle" size={12} color="#059669" />
              <Text style={styles.badgeSuccessText}>Verified</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.badgeAction}
              activeOpacity={0.7}
              onPress={onVerifyEmail}
            >
              <Text style={styles.badgeActionText}>Verify</Text>
            </TouchableOpacity>
          )
        )}
      </View>

      {/* Location Row */}
      <View style={[styles.infoRow, isEditing && { alignItems: 'flex-start' }]}>
        <Ionicons
          name="location-outline"
          size={18}
          color={Palette.primary.darkGreen}
          style={isEditing ? { marginTop: 24 } : undefined}
        />
        {isEditing ? (
          <View style={styles.locationInputGroup}>
            <View style={{ flex: 1 }}>
              <LocationPicker
                label="State"
                placeholder="Select State"
                value={editState}
                options={statesList}
                isLoading={isLoadingStates}
                onSelect={onStateSelect}
              />
            </View>
            <View style={{ flex: 1 }}>
              <LocationPicker
                label="LGA"
                placeholder="Select LGA"
                value={editLga}
                options={lgasList}
                isLoading={isLoadingLgas}
                onSelect={onLgaSelect}
              />
            </View>
          </View>
        ) : (
          <Text style={styles.infoText}>{userLocation || 'Location not set'}</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  editLinkText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    paddingBottom: SpacingScale.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    flex: 1,
    textTransform: 'capitalize',
  },
  infoTextMail: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    flex: 1,
  },
  inlineInput: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    flex: 1,
    paddingVertical: 2,
    paddingHorizontal: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  locationInputGroup: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  badgeSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeSuccessText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#059669',
    fontSize: 10,
  },
  badgeAction: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    elevation: 1,
  },
  badgeActionText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 11,
  },
  cooldownNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  cooldownNoticeText: {
    fontSize: 10,
    fontFamily: 'P500',
    color: '#D97706',
  },
  inlineInputDisabled: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
    color: '#6B7280',
  },
  cooldownNoticeRowLocked: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    marginTop: 6,
  },
  cooldownNoticeTextLocked: {
    color: Palette.semantic.error,
    fontSize: 10,
    fontFamily: 'P600',
  },
});
