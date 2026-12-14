import { MatchAlertModal } from '@/components/home/MatchAlertModal';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useGetEntitlementsQuery } from '@/services/billingApi';
import {
  useDeleteMatchAlertMutation,
  useGetMatchAlertsQuery,
  useToggleMatchAlertMutation,
} from '@/services/matchAlertApi';
import { MatchAlert } from '@/types/matchAlert';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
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

  const { data: responseData, isLoading, isFetching, isError, refetch } = useGetMatchAlertsQuery();
  const { data: entitlementsRes } = useGetEntitlementsQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });
  const entitlementsList: any[] = Array.isArray(entitlementsRes)
    ? entitlementsRes
    : Array.isArray((entitlementsRes as any)?.data)
      ? (entitlementsRes as any).data
      : [];
  const hasMatchAlertUpgrade = entitlementsList.some(
    (e: any) =>
      (e.service_code === 'match_alerts' || e.service_code === 'prime_access') &&
      (e.has_access || e.status === 'active') &&
      e.status !== 'expired' &&
      e.status !== 'inactive'
  );
  const [toggleAlertApi] = useToggleMatchAlertMutation();
  const [deleteAlertApi] = useDeleteMatchAlertMutation();

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editingAlert, setEditingAlert] = useState<MatchAlert | null>(null);
  const [selectedAlertForAction, setSelectedAlertForAction] = useState<MatchAlert | null>(null);
  const [actionSheetVisible, setActionSheetVisible] = useState(false);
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
        toast.info('Active alerts limit reached. Upgrade to TAPRENT Premium for up to 10 alerts!');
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
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>Match Alerts</Text>

        <View style={styles.headerRightActions}>
          {hasMatchAlertUpgrade ? (
            <View
              style={[
                styles.upgradeHeaderBtn,
                {
                  backgroundColor: '#ECFDF5',
                  borderColor: '#A7F3D0',
                },
              ]}
            >
              <Ionicons name="checkmark-circle" size={14} color={Palette.primary.forestGreen} />
              <Text
                style={[
                  styles.upgradeHeaderBtnText,
                  { color: Palette.primary.forestGreen },
                ]}
              >
                Pro Active
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.upgradeHeaderBtn}
              onPress={() =>
                router.push({
                  pathname: '/(app)/profile/premium',
                  params: { serviceCode: 'match_alerts' },
                } as any)
              }
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Upgrade match alerts"
            >
              <Ionicons name="ribbon-outline" size={14} color={Palette.accent.darkGold} />
              <Text style={styles.upgradeHeaderBtnText}>Upgrade</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.headerAddBtn}
            onPress={() => {
              setEditingAlert(null);
              setCreateModalVisible(true);
            }}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Create new match alert"
          >
            <Ionicons name="add" size={24} color={Palette.primary.darkGreen} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.body}>
        {/* Info Banner */}
        <View style={styles.infoBox}>
          <Ionicons name="notifications-circle-outline" size={22} color={Palette.semantic.warning} />
          <Text style={styles.infoText}>
            Get notified the moment a property matching your preferences is listed.
          </Text>
        </View>

        {/* Section Header */}
        {alertsList.length > 0 && (
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeaderTitle}>Active Alerts</Text>
            <Text style={styles.sectionHeaderSubtitle}>
              {alertsList.filter((a) => a.is_active).length} of {alertsList.length} Active
            </Text>
          </View>
        )}

        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Loading match preferences...</Text>
          </View>
        ) : isError && alertsList.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={[styles.emptyIconCircle, { backgroundColor: Palette.semantic.warningBg }]}>
              <Ionicons name="cloud-offline-outline" size={36} color={Palette.semantic.warning} />
            </View>
            <Text style={styles.emptyTitle}>Unable to Load Match Alerts</Text>
            <Text style={styles.emptySub}>
              We couldn&apos;t load your saved match alerts right now. Please check your connection and try again.
            </Text>
            <TouchableOpacity
              style={styles.createAlertBtn}
              activeOpacity={0.85}
              onPress={() => refetch()}
              accessibilityRole="button"
              accessibilityLabel="Retry loading match alerts"
            >
              <Ionicons name="refresh-outline" size={18} color={Palette.neutrals.white} />
              <Text style={styles.createAlertBtnText}>Retry</Text>
            </TouchableOpacity>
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
                <Text style={styles.emptyTitle}>No Match Alerts</Text>
                <Text style={styles.emptySub}>
                  Set up alerts for your preferred location, property type, and budget.
                </Text>
                <TouchableOpacity
                  style={styles.createAlertBtn}
                  activeOpacity={0.85}
                  onPress={() => {
                    setEditingAlert(null);
                    setCreateModalVisible(true);
                  }}
                >
                  <Ionicons name="add-circle-outline" size={18} color={Palette.neutrals.white} />
                  <Text style={styles.createAlertBtnText}>Create New Match Alert</Text>
                </TouchableOpacity>
              </View>
            )}
            renderItem={({ item }) => {
              const isTogglingThis = togglingId === item.id;
              const formattedType =
                item.listing_type.charAt(0).toUpperCase() + item.listing_type.slice(1);
              const summaryTitle = `${formattedType}, ${item.state}, ${item.neighborhood || item.lga}`;

              return (
                <View style={[styles.alertCard, !item.is_active && styles.alertCardInactive]}>
                  {/* Card Top Row */}
                  <View style={styles.cardHeader}>
                    <View style={styles.titleGroup}>
                      {/* Live Status Dot Indicator */}
                      <View
                        style={[
                          styles.statusDot,
                          item.is_active ? styles.statusDotActive : styles.statusDotPaused,
                        ]}
                      />
                      <Text style={styles.alertTitle} numberOfLines={1}>
                        {summaryTitle}
                      </Text>
                      {item.is_subscribed_tier && (
                        <View style={styles.cardPremiumBadge}>
                          <Ionicons name="ribbon-outline" size={10} color={Palette.accent.darkGold} />
                          <Text style={styles.cardPremiumBadgeText}>Premium</Text>
                        </View>
                      )}
                    </View>

                    {/* 3-Dots Options Menu Button ⋮ */}
                    <TouchableOpacity
                      style={styles.moreOptionsBtn}
                      onPress={() => {
                        setSelectedAlertForAction(item);
                        setActionSheetVisible(true);
                      }}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="ellipsis-vertical" size={18} color={Palette.neutrals.charcoal} />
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

                    {Boolean(item.min_price && item.max_price) ? (
                      <View style={styles.chip}>
                        <Ionicons name="pricetag-outline" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.chipText}>
                          ₦{item.min_price?.toLocaleString()} - ₦{item.max_price?.toLocaleString()}
                        </Text>
                      </View>
                    ) : Boolean(item.max_price) ? (
                      <View style={styles.chip}>
                        <Ionicons name="pricetag-outline" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.chipText}>Max ₦{item.max_price?.toLocaleString()}</Text>
                      </View>
                    ) : null}

                    {Boolean(item.neighborhood) && (
                      <View style={styles.chip}>
                        <Ionicons name="navigate-outline" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.chipText}>{item.neighborhood}</Text>
                      </View>
                    )}

                    {Boolean(item.property_features?.min_bedrooms) && (
                      <View style={styles.chip}>
                        <Ionicons name="bed-outline" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.chipText}>
                          {item.property_features?.min_bedrooms} {item.property_features?.min_bedrooms === 1 ? 'Bed' : 'Beds'}
                        </Text>
                      </View>
                    )}

                    {Boolean(item.property_features?.furnishing) && (
                      <View style={styles.chip}>
                        <Ionicons name="sparkles-outline" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.chipText}>{item.property_features?.furnishing}</Text>
                      </View>
                    )}

                    {Boolean(item.amenities && item.amenities.length > 0) && (
                      <View style={styles.chip}>
                        <Ionicons name="checkmark-done-outline" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.chipText}>
                          {item.amenities![0]}
                          {item.amenities!.length > 1 ? ` +${item.amenities!.length - 1}` : ''}
                        </Text>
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
                          trackColor={{ false: Surface.inputBorder, true: Palette.primary.lightGreen }}
                          thumbColor={item.is_active ? Palette.primary.darkGreen : Palette.neutrals.ash}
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

      {/* 3-Dots Management Menu Bottom Sheet */}
      <Modal
        visible={actionSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setActionSheetVisible(false)}
      >
        <TouchableOpacity
          style={styles.sheetOverlay}
          activeOpacity={1}
          onPress={() => setActionSheetVisible(false)}
        >
          <View style={styles.sheetCard} onStartShouldSetResponder={() => true}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle} numberOfLines={1}>
                {selectedAlertForAction
                  ? `${selectedAlertForAction.listing_type.toUpperCase()}, ${selectedAlertForAction.state}, ${selectedAlertForAction.neighborhood || selectedAlertForAction.lga}`
                  : 'Manage Match Alert'}
              </Text>
              <TouchableOpacity onPress={() => setActionSheetVisible(false)}>
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            {/* Option 1: Edit Alert */}
            <TouchableOpacity
              style={styles.sheetOptionRow}
              activeOpacity={0.7}
              onPress={() => {
                const target = selectedAlertForAction;
                setActionSheetVisible(false);
                if (target) {
                  setEditingAlert(target);
                  setCreateModalVisible(true);
                }
              }}
            >
              <Ionicons name="create-outline" size={20} color={Palette.primary.darkGreen} />
              <Text style={styles.sheetOptionText}>Edit alert</Text>
            </TouchableOpacity>

            {/* Option 2: Cancel / Pause / Activate Alert */}
            <TouchableOpacity
              style={styles.sheetOptionRow}
              activeOpacity={0.7}
              onPress={() => {
                const target = selectedAlertForAction;
                setActionSheetVisible(false);
                if (target) {
                  handleToggleActive(target);
                }
              }}
            >
              <Ionicons
                name={selectedAlertForAction?.is_active ? "pause-circle-outline" : "play-circle-outline"}
                size={20}
                color={selectedAlertForAction?.is_active ? Palette.semantic.warning : Palette.primary.darkGreen}
              />
              <Text style={styles.sheetOptionText}>
                {selectedAlertForAction?.is_active ? "Cancel Alert (Pause)" : "Activate Alert"}
              </Text>
            </TouchableOpacity>

            {/* Option 3: Delete Alert */}
            <TouchableOpacity
              style={[styles.sheetOptionRow, { borderBottomWidth: 0 }]}
              activeOpacity={0.7}
              onPress={() => {
                const target = selectedAlertForAction;
                setActionSheetVisible(false);
                if (target) {
                  handleDeleteAlert(target);
                }
              }}
            >
              <Ionicons name="trash-outline" size={20} color={Palette.semantic.error} />
              <Text style={[styles.sheetOptionText, { color: Palette.semantic.error }]}>Delete alert</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Match Alert Creation / Edit Modal */}
      <MatchAlertModal
        visible={createModalVisible}
        alertToEdit={editingAlert}
        onClose={() => {
          setCreateModalVisible(false);
          setEditingAlert(null);
        }}
      />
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
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 18,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  upgradeHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
    backgroundColor: Palette.accent.paleGold,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
    borderWidth: 1,
    borderColor: Palette.accent.gold,
  },
  upgradeHeaderBtnText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.accent.darkGold,
    fontSize: 12,
  },
  headerAddBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  body: {
    flex: 1,
    backgroundColor: Surface.canvas,
    paddingTop: SpacingScale.md,
  },
  infoBox: {
    backgroundColor: Palette.semantic.warningBg,
    marginHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Palette.semantic.warningBorder,
  },
  infoText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.semantic.warning,
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    marginBottom: SpacingScale.xs + 2,
    marginTop: 4,
  },
  sectionHeaderTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 15,
  },
  sectionHeaderSubtitle: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 12,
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
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 10,
  },
  alertCardInactive: {
    backgroundColor: Surface.subtle,
    borderColor: Surface.hairline,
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
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: Radii.pill,
  },
  statusDotActive: {
    backgroundColor: Palette.semantic.successGreen,
  },
  statusDotPaused: {
    backgroundColor: Palette.neutrals.ash,
  },
  alertTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 14,
    flexShrink: 1,
  },
  cardPremiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Palette.accent.paleGold,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Palette.accent.gold,
  },
  cardPremiumBadgeText: {
    fontSize: 12,
    fontFamily: 'P700',
    color: Palette.accent.darkGold,
  },
  moreOptionsBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -8,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.subtle,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  chipText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ink,
    textTransform: 'capitalize',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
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
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySub: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  createAlertBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: Radii.md,
    gap: 8,
  },
  createAlertBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  /* 3-Dots Action Sheet Modal Styles */
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: Surface.card,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    padding: SpacingScale.lg,
    gap: SpacingScale.xs,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    marginBottom: 4,
  },
  sheetTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    marginRight: 10,
  },
  sheetOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  sheetOptionText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 14,
  },
});

