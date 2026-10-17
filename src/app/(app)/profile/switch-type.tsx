import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { setAccountType, setAuthSuccess, setTradeCategory } from '@/features/auth/authSlice';
import { useUpdateAgentProfileMutation } from '@/services/agentApi';
import { useUpdateLandlordProfileMutation } from '@/services/landlordApi';
import { useUpdateServiceProviderProfileMutation } from '@/services/serviceProviderApi';
import { useUpdateTenantProfileMutation } from '@/services/tenantApi';
import { useSwitchRoleMutation } from '@/services/userApi';
import { UpdateAgentProfilePayload } from '@/types/agent';
import { UpdateLandlordProfilePayload } from '@/types/landlord';
import { UpdateTenantProfilePayload } from '@/types/tenant';
import { AccountRole } from '@/types/user';
import { saveAuthSession, updateStoredAuthUser } from '@/utils/authStorage';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const TRADES = [
  'Plumbing',
  'Electrical Installation & Repair',
  'Carpentry & Furniture',
  'Painting & Decorating',
  'HVAC / Air Conditioning',
  'Cleaning & Janitorial',
  'Bricklaying & Masonry',
  'Generator Technician',
  'Welding & Metal Fabrication',
  'Fumigation & Pest Control',
  'Tiling & Flooring',
  'Solar & Inverter Engineering',
  'General Maintenance & Other',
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

const ROLES: { id: AccountRole; roleKey: string; title: string; description: string; icon: any }[] = [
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
  const { toast, modal } = useToast();
  const currentRole = useSelector(selectAccountType);
  const user = useSelector(selectUser);

  const [switchRoleApi, { isLoading: isSwitching }] = useSwitchRoleMutation();
  const [updateTenantProfile, { isLoading: isUpdatingTenant }] = useUpdateTenantProfileMutation();
  const [updateLandlordProfile, { isLoading: isUpdatingLandlord }] = useUpdateLandlordProfileMutation();
  const [updateAgentProfile, { isLoading: isUpdatingAgent }] = useUpdateAgentProfileMutation();
  const [updateServiceProviderProfile, { isLoading: isUpdatingSp }] = useUpdateServiceProviderProfileMutation();

  // Onboarding Modals State
  const [showSpOnboarding, setShowSpOnboarding] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<string>('');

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
          errorMsg.toLowerCase().includes('complete persona onboarding'));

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

    toast.success(`Switched active account role to ${roleItem.title}`);
    router.back();
  };

  const handleSelectRole = (roleItem: (typeof ROLES)[number]) => {
    if (roleItem.id === currentRole) {
      toast.info(`You are already currently using the ${roleItem.title} profile.`);
      return;
    }

    if (roleItem.id === 'Service Provider' && !user?.tradeCategory) {
      setShowSpOnboarding(true);
      return;
    }

    modal.info({
      title: 'Switch Profile',
      message: `Are you sure you want to switch to ${roleItem.title}?`,
      confirmLabel: 'Switch',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        setTimeout(() => {
          executeRoleSwitch(roleItem);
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
  const handleConfirmSpTrade = async () => {
    if (!selectedTrade) {
      toast.error('Please select your primary profession to proceed');
      return;
    }

    try {
      await updateServiceProviderProfile({
        category: selectedTrade.toLowerCase().replace(/\s+/g, '_'),
        business_name: user?.name ? `${user.name} Services` : 'Artisan Services',
      }).unwrap();

      setShowSpOnboarding(false);
      const spRole = ROLES.find((r) => r.id === 'Service Provider')!;
      await executeRoleSwitch(spRole, selectedTrade);
    } catch (err: any) {
      console.error('[SP Profile Setup Error]:', err);
      toast.error(err?.data?.error || err?.data?.message || err?.message || 'Failed to configure service provider trade');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Switch Account Type</Text>
        <View style={{ width: 22 }} />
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
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="home" size={24} color={Palette.primary.darkGreen} />
                <Text style={styles.modalTitle}>Set Up Tenant Profile</Text>
              </View>
              <TouchableOpacity onPress={() => setShowTenantOnboarding(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Please provide your employment and income details to complete your tenant persona profile.
            </Text>

            <ScrollView style={styles.modalScrollForm} showsVerticalScrollIndicator={false}>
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
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.confirmBtnText}>Save Profile & Switch to Tenant</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Landlord First-Time Persona Profile Setup Modal */}
      <Modal
        visible={showLandlordOnboarding}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLandlordOnboarding(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="business" size={24} color={Palette.primary.darkGreen} />
                <Text style={styles.modalTitle}>Set Up Landlord Profile</Text>
              </View>
              <TouchableOpacity onPress={() => setShowLandlordOnboarding(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Configure your landlord persona to start listing properties and managing tenants.
            </Text>

            <ScrollView style={styles.modalScrollForm} showsVerticalScrollIndicator={false}>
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
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.confirmBtnText}>Save Profile & Switch to Landlord</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Agent First-Time Persona Profile Setup Modal */}
      <Modal
        visible={showAgentOnboarding}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAgentOnboarding(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="people" size={24} color={Palette.primary.darkGreen} />
                <Text style={styles.modalTitle}>Set Up Agent Profile</Text>
              </View>
              <TouchableOpacity onPress={() => setShowAgentOnboarding(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Configure your agency profile details to start managing property listings and inspections.
            </Text>

            <ScrollView style={styles.modalScrollForm} showsVerticalScrollIndicator={false}>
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
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.confirmBtnText}>Save Profile & Switch to Agent</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Service Provider First-Time Switch Profession Modal */}
      <Modal
        visible={showSpOnboarding}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSpOnboarding(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="construct" size={24} color={Palette.primary.darkGreen} />
                <Text style={styles.modalTitle}>Select Your Trade</Text>
              </View>
              <TouchableOpacity onPress={() => setShowSpOnboarding(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <View style={styles.warningBox}>
              <Ionicons name="alert-circle" size={20} color="#B45309" />
              <Text style={styles.warningText}>
                Important: Once selected and submitted, your profession is permanently locked to your service provider profile and cannot be changed later.
              </Text>
            </View>

            <Text style={styles.modalSubtitle}>Select your primary line of trade:</Text>

            <ScrollView style={styles.tradeList} showsVerticalScrollIndicator={false}>
              {TRADES.map((trade) => {
                const isSelected = selectedTrade === trade;
                return (
                  <TouchableOpacity
                    key={trade}
                    style={[styles.tradeItem, isSelected && styles.tradeItemSelected]}
                    onPress={() => setSelectedTrade(trade)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                    />
                    <Text style={[styles.tradeText, isSelected && styles.tradeTextSelected]}>
                      {trade}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={[styles.confirmBtn, (!selectedTrade || isUpdatingSp) && styles.confirmBtnDisabled]}
              disabled={!selectedTrade || isUpdatingSp}
              onPress={handleConfirmSpTrade}
              activeOpacity={0.8}
            >
              {isUpdatingSp ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.confirmBtnText}>Confirm Profession & Switch</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FAFAF9',
    gap: SpacingScale.md,
  },
  roleCardActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  activeBadgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    color: Palette.neutrals.white,
  },
  roleDesc: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SpacingScale.lg,
    maxHeight: '88%',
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
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: SpacingScale.sm,
    gap: 8,
    marginVertical: SpacingScale.sm,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P500',
    color: '#92400E',
    lineHeight: 16,
  },
  modalSubtitle: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 4,
    marginBottom: 12,
    lineHeight: 18,
  },
  modalScrollForm: {
    maxHeight: 380,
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipPillActive: {
    backgroundColor: Palette.primary.paleGreen,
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
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  radioItemActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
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
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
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
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    gap: 4,
  },
  typeOptionCardActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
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
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  tradeList: {
    maxHeight: 280,
  },
  tradeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
    backgroundColor: '#F9FAFB',
  },
  tradeItemSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
  },
  tradeText: {
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  tradeTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  confirmBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  confirmBtnDisabled: {
    backgroundColor: Palette.neutrals.ash,
    opacity: 0.6,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'P700',
  },
});

