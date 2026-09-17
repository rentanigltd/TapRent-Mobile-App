import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectRefreshToken, selectUser } from '@/features/auth/authSelectors';
import { logout, updateUserProfile } from '@/features/auth/authSlice';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { useGetTenantProfileQuery, useLogoutMutation } from '@/services/authApi';
import { useGetUserProfileQuery, useUpdateGeneralKycMutation } from '@/services/userApi';
import { pickAndUploadImage } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();

  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const refreshToken = useSelector(selectRefreshToken);

  const [logoutApi] = useLogoutMutation();
  const { data: generalProfileRes } = useGetUserProfileQuery();
  const generalData = generalProfileRes?.data;

  const [updateGeneralKyc, { isLoading: isSavingProfile }] = useUpdateGeneralKycMutation();

  const { data: tenantProfileRes } = useGetTenantProfileQuery(undefined, {
    skip: (generalData?.active_role || user?.activeRole || accountType?.toLowerCase()) !== 'tenant',
  });
  const tenantData = tenantProfileRes?.data;

  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const {
    stateName: editState,
    setStateName: setEditState,
    lga: editLga,
    setLga: setEditLga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
  } = useLocationPicker(generalData?.kyc?.state || '');

  useEffect(() => {
    if (generalData) {
      setEditName(generalData.full_name || '');
      setEditPhone(generalData.phone_number || '');
      if (generalData.kyc?.state) {
        setEditState(generalData.kyc.state);
      }
      if (generalData.kyc?.lga) {
        setEditLga(generalData.kyc.lga);
      }
      setEditAvatar(generalData.kyc?.avatar_url || '');

      dispatch(
        updateUserProfile({
          name: generalData.full_name,
          email: generalData.email,
          phone: generalData.phone_number,
          activeRole: generalData.active_role,
          avatar: generalData.kyc?.avatar_url,
          kycStatus: generalData.kyc?.verification_status,
          country: generalData.kyc?.country,
          state: generalData.kyc?.state,
          lga: generalData.kyc?.lga,
        })
      );
    } else if (user) {
      setEditName(user.name || '');
      setEditPhone(user.phone || '');
      setEditAvatar(user.avatar || '');
    }
  }, [generalData, user, dispatch]);

  const userName = generalData?.full_name || tenantData?.full_name || user?.name || '';
  const userEmail = generalData?.email || tenantData?.email || user?.email || '';
  const userPhone = generalData?.phone_number || tenantData?.phone_number || user?.phone || '';
  const userAvatar = editAvatar || generalData?.kyc?.avatar_url || tenantData?.avatar_url || tenantData?.profile_image_url || user?.avatar || '';
  const userLocation = (generalData?.kyc?.lga && generalData?.kyc?.state)
    ? `${generalData.kyc.lga}, ${generalData.kyc.state}${generalData.kyc.country ? `, ${generalData.kyc.country}` : ''}`
    : (tenantData?.lga && tenantData?.state)
      ? `${tenantData.lga}, ${tenantData.state}${tenantData.country ? `, ${tenantData.country}` : ''}`
      : '';

  const rawKycStatus = generalData?.kyc?.verification_status || tenantData?.verification_status;
  const verificationStatus = rawKycStatus
    ? `KYC Identity ${rawKycStatus.charAt(0).toUpperCase() + rawKycStatus.slice(1)}`
    : 'KYC Identity Status';

  const handlePickAvatar = async () => {
    try {
      setIsUploadingAvatar(true);
      const url = await pickAndUploadImage();
      if (url) {
        setEditAvatar(url);
        toast.success('New profile photo uploaded!');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upload profile photo');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const payload = {
        country: 'Nigeria',
        state: editState || generalData?.kyc?.state || 'State',
        lga: editLga || generalData?.kyc?.lga || 'LGA',
        id_type: (generalData?.kyc?.id_type as any) || 'nin',
        id_number: generalData?.kyc?.id_number || '12345678901',
        avatar_url: editAvatar || userAvatar,
      };

      const res = await updateGeneralKyc(payload).unwrap();
      if (res.success || res.data) {
        dispatch(
          updateUserProfile({
            name: editName,
            phone: editPhone,
            avatar: editAvatar || userAvatar,
            state: editState,
            lga: editLga,
          })
        );
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      } else {
        toast.error(res.error || 'Failed to update profile');
      }
    } catch (err: any) {
      console.error('[Update Profile Error]:', err);
      toast.error(err?.data?.message || err?.message || 'Failed to update profile details');
    }
  };

  const handleLogoutPress = () => {
    modal.info({
      title: 'Logout',
      message: 'Are you sure you want to log out of your account?',
      confirmLabel: 'Logout',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          await logoutApi({ refresh_token: refreshToken || undefined }).unwrap();
        } catch (error) {
          console.warn('Logout API error:', error);
        } finally {
          dispatch(logout());
          toast.info('Logged out successfully');
          router.replace('/(auth)');
        }
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? 'Edit Profile' : 'My Profile'}</Text>
        
        {/* Top-Right Save / Edit Action Button */}
        <TouchableOpacity
          onPress={isEditing ? handleSaveProfile : () => setIsEditing(true)}
          style={styles.iconBtn}
          activeOpacity={0.7}
          disabled={isSavingProfile}
        >
          {isSavingProfile ? (
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
          ) : (
            <Ionicons
              name={isEditing ? 'checkmark-sharp' : 'create-outline'}
              size={22}
              color={Palette.neutrals.white}
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Avatar Hero */}
        <View style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatarWrapper}
            activeOpacity={isEditing ? 0.8 : 1}
            onPress={isEditing ? handlePickAvatar : undefined}
          >
            {userAvatar ? (
              <Image source={{ uri: userAvatar }} style={styles.avatarImage} />
            ) : (
              <View style={[styles.avatarImage, styles.avatarPlaceholder]}>
                <Ionicons name="person" size={40} color={Palette.primary.darkGreen} />
              </View>
            )}

            {isUploadingAvatar ? (
              <View style={styles.avatarOverlay}>
                <ActivityIndicator size="small" color="#FFF" />
              </View>
            ) : isEditing ? (
              <View style={styles.cameraBadge}>
                <Ionicons name="camera" size={14} color="#FFF" />
              </View>
            ) : (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
              </View>
            )}
          </TouchableOpacity>

          {isEditing ? (
            <TextInput
              style={styles.editNameInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Full Name"
              placeholderTextColor="#9CA3AF"
            />
          ) : (
            <Text style={styles.userName}>{userName}</Text>
          )}
        </View>

        {/* Basic Information Section */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Basic Information</Text>
            {!isEditing && (
              <TouchableOpacity onPress={() => setIsEditing(true)} activeOpacity={0.7}>
                <Text style={styles.editLinkText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Full Name Row */}
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={18} color={Palette.primary.darkGreen} />
            {isEditing ? (
              <TextInput
                style={styles.inlineInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Full Name"
                placeholderTextColor="#9CA3AF"
              />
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
                onChangeText={setEditPhone}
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
                    onPress={() =>
                      router.push({
                        pathname: '/(app)/verification',
                        params: { activeTab: 'contact', mode: 'phone' },
                      })
                    }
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
                  onPress={() =>
                    router.push({
                      pathname: '/(app)/verification',
                      params: { activeTab: 'contact', mode: 'email' },
                    })
                  }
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
                    onSelect={handleStateSelect}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <LocationPicker
                    label="LGA"
                    placeholder="Select LGA"
                    value={editLga}
                    options={lgasList}
                    isLoading={isLoadingLgas}
                    onSelect={setEditLga}
                  />
                </View>
              </View>
            ) : (
              <Text style={styles.infoText}>{userLocation || 'Location not set'}</Text>
            )}
          </View>
        </View>

        {/* Professional Information Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Professional Information</Text>

          <View style={styles.infoRow}>
            <Ionicons name="briefcase-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.infoText}>{accountType}</Text>
          </View>

          <TouchableOpacity
            style={styles.infoRow}
            activeOpacity={0.7}
            onPress={() => router.push('/(app)/verification')}
          >
            <Ionicons name="shield-checkmark-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={[styles.infoText, styles.linkText]}>{verificationStatus}</Text>
            <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
          </TouchableOpacity>
        </View>

        {/* Save / Cancel Buttons when Editing */}
        {isEditing && (
          <View style={styles.editActionRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              activeOpacity={0.8}
              onPress={() => setIsEditing(false)}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveBtn, isSavingProfile && { opacity: 0.7 }]}
              activeOpacity={0.85}
              onPress={handleSaveProfile}
              disabled={isSavingProfile}
            >
              {isSavingProfile ? (
                <ActivityIndicator color={Palette.neutrals.white} />
              ) : (
                <Text style={styles.saveBtnText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Bottom Action Button (Logout) */}
        {!isEditing && (
          <View style={styles.bottomButtonsRow}>
            <TouchableOpacity
              style={styles.logoutBtn}
              activeOpacity={0.85}
              onPress={handleLogoutPress}
            >
              <Text style={styles.logoutBtnText}>Logout</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SpacingScale.sm,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Palette.primary.darkGreen,
  },
  avatarPlaceholder: {
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Palette.primary.darkGreen,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  userName: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  editNameInput: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    borderBottomWidth: 1,
    borderBottomColor: Palette.primary.darkGreen,
    textAlign: 'center',
    minWidth: 160,
    paddingVertical: 2,
  },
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
  linkText: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P600',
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
    color: '#FFFFFF',
    fontSize: 11,
  },
  rightIcon: {
    marginLeft: 'auto',
  },
  editActionRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.sm,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  saveBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.xl,
  },
  logoutBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
