import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import { setAccountType } from '@/features/auth/authSlice';
import { updateStoredAuthUser } from '@/utils/authStorage';
import { useUpdateActiveRoleMutation } from '@/services/userApi';
import { AccountRole } from '@/types/user';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const ROLES: { id: AccountRole; roleKey: string; title: string; description: string; icon: any }[] = [
  {
    id: 'Tenant',
    roleKey: 'tenant',
    title: 'Tenant',
    description: 'Find verified properties, book inspections in escrow, access tenant vault & service requests.',
    icon: 'home-outline',
  },
  {
    id: 'Landlord',
    roleKey: 'landlord',
    title: 'Landlord',
    description: 'Direct listings (no agency fees), self-management inspection calendar & Hire an Agent delegation.',
    icon: 'business-outline',
  },
  {
    id: 'Agent',
    roleKey: 'agent',
    title: 'Agent',
    description: 'List with agency fees, listing analytics (opens/clicks), legal document templates & tenant invites.',
    icon: 'people-outline',
  },
  {
    id: 'Service Provider',
    roleKey: 'service_provider',
    title: 'Service Provider',
    description: 'Trade-isolated job alerts, direct client messaging for pricing negotiation & 30-day free trial.',
    icon: 'construct-outline',
  },
];

export default function SwitchTypeScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const currentRole = useSelector(selectAccountType);
  const [updateActiveRole] = useUpdateActiveRoleMutation();

  const handleSelectRole = (roleItem: typeof ROLES[number]) => {

    modal.info({
      title: 'Password Protected Switch',
      message: `Security Check: Are you sure you want to switch your active profile to ${roleItem.title}?`,
      confirmLabel: 'Switch',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        dispatch(setAccountType(roleItem.id));
        updateStoredAuthUser({
          role: roleItem.roleKey,
          active_role: roleItem.roleKey,
          accountType: roleItem.id,
        });
        toast.success(`Switched active account role to ${roleItem.title}`);

        try {
          await updateActiveRole({ active_role: roleItem.roleKey }).unwrap();
        } catch {
          // Revert if API fails
        } finally {
          router.back();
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
                style={[styles.roleCard, isActive && styles.roleCardActive]}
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
});
