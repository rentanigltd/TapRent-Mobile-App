import { TenantApplicationCard } from '@/components/profile/tenant-invitations/TenantApplicationCard';
import { TenantInviteFormCard } from '@/components/profile/tenant-invitations/TenantInviteFormCard';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useTenantInvitations } from '@/hooks/useTenantInvitations';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TenantInvitationsScreen() {
  const {
    router,
    toast,
    inviteInput,
    setInviteInput,
    applications,
    handleSendInvite,
    handleUpdateStatus,
  } = useTenantInvitations();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tenant Applications</Text>
        <TouchableOpacity
          onPress={() => toast.info('Send direct digital lease invitations to your tenants.')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="mail-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Send Invitation Card */}
        <TenantInviteFormCard
          inviteInput={inviteInput}
          onInviteInputChange={setInviteInput}
          onSendInvite={handleSendInvite}
        />

        {/* Applications List */}
        <Text style={styles.listHeading}>Recent Tenant Applications</Text>

        <View style={styles.appList}>
          {applications.map((app) => (
            <TenantApplicationCard
              key={app.id}
              app={app}
              onUpdateStatus={handleUpdateStatus}
            />
          ))}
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
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  listHeading: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 6,
  },
  appList: {
    gap: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
});
