import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectRefreshToken, selectUser } from '@/features/auth/authSelectors';
import { logout, updateUserProfile } from '@/features/auth/authSlice';
import { useGetTenantProfileQuery, useLogoutMutation } from '@/services/authApi';
import { useDeleteUserAccountMutation, useGetUserProfileQuery } from '@/services/userApi';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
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
  const [deleteAccountApi] = useDeleteUserAccountMutation();
  const { data: generalProfileRes } = useGetUserProfileQuery();
  const generalData = generalProfileRes?.data;

  const { data: tenantProfileRes } = useGetTenantProfileQuery(undefined, {
    skip: (generalData?.active_role || user?.activeRole || accountType?.toLowerCase()) !== 'tenant',
  });
  const tenantData = tenantProfileRes?.data;

  useEffect(() => {
    if (generalData) {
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
    }
  }, [generalData, dispatch]);

  const userName = generalData?.full_name || tenantData?.full_name || user?.name || 'User';
  const userEmail = generalData?.email || tenantData?.email || user?.email || 'No email provided';
  const userPhone = generalData?.phone_number || tenantData?.phone_number || user?.phone || 'No phone number';
  const userAvatar = generalData?.kyc?.avatar_url || tenantData?.avatar_url || tenantData?.profile_image_url || user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80';
  const userLocation = (generalData?.kyc?.lga && generalData?.kyc?.state)
    ? `${generalData.kyc.lga}, ${generalData.kyc.state}${generalData.kyc.country ? `, ${generalData.kyc.country}` : ''}`
    : (tenantData?.lga && tenantData?.state)
    ? `${tenantData.lga}, ${tenantData.state}${tenantData.country ? `, ${tenantData.country}` : ''}`
    : 'Agbowo, Ibadan, Oyo state';

  const rawKycStatus = generalData?.kyc?.verification_status || tenantData?.verification_status;
  const verificationStatus = rawKycStatus
    ? `KYC Identity ${rawKycStatus.charAt(0).toUpperCase() + rawKycStatus.slice(1)}`
    : 'KYC Identity Verified';

  const handleOpenWallet = () => {
    router.push('/(app)/wallet');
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

  const handleDeletePress = () => {
    modal.error({
      title: 'Delete Account',
      message: 'Are you sure you want to delete your account? This action cannot be undone.',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          await deleteAccountApi().unwrap();
        } catch (error) {
          console.warn('Delete account error:', error);
        } finally {
          dispatch(logout());
          toast.error('Account deleted successfully.');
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
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="checkmark-sharp" size={20} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Avatar Hero */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Image source={{ uri: userAvatar }} style={styles.avatarImage} />
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
            </View>
          </View>
          <Text style={styles.userName}>{userName}</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Ionicons key={i} name="star" size={16} color="#F59E0B" />
            ))}
          </View>
        </View>

        {/* Basic Information Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Basic Information</Text>

          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.infoText}>{userName}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.infoText}>{userPhone}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.infoText}>{userEmail}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.infoText}>{userLocation}</Text>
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

          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.infoText}>Active 8am - 8pm Daily</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="ribbon-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.infoText}>10 Deals Completed</Text>
          </View>

          {/* Wallet Row item */}
          <TouchableOpacity style={styles.infoRow} activeOpacity={0.7} onPress={handleOpenWallet}>
            <Ionicons name="wallet-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.walletTextWrapper}>
              <Text style={styles.walletLabel}>My Wallet / 9 active plans</Text>
              <Text style={styles.walletAmount}>₦3,500.00</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} />
          </TouchableOpacity>
        </View>

        {/* Bottom Action Buttons (Logout & Delete) */}
        <View style={styles.bottomButtonsRow}>
          <TouchableOpacity
            style={styles.logoutBtn}
            activeOpacity={0.85}
            onPress={handleLogoutPress}
          >
            <Text style={styles.logoutBtnText}>Logout</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteBtn}
            activeOpacity={0.85}
            onPress={handleDeletePress}
          >
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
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
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  cardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
    marginBottom: 4,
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
  },
  linkText: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P600',
  },
  rightIcon: {
    marginLeft: 'auto',
  },
  walletTextWrapper: {
    flex: 1,
  },
  walletLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  walletAmount: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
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
  deleteBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
