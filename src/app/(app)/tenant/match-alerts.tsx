import { MatchAlertModal } from '@/components/home/MatchAlertModal';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  useDeleteMatchAlertMutation,
  useGetMatchAlertsQuery,
  useToggleMatchAlertMutation,
} from '@/services/matchAlertApi';
import { MatchAlert } from '@/types/matchAlert';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TenantMatchAlertsScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const { data: responseData, isLoading, isFetching, refetch } = useGetMatchAlertsQuery();
  const [toggleAlertApi] = useToggleMatchAlertMutation();
  const [deleteAlertApi] = useDeleteMatchAlertMutation();

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const rawAlerts = responseData?.data;
  const alertsList: MatchAlert[] = Array.isArray(rawAlerts)
    ? rawAlerts
    : rawAlerts && typeof rawAlerts === 'object' && Array.isArray((rawAlerts as any).match_alerts)
    ? (rawAlerts as any).match_alerts
    : [];

  const handleToggleActive = async (alert: MatchAlert) => {
    try {
      setTogglingId(alert.id);
      const res = await toggleAlertApi(alert.id).unwrap();
      const nextActive = res?.data?.is_active ?? !alert.is_active;
      toast.success(`Match alert ${nextActive ? 'activated' : 'paused'} successfully`);
    } catch (err: any) {
      const errorMsg = err?.data?.message || err?.data?.error || 'Failed to update alert';
      if (err?.status === 403) {
        toast.info('Active alerts limit reached. Upgrade to Renta Premium for up to 10 alerts!');
      } else {
        modal.error({
          title: "Error",
          message: errorMsg,
        });
      }
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteAlert = (alert: MatchAlert) => {
    modal.error({
      title: 'Delete Match Alert',
      message: `Are you sure you want to delete "${alert.title}"?`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          await deleteAlertApi(alert.id).unwrap();
          modal.success({
            title: "Success",
            message: 'Match alert deleted successfully',
          });
        } catch (err: any) {
          modal.error({
            title: "Error",
            message: err?.data?.message || 'Failed to delete match alert',
          });
        }
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Saved Match Alerts</Text>

        <TouchableOpacity
          style={styles.headerAddBtn}
          onPress={() => setCreateModalVisible(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {/* Info Banner */}
        <View style={styles.infoBox}>
          <Ionicons name="notifications-circle-outline" size={22} color="#92400E" />
          <Text style={styles.infoText}>
            Renta automatically monitors new listings and sends instant push & email alerts the moment a matching property is posted!
          </Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Loading match preferences...</Text>
          </View>
        ) : (
          <FlatList
            data={alertsList}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={isFetching} onRefresh={refetch} colors={[Palette.primary.darkGreen]} />
            }
            ListEmptyComponent={() => (
              <View style={styles.emptyBox}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons name="notifications-off-outline" size={42} color={Palette.primary.darkGreen} />
                </View>
                <Text style={styles.emptyTitle}>No Active Match Alerts</Text>
                <Text style={styles.emptySub}>
                  Set up instant alerts for your preferred state, LGA, property category, and budget.
                </Text>
                <TouchableOpacity
                  style={styles.createAlertBtn}
                  activeOpacity={0.85}
                  onPress={() => setCreateModalVisible(true)}
                >
                  <Ionicons name="add-circle-outline" size={18} color={Palette.neutrals.white} />
                  <Text style={styles.createAlertBtnText}>Create New Match Alert</Text>
                </TouchableOpacity>
              </View>
            )}
            renderItem={({ item }) => {
              const isTogglingThis = togglingId === item.id;

              return (
                <View style={[styles.alertCard, !item.is_active && styles.alertCardInactive]}>
                  {/* Card Top Row */}
                  <View style={styles.cardHeader}>
                    <View style={styles.titleGroup}>
                      <Text style={styles.alertTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <View style={[styles.statusBadge, item.is_active ? styles.badgeActive : styles.badgePaused]}>
                        <Text style={[styles.statusBadgeText, item.is_active ? styles.statusActiveText : styles.statusPausedText]}>
                          {item.is_active ? 'Active' : 'Paused'}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => handleDeleteAlert(item)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>

                  {/* Chips Meta Row */}
                  <View style={styles.chipsRow}>
                    <View style={styles.chip}>
                      <Ionicons name="location-outline" size={12} color={Palette.primary.darkGreen} />
                      <Text style={styles.chipText}>{item.lga}, {item.state}</Text>
                    </View>

                    <View style={styles.chip}>
                      <Ionicons name="home-outline" size={12} color={Palette.primary.darkGreen} />
                      <Text style={styles.chipText}>{item.listing_type}</Text>
                    </View>

                    {Boolean(item.max_price) && (
                      <View style={styles.chip}>
                        <Ionicons name="pricetag-outline" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.chipText}>Max ₦{item.max_price?.toLocaleString()}</Text>
                      </View>
                    )}

                    {Boolean(item.neighborhood) && (
                      <View style={styles.chip}>
                        <Ionicons name="navigate-outline" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.chipText}>{item.neighborhood}</Text>
                      </View>
                    )}
                  </View>

                  {/* Bottom Actions Row */}
                  <View style={styles.cardFooter}>
                    <Text style={styles.footerLabel}>
                      {item.is_active ? 'Notifications Enabled' : 'Alerts Paused'}
                    </Text>

                    <View style={styles.switchWrapper}>
                      {isTogglingThis ? (
                        <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                      ) : (
                        <Switch
                          value={item.is_active}
                          onValueChange={() => handleToggleActive(item)}
                          trackColor={{ false: '#D1D5DB', true: '#A7F3D0' }}
                          thumbColor={item.is_active ? Palette.primary.darkGreen : '#9CA3AF'}
                        />
                      )}
                    </View>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>

      {/* Match Alert Creation Modal */}
      <MatchAlertModal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
      />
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
    padding: SpacingScale.xs,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 18,
  },
  headerAddBtn: {
    padding: SpacingScale.xs,
  },
  body: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
    paddingTop: SpacingScale.md,
  },
  infoBox: {
    backgroundColor: '#FEF3C7',
    marginHorizontal: SpacingScale.md,
    borderRadius: 12,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  infoText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: '#92400E',
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  listContent: {
    paddingHorizontal: SpacingScale.md,
    paddingBottom: 100,
    gap: SpacingScale.md,
  },
  alertCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    gap: 10,
  },
  alertCardInactive: {
    backgroundColor: '#F9FAFB',
    borderColor: '#F3F4F6',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
  },
  alertTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 15,
    flexShrink: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeActive: {
    backgroundColor: '#EAF2EC',
  },
  badgePaused: {
    backgroundColor: '#F3F4F6',
  },
  statusBadgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
  },
  statusActiveText: {
    color: Palette.primary.darkGreen,
  },
  statusPausedText: {
    color: '#6B7280',
  },
  deleteBtn: {
    padding: 4,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  chipText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.neutrals.ink,
    textTransform: 'capitalize',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  footerLabel: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  switchWrapper: {
    justifyContent: 'center',
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 50,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 6,
  },
  emptySub: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  createAlertBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  createAlertBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
