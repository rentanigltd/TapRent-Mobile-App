import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { setAccountType, setAuthSuccess, setTradeCategory } from '@/features/auth/authSlice';
import { useUpdateServiceProviderProfileMutation } from '@/services/serviceProviderApi';
import { useSwitchRoleMutation } from '@/services/userApi';
import { AccountRole } from '@/types/user';
import { saveAuthSession, updateStoredAuthUser } from '@/utils/authStorage';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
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
  const [updateServiceProviderProfile] = useUpdateServiceProviderProfileMutation();

  const [showSpOnboarding, setShowSpOnboarding] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<string>('');

  const executeRoleSwitch = async (roleItem: (typeof ROLES)[number], trade?: string) => {
    let apiSuccess = false;
    let switchedToken: string | undefined;
    let switchedRefreshToken: string | undefined;
    let returnedUserData: any;

    try {
      const res = await switchRoleApi({ target_role: roleItem.roleKey }).unwrap();
      console.log("this is the res", res)
      apiSuccess = true;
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

      modal.error({
        title: 'Error',
        message: String(errorMsg),
        confirmLabel: 'Complete Profile',
        cancelLabel: 'Cancel',
        onConfirm: () => {
          if (roleItem.roleKey === 'service_provider') {
            router.push('/(app)/verification/service-provider');
          } else {
            router.push({
              pathname: '/(app)/verification',
              params: { role: roleItem.roleKey },
            });
          }
        },
      });
      return;
    }


    if (trade) {
      dispatch(setTradeCategory(trade));
      try {
        const res = await updateServiceProviderProfile({
          category: trade,
          business_name: user?.name ? `${user.name} Services` : 'Artisan Services',
        }).unwrap();
        console.log("this is the res from update sp", res)
      } catch (e) {
        console.warn('Update SP profile trade error:', e);
      }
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
        // Execute after modal dismiss completes to avoid modal collision/auto-close
        setTimeout(() => {
          executeRoleSwitch(roleItem);
        }, 250);
      },
    });
  };

  const handleConfirmSpTrade = async () => {
    if (!selectedTrade) {
      toast.error('Please select your primary profession to proceed');
      return;
    }
    const spRole = ROLES.find((r) => r.id === 'Service Provider')!;
    setShowSpOnboarding(false);
    await executeRoleSwitch(spRole, selectedTrade);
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
              style={[styles.confirmBtn, !selectedTrade && styles.confirmBtnDisabled]}
              disabled={!selectedTrade}
              onPress={handleConfirmSpTrade}
              activeOpacity={0.8}
            >
              <Text style={styles.confirmBtnText}>Confirm Profession & Switch</Text>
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
    maxHeight: '85%',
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
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 6,
    marginBottom: 10,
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
