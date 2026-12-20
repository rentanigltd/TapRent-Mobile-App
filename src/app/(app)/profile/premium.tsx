import { PaystackCheckoutModal } from '@/components/billing';
import { EmptyState } from '@/components/ui/empty-state';
import {
  CategoryFilterChips,
  EntitlementCard,
  PlanCard,
  SubscriptionSummaryCard,
} from '@/components/wallet';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import { NIGERIA_STATES } from '@/services/locationApi';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SubscriptionsAndServicesScreen() {
  const {
    router,
    user,
    accountType,
    activeTab,
    setActiveTab,
    selectedCategory,
    setSelectedCategory,
    selectedState,
    setSelectedState,
    isCatalogFetching,
    checkingOutPlanId,
    entitlements,
    subscriptions,
    handleCancelSubscription,
    isEntitlementsLoading,
    isEntitlementsError,
    isCatalogLoading,
    isCatalogError,
    isSubscriptionsError,
    isWalletLoaded,
    walletAvailableBalance,
    isWalletFrozen,
    refetchEntitlements,
    refetchCatalog,
    refetchSubscriptions,
    isRefreshing,
    activeCount,
    filteredPlans,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    selectedPlanForCheckout,
    handleRefresh,
    handleCheckout,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
    verifyEntitlement,
    modal,
  } = useSubscriptions();

  const [isStateModalVisible, setIsStateModalVisible] = useState(false);

  const handleSelectServiceForUpgrade = (serviceCode: string) => {
    setSelectedCategory(serviceCode);
    setActiveTab('catalog');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      {/* Architectural Calm Header */}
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

        <Text style={styles.headerTitle} accessibilityRole="header">
          Subscriptions
        </Text>

        <View style={styles.headerAvatarWrap}>
          <UserAvatar
            name={user?.name || 'User'}
            avatarUrl={user?.avatar || ''}
            size={32}
          />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.primary.forestGreen}
            colors={[Palette.primary.forestGreen]}
          />
        }
      >
        {/* Summary Card with Tab Switcher */}
        <SubscriptionSummaryCard
          activeCount={activeCount}
          totalServicesCount={entitlements.length}
          accountType={accountType}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {/* Read-Only Authoritative Wallet Balance Context (shown only when loaded) */}
        {isWalletLoaded && (
          <TouchableOpacity
            style={styles.walletContextStrip}
            activeOpacity={0.8}
            onPress={() => router.push('/(app)/wallet')}
            accessibilityRole="button"
            accessibilityLabel="Open Taprent Wallet"
          >
            <View style={styles.walletContextLeft}>
              <Ionicons
                name="wallet-outline"
                size={16}
                color={
                  isWalletFrozen
                    ? Palette.semantic.error
                    : Palette.primary.forestGreen
                }
              />
              <Text style={styles.walletContextText} numberOfLines={1}>
                {isWalletFrozen
                  ? 'TAPRENT Wallet Frozen'
                  : `TAPRENT Wallet: ₦${walletAvailableBalance.toLocaleString('en-NG', {
                    minimumFractionDigits: 2,
                  })}`}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={Palette.neutrals.ash}
            />
          </TouchableOpacity>
        )}

        {/* TAB 1: MY SERVICES */}
        {activeTab === 'entitlements' && (
          <View style={styles.sectionContainer}>
            {isEntitlementsLoading ? (
              <View style={styles.loadingCard}>
                <ActivityIndicator
                  size="small"
                  color={Palette.primary.forestGreen}
                />
                <Text style={styles.loadingText}>Loading your services...</Text>
              </View>
            ) : isEntitlementsError && entitlements.length === 0 ? (
              <View style={styles.stateSurface}>
                <EmptyState
                  variant="error"
                  iconName="cloud-offline-outline"
                  title="Could Not Load Services"
                  subtitle="We couldn't fetch your active service entitlements. Please check your connection and retry."
                  actionLabel="Retry"
                  onAction={() => {
                    void refetchEntitlements();
                  }}
                />
              </View>
            ) : entitlements.filter(
                (item) =>
                  item.service_code !== 'legal_docs' &&
                  item.has_access &&
                  item.status !== 'expired' &&
                  item.status !== 'inactive'
              ).length === 0 ? (
              <View style={styles.stateSurface}>
                <EmptyState
                  variant="empty"
                  iconName="cube-outline"
                  title="No Active Services"
                  subtitle="You do not have any active service passes yet."
                  actionLabel="View Available Plans"
                  onAction={() => setActiveTab('catalog')}
                />
              </View>
            ) : (
              entitlements
                .filter(
                  (item) =>
                    item.service_code !== 'legal_docs' &&
                    item.has_access &&
                    item.status !== 'expired' &&
                    item.status !== 'inactive'
                )
                .map((item) => (
                  <EntitlementCard
                    key={item.service_code}
                    item={item}
                    onSelectService={handleSelectServiceForUpgrade}
                  />
                ))
            )}

            {/* Recurring Subscriptions Error Banner */}
            {isSubscriptionsError && subscriptions.length === 0 && (
              <View style={styles.stateSurface}>
                <EmptyState
                  variant="error"
                  iconName="alert-circle-outline"
                  title="Subscriptions Unavailable"
                  subtitle="Could not load your recurring subscription details."
                  actionLabel="Retry"
                  onAction={() => {
                    void refetchSubscriptions();
                  }}
                />
              </View>
            )}

            {/* Recurring Subscriptions Block (Active only) */}
            {subscriptions &&
              subscriptions.filter(
                (sub) =>
                  (sub.status || '').toLowerCase() === 'active' &&
                  !sub.is_cancelled &&
                  !sub.cancel_at_period_end &&
                  !sub.cancelled_at &&
                  sub.auto_renew !== false
              ).length > 0 && (
              <View style={styles.subscriptionsBlock}>
                <Text style={styles.subscriptionsBlockTitle}>
                  Recurring Subscriptions
                </Text>
                {subscriptions
                  .filter(
                    (sub) =>
                      (sub.status || '').toLowerCase() === 'active' &&
                      !sub.is_cancelled &&
                      !sub.cancel_at_period_end &&
                      !sub.cancelled_at &&
                      sub.auto_renew !== false
                  )
                  .map((sub) => {
                  const isCancelled = Boolean(
                    sub.is_cancelled ||
                    sub.cancel_at_period_end ||
                    sub.cancelled_at ||
                    sub.auto_renew === false ||
                    (sub.status || '').toLowerCase() === 'cancelled'
                  );
                  const displayName =
                    sub.plan_name ||
                    sub.plan?.name ||
                    sub.service_name ||
                    sub.service?.name ||
                    sub.service_code;
                  const endDate = sub.valid_until || sub.current_period_end;
                  const formattedDate = endDate
                    ? new Date(endDate).toLocaleDateString(undefined, {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                    : null;

                  return (
                    <View key={sub.id} style={styles.subscriptionItemCard}>
                      <View style={styles.subInfoCol}>
                        <Text style={styles.subPlanName}>{displayName}</Text>
                        <Text style={styles.subStatusText}>
                          Status:{' '}
                          <Text
                            style={
                              isCancelled
                                ? styles.statusCancelledText
                                : styles.statusActiveText
                            }
                          >
                            {isCancelled ? 'Cancelled' : 'Active'}
                          </Text>
                          {formattedDate && (
                            <Text style={styles.subDateText}>
                              {isCancelled
                                ? ` · Access until ${formattedDate}`
                                : ` · Renews ${formattedDate}`}
                            </Text>
                          )}
                        </Text>
                      </View>

                      {!isCancelled &&
                        (sub.status || '').toLowerCase() === 'active' ? (
                        <TouchableOpacity
                          style={styles.cancelSubBtn}
                          accessibilityRole="button"
                          accessibilityLabel={`Cancel ${displayName}`}
                          onPress={() => {
                            modal.info({
                              title: 'Cancel Subscription',
                              message:
                                'Are you sure you want to cancel this recurring subscription? You will retain access until the end of your current period.\n\nRefund Policy: Pay-as-you-go services are non-refundable. Other subscriptions may be eligible for a partial refund subject to manual review by Support, less prorated charges and applicable processing fees. Cancelling does not guarantee a refund.',
                              cancelLabel: 'Keep Active',
                              confirmLabel: 'Yes, Cancel',
                              onCancel: () => { },
                              onConfirm: async () => {
                                await handleCancelSubscription(sub.id);
                              },
                            });
                          }}
                        >
                          <Text style={styles.cancelSubBtnText}>Cancel</Text>
                        </TouchableOpacity>
                      ) : isCancelled ? (
                        <View style={styles.cancelledBadge}>
                          <Ionicons
                            name="close-circle-outline"
                            size={13}
                            color={Palette.neutrals.ash}
                          />
                          <Text style={styles.cancelledBadgeText}>
                            Non-Renewing
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {/* TAB 2: PLANS & PRICING */}
        {activeTab === 'catalog' && (
          <View style={styles.sectionContainer}>
            {/* Pricing State Selector */}
            <TouchableOpacity
              style={styles.stateSelectorBar}
              activeOpacity={0.8}
              onPress={() => setIsStateModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Select state for subscription pricing"
            >
              <View style={styles.stateSelectorLeft}>
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={Palette.primary.forestGreen}
                />
                <View style={styles.stateSelectorTextWrap}>
                  <Text style={styles.stateSelectorLabel}>Pricing State</Text>
                  <Text style={styles.stateSelectorValue} numberOfLines={1}>
                    {selectedState || 'Default (All States)'}
                  </Text>
                </View>
              </View>
              <View style={styles.stateSelectorRight}>
                {isCatalogFetching && !isCatalogLoading ? (
                  <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
                ) : (
                  <>
                    <Text style={styles.stateSelectorAction}>Change</Text>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={Palette.primary.forestGreen}
                    />
                  </>
                )}
              </View>
            </TouchableOpacity>

            {/* Filter Chips Component */}
            <CategoryFilterChips
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              accountType={accountType}
            />

            {isCatalogLoading ? (
              <View style={styles.loadingCard}>
                <ActivityIndicator
                  size="small"
                  color={Palette.primary.forestGreen}
                />
                <Text style={styles.loadingText}>Loading plans...</Text>
              </View>
            ) : isCatalogError && filteredPlans.length === 0 ? (
              <View style={styles.stateSurface}>
                <EmptyState
                  variant="error"
                  iconName="cloud-offline-outline"
                  title="Could Not Load Plans"
                  subtitle="Unable to fetch available subscription packages. Please retry."
                  actionLabel="Retry"
                  onAction={() => {
                    void refetchCatalog();
                  }}
                />
              </View>
            ) : filteredPlans.length === 0 ? (
              <View style={styles.stateSurface}>
                <EmptyState
                  variant="empty"
                  iconName="pricetag-outline"
                  title="No Plans Available"
                  subtitle="No packages are currently available in this category."
                />
              </View>
            ) : (
              <>
                {isCatalogError && (
                  <View style={styles.inlineWarningCard}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={16}
                      color={Palette.semantic.warning}
                    />
                    <Text style={styles.inlineWarningText}>
                      Live plan catalog could not be refreshed. Showing available options.
                    </Text>
                    <TouchableOpacity
                      style={styles.inlineRetryBtn}
                      onPress={() => {
                        void refetchCatalog();
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="Retry loading plans"
                    >
                      <Text style={styles.inlineRetryText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                )}
                {filteredPlans.map(({ plan, serviceName }) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    serviceName={serviceName}
                    isCheckingOut={checkingOutPlanId === plan.id}
                    onCheckout={handleCheckout}
                  />
                ))}
              </>
            )}
          </View>
        )}
      </ScrollView>

      {/* In-App Paystack Checkout Modal */}
      <PaystackCheckoutModal
        visible={isCheckoutModalVisible}
        checkoutUrl={checkoutUrl}
        initialReference={checkoutReference}
        planName={selectedPlanForCheckout?.name || 'Subscription Plan'}
        amountFormatted={
          selectedPlanForCheckout?.price_ngn
            ? `₦${selectedPlanForCheckout.price_ngn.toLocaleString('en-NG')}`
            : selectedPlanForCheckout?.price
              ? `₦${selectedPlanForCheckout.price.toLocaleString('en-NG')}`
              : undefined
        }
        onClose={handleCloseCheckoutModal}
        onSuccess={handleCheckoutSuccess}
        onCancel={handleCheckoutCancel}
        onVerifyEntitlement={verifyEntitlement}
      />

      {/* State Pricing Picker Modal */}
      <Modal
        visible={isStateModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsStateModalVisible(false)}
      >
        <View style={styles.stateModalOverlay}>
          <View style={styles.stateModalSheet}>
            <View style={styles.stateModalHeader}>
              <Text style={styles.stateModalTitle}>Select Pricing State</Text>
              <TouchableOpacity
                onPress={() => setIsStateModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close state selector"
              >
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={['', ...NIGERIA_STATES]}
              keyExtractor={(item) => item || 'default'}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isSelected = selectedState === item;
                return (
                  <TouchableOpacity
                    style={[
                      styles.stateOptionRow,
                      isSelected && styles.stateOptionRowActive,
                    ]}
                    activeOpacity={0.75}
                    onPress={() => {
                      setSelectedState(item);
                      setIsStateModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.stateOptionText,
                        isSelected && styles.stateOptionTextActive,
                      ]}
                    >
                      {item || 'Default (All States)'}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={Palette.primary.forestGreen}
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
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
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 6,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 18,
  },
  headerAvatarWrap: {
    minWidth: TouchTarget.min,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    paddingBottom: 40,
    flexGrow: 1,
  },
  walletContextStrip: {
    minHeight: TouchTarget.min,
    backgroundColor: Surface.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  walletContextLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  walletContextText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  sectionContainer: {
    gap: SpacingScale.sm,
  },
  loadingCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingVertical: SpacingScale.xl,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12.5,
  },
  stateSurface: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  inlineWarningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.semantic.warningBg,
    borderWidth: 1,
    borderColor: Palette.semantic.warningBorder,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inlineWarningText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  inlineRetryBtn: {
    minHeight: TouchTarget.min - 8,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  inlineRetryText: {
    fontSize: 12.5,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  subscriptionsBlock: {
    marginTop: SpacingScale.sm,
    gap: 8,
  },
  subscriptionsBlockTitle: {
    fontSize: 11.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginLeft: 4,
  },
  subscriptionItemCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 12,
  },
  subInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  subPlanName: {
    fontSize: 14.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  subStatusText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  statusActiveText: {
    color: Palette.primary.forestGreen,
    fontFamily: 'P600',
  },
  statusCancelledText: {
    color: Palette.semantic.warning,
    fontFamily: 'P600',
  },
  subDateText: {
    color: Palette.neutrals.ash,
  },
  cancelSubBtn: {
    minHeight: TouchTarget.min,
    paddingHorizontal: 14,
    borderRadius: Radii.md,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelSubBtnText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  cancelledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  cancelledBadgeText: {
    fontSize: 11.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  stateSelectorBar: {
    minHeight: TouchTarget.min,
    backgroundColor: Surface.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  stateSelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  stateSelectorTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  stateSelectorLabel: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  stateSelectorValue: {
    fontSize: 13.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  stateSelectorRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stateSelectorAction: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  stateModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  stateModalSheet: {
    backgroundColor: Surface.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '75%',
  },
  stateModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  stateModalTitle: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  stateOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: Radii.md,
  },
  stateOptionRowActive: {
    backgroundColor: Surface.tint,
  },
  stateOptionText: {
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  stateOptionTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
});
