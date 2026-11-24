import {
  normalizeServiceProviderCategory,
  preserveValidSubCategories,
  resolveServiceProviderCategory,
  SERVICE_PROVIDER_CATEGORIES,
} from '@/constants/serviceProviderTaxonomy';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { StatusBar } from 'expo-status-bar';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { setAccountType, setAuthSuccess, setTradeCategory } from '@/features/auth/authSlice';
import { useUpdateAgentProfileMutation } from '@/services/agentApi';
import { api } from '@/services/api';
import { useUpdateLandlordProfileMutation } from '@/services/landlordApi';
import {
  useGetServiceProviderProfileQuery,
  useUpdateServiceProviderProfileMutation,
} from '@/services/serviceProviderApi';
import { useUpdateTenantProfileMutation } from '@/services/tenantApi';
import { useGetUserProfileQuery, useSwitchRoleMutation } from '@/services/userApi';
import { UpdateAgentProfilePayload } from '@/types/agent';
import { JobCategory } from '@/types/job';
import { UpdateLandlordProfilePayload } from '@/types/landlord';
import { UpdateServiceProviderProfilePayload } from '@/types/service-provider';
import { UpdateTenantProfilePayload } from '@/types/tenant';
import { AccountRole, SwitchableBackendRole } from '@/types/user';
import { saveAuthSession, updateStoredAuthUser } from '@/utils/authStorage';
import { isSwitchableBackendRole } from '@/utils/roles';
import { resolveServiceProviderProfileState } from '@/utils/serviceProviderState';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const SP_CATEGORIES = SERVICE_PROVIDER_CATEGORIES.map((cat) => ({
  value: cat.id,
  label: cat.label,
  icon: cat.icon,
  desc: cat.description,
}));

const SP_EXPERIENCE_OPTIONS: { label: string; value: number }[] = [
  { label: '1 - 3 yrs', value: 2 },
  { label: '4 - 7 yrs', value: 5 },
  { label: '8 - 12 yrs', value: 10 },
  { label: '12+ yrs', value: 15 },
];

const SP_RADIUS_OPTIONS: { label: string; value: number }[] = [
  { label: '10 km', value: 10 },
  { label: '25 km (Std)', value: 25 },
  { label: '50 km', value: 50 },
  { label: '100 km', value: 100 },
];

const TENANT_EMPLOYMENT_STATUSES = [
  'Employed',
  'Self-Employed',
  'Business Owner',
  'Civil Servant',
  'Student',
  'Other',
];

const TENANT_INCOME_RANGES = [
  '₦50,000 - ₦150,000',
  '₦150,000 - ₦300,000',
  '₦300,000 - ₦500,000',
  '₦500,000 - ₦1,000,000',
  '₦1,000,000+',
];

const ROLES: { id: AccountRole; roleKey: SwitchableBackendRole; title: string; description: string; icon: any }[] = [
  {
    id: 'Tenant',
    roleKey: 'tenant',
    title: 'Tenant',
    description: 'Find verified properties, book escrow-protected inspections, and manage your tenancy.',
    icon: 'home-outline',
  },
  {
    id: 'Landlord',
    roleKey: 'landlord',
    title: 'Landlord',
    description: 'List properties directly with no agency fees, manage inspections, and delegate to verified agents.',
    icon: 'business-outline',
  },
  {
    id: 'Agent',
    roleKey: 'agent',
    title: 'Agent',
    description: 'List properties, charge agency fees, track viewings, and invite tenants.',
    icon: 'people-outline',
  },
  {
    id: 'Service Provider',
    roleKey: 'service_provider',
    title: 'Service Provider',
    description: 'Get job alerts for your trade, submit quotes, and message clients directly.',
    icon: 'construct-outline',
  },
];

export default function SwitchTypeScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { toast, modal } = useToast();
  const currentRole = useSelector(selectAccountType);
  const user = useSelector(selectUser);

  const [switchRoleApi, { isLoading: isSwitching }] = useSwitchRoleMutation();
  const [updateTenantProfile, { isLoading: isUpdatingTenant }] = useUpdateTenantProfileMutation();
  const [updateLandlordProfile, { isLoading: isUpdatingLandlord }] = useUpdateLandlordProfileMutation();
  const [updateAgentProfile, { isLoading: isUpdatingAgent }] = useUpdateAgentProfileMutation();
  const [updateServiceProviderProfile, { isLoading: isUpdatingSp }] = useUpdateServiceProviderProfileMutation();

  const {
    data: userProfileResponse,
    isLoading: isLoadingUserProfile,
    error: userProfileError,
    refetch: refetchUserProfile,
  } = useGetUserProfileQuery();

  const {
    data: spProfileResponse,
    isLoading: isLoadingSpProfile,
    error: spProfileError,
    refetch: refetchSpProfile,
  } = useGetServiceProviderProfileQuery();

  const spProfileData = spProfileResponse?.data;
  const spProfileState = resolveServiceProviderProfileState({
    generalData: userProfileResponse?.data,
    isLoadingUserProfile,
    userProfileError,
    serviceProviderData: spProfileData,
    isLoadingSpProfile,
    spProfileError,
  });

  // Onboarding Modals State
  const [showSpOnboarding, setShowSpOnboarding] = useState(false);
  const [spCategory, setSpCategory] = useState<JobCategory>(
    () => normalizeServiceProviderCategory(user?.tradeCategory) || 'plumbing'
  );
  const [spBusinessName, setSpBusinessName] = useState<string>('');
  const [spYearsExperience, setSpYearsExperience] = useState<number>(5);
  const [spServiceRadius, setSpServiceRadius] = useState<number>(25);
  const [spSubCategories, setSpSubCategories] = useState<string>('');

  // Sync backend Service Provider category into Redux and SecureStore when loaded
  useEffect(() => {
    if (spProfileData?.category) {
      const canonicalOrRaw =
        normalizeServiceProviderCategory(spProfileData.category) ||
        spProfileData.category;
      if (user?.tradeCategory !== canonicalOrRaw) {
        dispatch(setTradeCategory(canonicalOrRaw));
        updateStoredAuthUser({ tradeCategory: canonicalOrRaw });
      }
    }
  }, [spProfileData?.category, user?.tradeCategory, dispatch]);

  const [showTenantOnboarding, setShowTenantOnboarding] = useState(false);
  const [tenantEmployment, setTenantEmployment] = useState<string>('Employed');
  const [tenantIncome, setTenantIncome] = useState<string>('₦150,000 - ₦300,000');
  const [tenantEmergencyName, setTenantEmergencyName] = useState<string>('');
  const [tenantEmergencyPhone, setTenantEmergencyPhone] = useState<string>('');
  const [tenantEmergencyRelation, setTenantEmergencyRelation] = useState<string>('Sibling');

  const [showLandlordOnboarding, setShowLandlordOnboarding] = useState(false);
  const [isCorporateLandlord, setIsCorporateLandlord] = useState<boolean>(false);
  const [landlordCompanyName, setLandlordCompanyName] = useState<string>('');
  const [landlordTaxId, setLandlordTaxId] = useState<string>('');

  const [showAgentOnboarding, setShowAgentOnboarding] = useState(false);
  const [agentAgencyName, setAgentAgencyName] = useState<string>('');
  const [agentLicenseNumber, setAgentLicenseNumber] = useState<string>('');

  const openOnboardingForRole = (roleKey: string) => {
    if (roleKey === 'tenant') {
      setShowTenantOnboarding(true);
    } else if (roleKey === 'landlord') {
      setShowLandlordOnboarding(true);
    } else if (roleKey === 'agent') {
      setShowAgentOnboarding(true);
    } else if (roleKey === 'service_provider') {
      setShowSpOnboarding(true);
    }
  };

  const executeRoleSwitch = async (roleItem: (typeof ROLES)[number], trade?: string) => {
    let switchedToken: string | undefined;
    let switchedRefreshToken: string | undefined;
    let returnedUserData: any;

    try {
      const res = await switchRoleApi({ target_role: roleItem.roleKey }).unwrap();
      switchedToken = res?.data?.access_token || res?.data?.token;
      switchedRefreshToken = res?.data?.refresh_token;
      returnedUserData = res?.data?.user;
    } catch (err: any) {
      console.error('[Role Switch API Error]:', err);
      const errorMsg =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        'An error occurred';

      const isPersonaMissing =
        typeof errorMsg === 'string' &&
        (errorMsg.toLowerCase().includes('persona') ||
          errorMsg.toLowerCase().includes('not been created') ||
          errorMsg.toLowerCase().includes('not found') ||
          errorMsg.toLowerCase().includes('complete persona onboarding') ||
          errorMsg.toLowerCase().includes('profile required'));

      if (isPersonaMissing) {
        modal.info({
          title: 'Complete Profile',
          message: `To switch to ${roleItem.title}, please complete your ${roleItem.title.toLowerCase()} profile first.`,
          confirmLabel: 'Complete Profile',
          cancelLabel: 'Cancel',
          onConfirm: () => {
            setTimeout(() => {
              openOnboardingForRole(roleItem.roleKey);
            }, 250);
          },
        });
        return;
      }

      modal.error({
        title: 'Error',
        message: String(errorMsg),
        confirmLabel: 'OK',
      });
      return;
    }

    if (trade) {
      dispatch(setTradeCategory(trade));
    }

    if (switchedToken) {
      const updatedUserPayload = {
        ...user,
        ...returnedUserData,
        role: roleItem.roleKey,
        active_role: roleItem.roleKey,
        accountType: roleItem.id,
        tradeCategory: trade || user?.tradeCategory,
      };

      dispatch(
        setAuthSuccess({
          token: switchedToken,
          refreshToken: switchedRefreshToken,
          user: updatedUserPayload,
        })
      );
      await saveAuthSession({
        token: switchedToken,
        refreshToken: switchedRefreshToken,
        user: updatedUserPayload,
      });
    } else {
      dispatch(setAccountType(roleItem.id));
      await updateStoredAuthUser({
        role: roleItem.roleKey,
        active_role: roleItem.roleKey,
        accountType: roleItem.id,
        tradeCategory: trade || user?.tradeCategory,
      });
    }

    // Purge role-scoped application and persona caches so previous role data is never retained
    dispatch(
      api.util.invalidateTags([
        'Tenant',
        'Landlord',
        'Agent',
        'ServiceProvider',
      ])
    );

    toast.success(`Switched active account role to ${roleItem.title}`);
    router.back();
  };

  const handleSelectRole = (roleItem: (typeof ROLES)[number]) => {
    if (!isSwitchableBackendRole(roleItem.roleKey)) {
      modal.error({
        title: 'Role Switching Unavailable',
        message: 'This account role cannot be switched via persona switching.',
        confirmLabel: 'OK',
      });
      return;
    }

    if (roleItem.id === currentRole) {
      toast.info(`You are already currently using the ${roleItem.title} profile.`);
      return;
    }

    if (roleItem.id === 'Service Provider') {
      if (spProfileState === 'loading') {
        toast.info('Checking your Service Provider profile status...');
        return;
      }

      if (spProfileState === 'unauthorized') {
        modal.error({
          title: 'Session Expired',
          message: 'Unable to verify your Service Provider permissions. Please sign in again.',
          confirmLabel: 'OK',
        });
        return;
      }

      if (spProfileState === 'error') {
        modal.error({
          title: 'Connection Error',
          message:
            'Unable to verify your Service Provider profile right now. Please check your connection and retry.',
          confirmLabel: 'Retry',
          cancelLabel: 'Cancel',
          onConfirm: () => {
            refetchUserProfile();
            refetchSpProfile();
          },
        });
        return;
      }

      if (spProfileState === 'missing') {
        const defaultCat =
          normalizeServiceProviderCategory(user?.tradeCategory) || 'plumbing';
        setSpCategory(defaultCat);
        setShowSpOnboarding(true);
        return;
      }
    }

    const hydratedTradeCategory =
      roleItem.id === 'Service Provider'
        ? normalizeServiceProviderCategory(spProfileData?.category) ||
        spProfileData?.category ||
        normalizeServiceProviderCategory(user?.tradeCategory) ||
        user?.tradeCategory
        : undefined;

    modal.info({
      title: 'Switch Profile',
      message: `Are you sure you want to switch to ${roleItem.title}?`,
      confirmLabel: 'Switch',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        setTimeout(() => {
          executeRoleSwitch(roleItem, hydratedTradeCategory);
        }, 250);
      },
    });
  };

  // Complete Tenant Profile Handler (PUT /tenant/profile)
  const handleConfirmTenantProfile = async () => {
    if (!tenantEmployment) {
      toast.error('Please select your employment status');
      return;
    }
    if (!tenantIncome) {
      toast.error('Please select your monthly income range');
      return;
    }

    try {
      const payload: UpdateTenantProfilePayload = {
        employment_status: tenantEmployment,
        monthly_income_range: tenantIncome,
      };

      if (tenantEmergencyName.trim() && tenantEmergencyPhone.trim()) {
        payload.emergency_contact = {
          name: tenantEmergencyName.trim(),
          phone_number: tenantEmergencyPhone.trim(),
          relationship: tenantEmergencyRelation.trim() || 'Other',
          email: '',
        };
      }

      await updateTenantProfile(payload).unwrap();
      setShowTenantOnboarding(false);
      toast.success('Tenant profile created successfully');

      const tenantRole = ROLES.find((r) => r.roleKey === 'tenant')!;
      await executeRoleSwitch(tenantRole);
    } catch (err: any) {
      console.error('[Tenant Profile Setup Error]:', err);
      toast.error(err?.data?.error || err?.data?.message || err?.message || 'Failed to complete tenant profile');
    }
  };

  // Complete Landlord Profile Handler (PUT /landlord/profile)
  const handleConfirmLandlordProfile = async () => {
    try {
      const payload: UpdateLandlordProfilePayload = {
        is_corporate: isCorporateLandlord,
        company_name: landlordCompanyName.trim() || undefined,
        tax_id: landlordTaxId.trim() || undefined,
      };

      await updateLandlordProfile(payload).unwrap();
      setShowLandlordOnboarding(false);
      toast.success('Landlord profile created successfully');

      const landlordRole = ROLES.find((r) => r.roleKey === 'landlord')!;
      await executeRoleSwitch(landlordRole);
    } catch (err: any) {
      console.error('[Landlord Profile Setup Error]:', err);
      toast.error(err?.data?.error || err?.data?.message || err?.message || 'Failed to complete landlord profile');
    }
  };

  // Complete Agent Profile Handler (PUT /agent/profile)
  const handleConfirmAgentProfile = async () => {
    try {
      const payload: UpdateAgentProfilePayload = {
        agency_name: agentAgencyName.trim() || (user?.name ? `${user.name} Agency` : 'Independent Agency'),
        license_number: agentLicenseNumber.trim() || undefined,
      };

      await updateAgentProfile(payload).unwrap();
      setShowAgentOnboarding(false);
      toast.success('Agent profile created successfully');

      const agentRole = ROLES.find((r) => r.roleKey === 'agent')!;
      await executeRoleSwitch(agentRole);
    } catch (err: any) {
      console.error('[Agent Profile Setup Error]:', err);
      toast.error(err?.data?.error || err?.data?.message || err?.message || 'Failed to complete agent profile');
    }
  };

  // Complete Service Provider Profile Handler (PUT /service-provider/profile)
  const handleConfirmSpProfile = async () => {
    const categoryResolution = resolveServiceProviderCategory(spCategory);
    if (categoryResolution.status !== 'supported') {
      toast.error(
        categoryResolution.reason || 'Please select a supported primary trade category'
      );
      return;
    }

    const canonicalCategory = categoryResolution.category;

    const businessName =
      spBusinessName.trim() ||
      (user?.name ? `${user.name} Services` : 'Artisan Services');

    const subCats = preserveValidSubCategories(
      spSubCategories.split(','),
      spProfileData?.sub_categories
    );

    try {
      const payload: UpdateServiceProviderProfilePayload = {
        business_name: businessName,
        category: canonicalCategory,
        sub_categories: subCats,
        years_of_experience: spYearsExperience,
        service_radius_km: spServiceRadius,
        certifications: spProfileData?.certifications ?? [],
      };

      await updateServiceProviderProfile(payload).unwrap();
      setShowSpOnboarding(false);
      toast.success('Service provider profile created successfully');

      dispatch(setTradeCategory(canonicalCategory));
      await updateStoredAuthUser({ tradeCategory: canonicalCategory });

      const spRole = ROLES.find((r) => r.id === 'Service Provider')!;
      await executeRoleSwitch(spRole, canonicalCategory);
    } catch (err: any) {
      console.error('[SP Profile Setup Error]:', err);
      toast.error(
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to configure service provider profile'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Switch Account Type</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* <Text style={styles.subtitle}>
          Select a role to switch your view, access permissions, and active features. Password-protected multi-account switching.
        </Text> */}

        <View style={styles.optionsList}>
          {ROLES.map((roleItem) => {
            const isActive = currentRole === roleItem.id;
            return (
              <TouchableOpacity
                key={roleItem.id}
                activeOpacity={0.8}
                disabled={isSwitching}
                style={[
                  styles.roleCard,
                  isActive && styles.roleCardActive,
                  isSwitching && { opacity: 0.7 },
                ]}
                onPress={() => handleSelectRole(roleItem)}
              >
                <View style={[styles.iconCircle, isActive && styles.iconCircleActive]}>
                  <Ionicons
                    name={roleItem.icon}
                    size={22}
                    color={isActive ? Palette.neutrals.white : Palette.primary.darkGreen}
                  />
                </View>

                <View style={styles.roleTextGroup}>
                  <View style={styles.roleHeaderRow}>
                    <Text style={[styles.roleTitle, isActive && styles.roleTitleActive]}>
                      {roleItem.title}
                    </Text>
                    {isActive && (
                      <View style={styles.activeBadge}>
                        <Text style={styles.activeBadgeText}>Active</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.roleDesc}>{roleItem.description}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Tenant First-Time Persona Profile Setup Modal */}
      <Modal
        visible={showTenantOnboarding}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTenantOnboarding(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => {
              Keyboard.dismiss();
              setShowTenantOnboarding(false);
            }}
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            style={styles.keyboardContainer}
          >
            <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleRow}>
                  <Ionicons name="home" size={24} color={Palette.primary.darkGreen} />
                  <Text style={styles.modalTitle}>Set Up Tenant Profile</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowTenantOnboarding(false);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalSubtitle}>
                Please provide your employment and income details to complete your tenant persona profile.
              </Text>

              <ScrollView
                style={styles.modalScrollForm}
                contentContainerStyle={styles.modalScrollFormContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                {/* Employment Status */}
                <Text style={styles.fieldLabel}>Employment Status</Text>
                <View style={styles.chipsContainer}>
                  {TENANT_EMPLOYMENT_STATUSES.map((status) => {
                    const isSelected = tenantEmployment === status;
                    return (
                      <TouchableOpacity
                        key={status}
                        style={[styles.chipPill, isSelected && styles.chipPillActive]}
                        onPress={() => setTenantEmployment(status)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                          {status}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Monthly Income Range */}
                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Monthly Income Range</Text>
                <View style={styles.incomeList}>
                  {TENANT_INCOME_RANGES.map((range) => {
                    const isSelected = tenantIncome === range;
                    return (
                      <TouchableOpacity
                        key={range}
                        style={[styles.radioItem, isSelected && styles.radioItemActive]}
                        onPress={() => setTenantIncome(range)}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                          size={18}
                          color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                        />
                        <Text style={[styles.radioItemText, isSelected && styles.radioItemTextActive]}>
                          {range}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Optional Emergency Contact */}
                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Emergency Contact (Optional)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Contact Name (e.g. Neil Murray)"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={tenantEmergencyName}
                  onChangeText={setTenantEmergencyName}
                />
                <TextInput
                  style={[styles.textInput, { marginTop: 8 }]}
                  placeholder="Phone Number (e.g. +2348012345678)"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="phone-pad"
                  value={tenantEmergencyPhone}
                  onChangeText={setTenantEmergencyPhone}
                />
                <TextInput
                  style={[styles.textInput, { marginTop: 8 }]}
                  placeholder="Relationship (e.g. Sibling, Spouse, Parent)"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={tenantEmergencyRelation}
                  onChangeText={setTenantEmergencyRelation}
                />
              </ScrollView>

              <TouchableOpacity
                style={[styles.confirmBtn, isUpdatingTenant && styles.confirmBtnDisabled]}
                disabled={isUpdatingTenant}
                onPress={handleConfirmTenantProfile}
                activeOpacity={0.8}
              >
                {isUpdatingTenant ? (
                  <ActivityIndicator color={Palette.neutrals.white} size="small" />
                ) : (
                  <Text style={styles.confirmBtnText}>Save Profile & Switch to Tenant</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Landlord First-Time Persona Profile Setup Modal */}
      <Modal
        visible={showLandlordOnboarding}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLandlordOnboarding(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => {
              Keyboard.dismiss();
              setShowLandlordOnboarding(false);
            }}
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            style={styles.keyboardContainer}
          >
            <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleRow}>
                  <Ionicons name="business" size={24} color={Palette.primary.darkGreen} />
                  <Text style={styles.modalTitle}>Set Up Landlord Profile</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowLandlordOnboarding(false);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalSubtitle}>
                Configure your landlord persona to start listing properties and managing tenants.
              </Text>

              <ScrollView
                style={styles.modalScrollForm}
                contentContainerStyle={styles.modalScrollFormContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                {/* Landlord Account Type */}
                <Text style={styles.fieldLabel}>Landlord Category</Text>
                <View style={styles.typeSelectorRow}>
                  <TouchableOpacity
                    style={[styles.typeOptionCard, !isCorporateLandlord && styles.typeOptionCardActive]}
                    onPress={() => setIsCorporateLandlord(false)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="person-outline"
                      size={22}
                      color={!isCorporateLandlord ? Palette.primary.darkGreen : Palette.neutrals.ash}
                    />
                    <Text style={[styles.typeOptionTitle, !isCorporateLandlord && styles.typeOptionTitleActive]}>
                      Individual
                    </Text>
                    <Text style={styles.typeOptionDesc}>Private property owner</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.typeOptionCard, isCorporateLandlord && styles.typeOptionCardActive]}
                    onPress={() => setIsCorporateLandlord(true)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="business-outline"
                      size={22}
                      color={isCorporateLandlord ? Palette.primary.darkGreen : Palette.neutrals.ash}
                    />
                    <Text style={[styles.typeOptionTitle, isCorporateLandlord && styles.typeOptionTitleActive]}>
                      Corporate
                    </Text>
                    <Text style={styles.typeOptionDesc}>Company or real estate firm</Text>
                  </TouchableOpacity>
                </View>

                {/* Company Name */}
                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>
                  {isCorporateLandlord ? 'Company / Business Name' : 'Company / Brand Name (Optional)'}
                </Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Apex Property Investments Ltd"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={landlordCompanyName}
                  onChangeText={setLandlordCompanyName}
                />

                {/* Tax ID / CAC */}
                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Tax ID / CAC Reg. No (Optional)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. RC-1234567 or TIN"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={landlordTaxId}
                  onChangeText={setLandlordTaxId}
                />
              </ScrollView>

              <TouchableOpacity
                style={[styles.confirmBtn, isUpdatingLandlord && styles.confirmBtnDisabled]}
                disabled={isUpdatingLandlord}
                onPress={handleConfirmLandlordProfile}
                activeOpacity={0.8}
              >
                {isUpdatingLandlord ? (
                  <ActivityIndicator color={Palette.neutrals.white} size="small" />
                ) : (
                  <Text style={styles.confirmBtnText}>Save Profile & Switch to Landlord</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Agent First-Time Persona Profile Setup Modal */}
      <Modal
        visible={showAgentOnboarding}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAgentOnboarding(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => {
              Keyboard.dismiss();
              setShowAgentOnboarding(false);
            }}
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            style={styles.keyboardContainer}
          >
            <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleRow}>
                  <Ionicons name="people" size={24} color={Palette.primary.darkGreen} />
                  <Text style={styles.modalTitle}>Set Up Agent Profile</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowAgentOnboarding(false);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalSubtitle}>
                Configure your agency profile details to start managing property listings and inspections.
              </Text>

              <ScrollView
                style={styles.modalScrollForm}
                contentContainerStyle={styles.modalScrollFormContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                <Text style={styles.fieldLabel}>Agency / Business Name</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder={user?.name ? `${user.name} Agency` : 'e.g. Prime Realty Group'}
                  placeholderTextColor={Palette.neutrals.ash}
                  value={agentAgencyName}
                  onChangeText={setAgentAgencyName}
                />

                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>License / CAC Number (Optional)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. AG-78902 or CAC-998822"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={agentLicenseNumber}
                  onChangeText={setAgentLicenseNumber}
                />
              </ScrollView>

              <TouchableOpacity
                style={[styles.confirmBtn, isUpdatingAgent && styles.confirmBtnDisabled]}
                disabled={isUpdatingAgent}
                onPress={handleConfirmAgentProfile}
                activeOpacity={0.8}
              >
                {isUpdatingAgent ? (
                  <ActivityIndicator color={Palette.neutrals.white} size="small" />
                ) : (
                  <Text style={styles.confirmBtnText}>Save Profile & Switch to Agent</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Service Provider First-Time Persona Profile Setup Modal */}
      <Modal
        visible={showSpOnboarding}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSpOnboarding(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => {
              Keyboard.dismiss();
              setShowSpOnboarding(false);
            }}
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            style={styles.keyboardContainer}
          >
            <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleRow}>
                  <Ionicons name="construct" size={24} color={Palette.primary.darkGreen} />
                  <Text style={styles.modalTitle}>Set Up Service Provider Profile</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowSpOnboarding(false);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
                </TouchableOpacity>
              </View>

              <View style={styles.warningBox}>
                <Ionicons name="alert-circle" size={20} color={Palette.semantic.warning} />
                <Text style={styles.warningText}>
                  Important: Once submitted, your primary trade category is permanently locked to your artisan profile and cannot be modified.
                </Text>
              </View>

              <Text style={styles.modalSubtitle}>
                Configure your artisan details to receive relevant local job alerts and submit quotes.
              </Text>

              <ScrollView
                style={styles.modalScrollForm}
                contentContainerStyle={styles.modalScrollFormContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                {/* Primary Trade Category */}
                <Text style={styles.fieldLabel}>Primary Trade Category *</Text>
                <View style={styles.spCategoriesGrid}>
                  {SP_CATEGORIES.map((cat) => {
                    const isSelected = spCategory === cat.value;
                    return (
                      <TouchableOpacity
                        key={cat.value}
                        style={[styles.spCategoryCard, isSelected && styles.spCategoryCardActive]}
                        onPress={() => setSpCategory(cat.value)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.spCategoryIconBox, isSelected && styles.spCategoryIconBoxActive]}>
                          <Ionicons
                            name={cat.icon as any}
                            size={18}
                            color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ink}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.spCategoryTitle, isSelected && styles.spCategoryTitleActive]}>
                            {cat.label}
                          </Text>
                          <Text style={styles.spCategoryDesc} numberOfLines={1}>
                            {cat.desc}
                          </Text>
                        </View>
                        <Ionicons
                          name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                          size={18}
                          color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                        />
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Business Name */}
                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Business / Trade Name</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder={user?.name ? `${user.name} Services` : 'e.g. Apex Plumbing Works'}
                  placeholderTextColor={Palette.neutrals.ash}
                  value={spBusinessName}
                  onChangeText={setSpBusinessName}
                />

                {/* Years of Experience */}
                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Years of Experience</Text>
                <View style={styles.chipsContainer}>
                  {SP_EXPERIENCE_OPTIONS.map((exp) => {
                    const isSelected = spYearsExperience === exp.value;
                    return (
                      <TouchableOpacity
                        key={exp.label}
                        style={[styles.chipPill, isSelected && styles.chipPillActive]}
                        onPress={() => setSpYearsExperience(exp.value)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                          {exp.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Service Radius */}
                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Service Coverage Radius</Text>
                <View style={styles.chipsContainer}>
                  {SP_RADIUS_OPTIONS.map((rad) => {
                    const isSelected = spServiceRadius === rad.value;
                    return (
                      <TouchableOpacity
                        key={rad.label}
                        style={[styles.chipPill, isSelected && styles.chipPillActive]}
                        onPress={() => setSpServiceRadius(rad.value)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                          {rad.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Specializations / Sub-categories */}
                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Specializations / Sub-skills (Optional)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Pipe fitting, Water heater, Drain clearing"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={spSubCategories}
                  onChangeText={setSpSubCategories}
                />
              </ScrollView>

              <TouchableOpacity
                style={[styles.confirmBtn, isUpdatingSp && styles.confirmBtnDisabled]}
                disabled={isUpdatingSp}
                onPress={handleConfirmSpProfile}
                activeOpacity={0.8}
              >
                {isUpdatingSp ? (
                  <ActivityIndicator color={Palette.neutrals.white} size="small" />
                ) : (
                  <Text style={styles.confirmBtnText}>Save Profile & Switch to Service Provider</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerSpacer: {
    width: TouchTarget.min,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  subtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 18,
    marginBottom: SpacingScale.sm,
  },
  optionsList: {
    gap: SpacingScale.md,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SpacingScale.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.card,
    gap: SpacingScale.md,
  },
  roleCardActive: {
    borderColor: Palette.primary.darkGreen,
    borderWidth: 1.5,
    backgroundColor: Surface.tint,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  iconCircleActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  roleTextGroup: {
    flex: 1,
  },
  roleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  roleTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  roleTitleActive: {
    color: Palette.primary.darkGreen,
  },
  activeBadge: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  activeBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  roleDesc: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    lineHeight: 17,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  keyboardContainer: {
    width: '100%',
    justifyContent: 'flex-end',
    maxHeight: '92%',
  },
  modalCard: {
    width: '100%',
    backgroundColor: Surface.card,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.lg,
    maxHeight: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.sm,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.semantic.warningBg,
    borderWidth: 1,
    borderColor: Palette.semantic.warningBorder,
    borderRadius: Radii.md,
    padding: SpacingScale.sm,
    gap: 8,
    marginVertical: SpacingScale.sm,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.semantic.warning,
    lineHeight: 17,
  },
  modalSubtitle: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    marginTop: 4,
    marginBottom: 12,
    lineHeight: 19,
  },
  modalScrollForm: {
    flexShrink: 1,
  },
  modalScrollFormContent: {
    paddingBottom: 100,
  },
  fieldLabel: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 8,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  chipPill: {
    minHeight: TouchTarget.min,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipPillActive: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.darkGreen,
  },
  chipText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  chipTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  incomeList: {
    gap: 6,
    marginBottom: 4,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.subtle,
  },
  radioItemActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Surface.tint,
  },
  radioItemText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  radioItemTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  textInput: {
    minHeight: 48,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    backgroundColor: Surface.subtle,
    paddingHorizontal: 14,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  typeSelectorRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  typeOptionCard: {
    flex: 1,
    padding: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    gap: 4,
  },
  typeOptionCardActive: {
    borderColor: Palette.primary.darkGreen,
    borderWidth: 1.5,
    backgroundColor: Surface.tint,
  },
  typeOptionTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  typeOptionTitleActive: {
    color: Palette.primary.darkGreen,
  },
  typeOptionDesc: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  spCategoriesGrid: {
    gap: 8,
    marginBottom: 4,
  },
  spCategoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.subtle,
    gap: 10,
  },
  spCategoryCardActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Surface.tint,
  },
  spCategoryIconBox: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Surface.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  spCategoryIconBoxActive: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.darkGreen,
  },
  spCategoryTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  spCategoryTitleActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  spCategoryDesc: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  confirmBtn: {
    backgroundColor: Palette.primary.darkGreen,
    minHeight: 50,
    paddingVertical: 14,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  confirmBtnDisabled: {
    backgroundColor: Palette.neutrals.ash,
    opacity: 0.6,
  },
  confirmBtnText: {
    color: Palette.neutrals.white,
    fontSize: 15,
    fontFamily: 'P700',
  },
});

