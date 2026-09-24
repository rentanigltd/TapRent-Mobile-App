import { TenantApplicationCard } from '@/components/profile/tenant-invitations/TenantApplicationCard';
import { TenantInviteFormCard } from '@/components/profile/tenant-invitations/TenantInviteFormCard';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useTenantInvitations } from '@/hooks/useTenantInvitations';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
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
    isLoading,
    handleSendInvite,
    handleUpdateStatus,
    refetch,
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refetch}
            tintColor={Palette.primary.darkGreen}
            colors={[Palette.primary.darkGreen]}
          />
        }
      >
        {/* Send Invitation Card */}
        <TenantInviteFormCard
          inviteInput={inviteInput}
          onInviteInputChange={setInviteInput}
          onSendInvite={handleSendInvite}
        />

        {/* Applications List Header */}
        <View style={styles.listHeadingRow}>
          <Text style={styles.listHeading}>Recent Applications</Text>
          {applications.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{applications.length}</Text>
            </View>
          )}
        </View>

        {isLoading && applications.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Fetching applications...</Text>
          </View>
        ) : applications.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconBox}>
              <Ionicons name="document-text-outline" size={32} color={Palette.primary.darkGreen} />
            </View>
            <Text style={styles.emptyTitle}>No Applications Yet</Text>
            <Text style={styles.emptySub}>
              Prospective tenants who apply to your listed properties will appear here for your review and approval.
            </Text>
          </View>
        ) : (
          <View style={styles.appList}>
            {applications.map((app) => (
              <TenantApplicationCard
                key={app.id}
                app={app}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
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
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  listHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  listHeading: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  countBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  countBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  appList: {
    gap: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: SpacingScale.xl,
  },
  loadingText: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
  },
  emptyCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 8,
    marginVertical: SpacingScale.sm,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  emptySub: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: SpacingScale.md,
  },
});
