import { PaystackCheckoutModal } from '@/components/billing';
import {
  CategoryFilterChips,
  EntitlementCard,
  PlanCard,
  SubscriptionSummaryCard,
} from '@/components/wallet';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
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
    checkingOutPlanId,
    entitlements,
    subscriptions,
    handleCancelSubscription,
    isEntitlementsLoading,
    isCatalogLoading,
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
    modal
  } = useSubscriptions();

  const handleSelectServiceForUpgrade = (serviceCode: string) => {
    setSelectedCategory(serviceCode);
    setActiveTab('catalog');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Minimal Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscriptions</Text>
        <UserAvatar
          name={user?.name || 'User'}
          avatarUrl={user?.avatar || ''}
          size={32}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.primary.darkGreen}
            colors={[Palette.primary.darkGreen]}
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

        {/* TAB 1: MY SERVICES */}
        {activeTab === 'entitlements' && (
          <View style={styles.sectionContainer}>
            {isEntitlementsLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Loading services...</Text>
              </View>
            ) : entitlements.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={36} color="#9CA3AF" />
                <Text style={styles.emptyTitle}>No Subscriptions</Text>
                <Text style={styles.emptySubtitle}>
                  You do not have any active service passes yet.
                </Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => setActiveTab('catalog')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.emptyBtnText}>View Available Plans</Text>
                </TouchableOpacity>
              </View>
            ) : (
              entitlements.map((item) => (
                <EntitlementCard
                  key={item.service_code}
                  item={item}
                  onSelectService={handleSelectServiceForUpgrade}
                />
              ))
            )}

            {/* Recurring Subscriptions Block */}
            {subscriptions && subscriptions.length > 0 && (
              <View style={styles.subscriptionsBlock}>
                <Text style={styles.subscriptionsBlockTitle}>Recurring Subscriptions</Text>
                {subscriptions.map((sub) => {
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
                      <View style={{ flex: 1 }}>
                        <Text style={styles.subPlanName}>{displayName}</Text>
                        <Text style={styles.subStatusText}>
                          Status:{' '}
                          <Text
                            style={{
                              color: isCancelled
                                ? Palette.semantic.warning
                                : Palette.semantic.successGreen,
                              fontFamily: 'P600',
                            }}
                          >
                            {isCancelled ? 'Cancelled' : 'Active'}
                          </Text>
                          {formattedDate && (
                            <Text style={{ color: Palette.neutrals.ash }}>
                              {isCancelled
                                ? ` • Access until ${formattedDate}`
                                : ` • Renews ${formattedDate}`}
                            </Text>
                          )}
                        </Text>
                      </View>

                      {!isCancelled && (sub.status || '').toLowerCase() === 'active' ? (
                        <TouchableOpacity
                          style={styles.cancelSubBtn}
                          onPress={() => {
                            console.log('[Premium] Cancel button clicked for sub:', sub.id, sub);
                            modal.info({
                              title: 'Cancel Subscription',
                              message: 'Are you sure you want to cancel this recurring subscription? You will retain access until the end of your current period.',
                              cancelLabel: 'Keep Active',
                              confirmLabel: 'Yes, Cancel',
                              onCancel: () => {
                                console.log('[Premium] Cancel modal dismissed by user');
                              },
                              onConfirm: async () => {
                                console.log('[Premium] Modal onConfirm triggered for sub.id:', sub.id);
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
                          <Text style={styles.cancelledBadgeText}>Non-Renewing</Text>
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
            {/* Filter Chips Component */}
            <CategoryFilterChips
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              accountType={accountType}
            />

            {isCatalogLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Loading plans...</Text>
              </View>
            ) : filteredPlans.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="pricetag-outline" size={36} color="#9CA3AF" />
                <Text style={styles.emptyTitle}>No Plans Available</Text>
                <Text style={styles.emptySubtitle}>
                  No packages currently active in this category.
                </Text>
              </View>
            ) : (
              filteredPlans.map(({ plan, serviceName }) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  serviceName={serviceName}
                  isCheckingOut={checkingOutPlanId === plan.id}
                  onCheckout={handleCheckout}
                />
              ))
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
            ? `₦${selectedPlanForCheckout.price_ngn.toLocaleString()}`
            : selectedPlanForCheckout?.price
              ? `₦${selectedPlanForCheckout.price.toLocaleString()}`
              : undefined
        }
        onClose={handleCloseCheckoutModal}
        onSuccess={handleCheckoutSuccess}
        onCancel={handleCheckoutCancel}
        onVerifyEntitlement={verifyEntitlement}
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
    height: 54,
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
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 17,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollContent: {
    backgroundColor: '#FAFAFA',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    paddingBottom: 40,
  },
  sectionContainer: {
    gap: SpacingScale.sm,
  },
  loadingContainer: {
    paddingVertical: 30,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  emptyContainer: {
    paddingVertical: 32,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 14,
  },
  emptySubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  emptyBtn: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Palette.primary.darkGreen,
  },
  emptyBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
  subscriptionsBlock: {
    marginTop: SpacingScale.md,
    gap: 8,
  },
  subscriptionsBlockTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  subscriptionItemCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 12,
  },
  subPlanName: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  subStatusText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  cancelSubBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  cancelSubBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: '#DC2626',
  },
  cancelledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cancelledBadgeText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
});
