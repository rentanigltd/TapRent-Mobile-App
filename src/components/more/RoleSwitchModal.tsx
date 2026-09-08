import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { setAccountType } from '@/features/auth/authSlice';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useDispatch } from 'react-redux';

export type AccountRole = 'Tenant' | 'Landlord/Agent' | 'Service Provider';

interface RoleSwitchModalProps {
  visible: boolean;
  currentRole: string;
  onClose: () => void;
}

const ROLES: { id: AccountRole; title: string; description: string; icon: any }[] = [
  {
    id: 'Tenant',
    title: 'Tenant',
    description: 'Find verified properties, message agents, book inspections, and rent with confidence.',
    icon: 'home-outline',
  },
  {
    id: 'Landlord/Agent',
    title: 'Landlord / Agent',
    description: 'List properties, manage tenancy agreements, schedule inspections, and verify applicants.',
    icon: 'business-outline',
  },
  {
    id: 'Service Provider',
    title: 'Service Provider',
    description: 'Offer maintenance, cleaning, moving, or artisan services to property managers & tenants.',
    icon: 'construct-outline',
  },
];

export const RoleSwitchModal: React.FC<RoleSwitchModalProps> = ({
  visible,
  currentRole,
  onClose,
}) => {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const handleSelectRole = (role: AccountRole) => {
    dispatch(setAccountType(role));
    toast.success(`Switched account type to ${role}`);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          
          <Text style={styles.title}>Switch Account Type</Text>
          <Text style={styles.subtitle}>
            Select a role to switch your view and active features. Terms & Conditions apply.
          </Text>

          <View style={styles.optionsList}>
            {ROLES.map((roleItem) => {
              const isActive = currentRole === roleItem.id;
              return (
                <TouchableOpacity
                  key={roleItem.id}
                  activeOpacity={0.8}
                  style={[styles.roleCard, isActive && styles.roleCardActive]}
                  onPress={() => handleSelectRole(roleItem.id)}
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
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: SpacingScale.lg,
    paddingTop: 12,
    paddingBottom: SpacingScale.xl,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: SpacingScale.md,
  },
  title: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginBottom: SpacingScale.lg,
    lineHeight: 18,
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
