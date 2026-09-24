import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import { BillingPlan, UserEntitlement } from '@/types/billing';
import { UserAvatar } from '@/utils/avatar';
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
    isEntitlementsLoading,
    isCatalogLoading,
    isRefreshing,
    activeCount,
    filteredPlans,
    handleRefresh,
    handleCheckout,
  } = useSubscriptions();

  const getStatusBadge = (entitlement: UserEntitlement) => {
    if (entitlement.status === 'active' || entitlement.has_access) {
      return {
        label: 'Active',
        dotColor: '#10B981',
        textColor: '#047857',
        bgColor: '#ECFDF5',
      };
    }
    if (entitlement.status === 'freemium') {
      return {
        label: 'Freemium',
        dotColor: '#3B82F6',
        textColor: '#1D4ED8',
        bgColor: '#EFF6FF',
      };
    }
    return {
      label: 'Expired',
      dotColor: '#9CA3AF',
      textColor: '#4B5563',
      bgColor: '#F3F4F6',
    };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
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
        {/* Minimal Summary Banner */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTopRow}>
            <Text style={styles.summaryLabel}>Account Services</Text>
            <Text style={styles.roleTag}>
              {accountType ? accountType.toUpperCase() : 'MEMBER'}
            </Text>
          </View>

          <Text style={styles.summaryMetric}>
            {activeCount} {activeCount === 1 ? 'Active Service' : 'Active Services'}
          </Text>

          {/* Minimal Tab Switcher */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'entitlements' && styles.tabButtonActive]}
              onPress={() => setActiveTab('entitlements')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'entitlements' && styles.tabTextActive,
                ]}
              >
                My Services ({entitlements.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'catalog' && styles.tabButtonActive]}
              onPress={() => setActiveTab('catalog')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'catalog' && styles.tabTextActive,
                ]}
              >
                Plans & Pricing
              </Text>
            </TouchableOpacity>
          </View>
        </View>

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
              entitlements.map((item) => {
                const badge = getStatusBadge(item);

                return (
                  <View key={item.service_code} style={styles.entitlementCard}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>{item.service_name}</Text>
                        <Text style={styles.cardCode}>{item.service_code}</Text>
                      </View>
                      <View style={[styles.badge, { backgroundColor: badge.bgColor }]}>
                        <View style={[styles.badgeDot, { backgroundColor: badge.dotColor }]} />
                        <Text style={[styles.badgeText, { color: badge.textColor }]}>
                          {badge.label}
                        </Text>
                      </View>
                    </View>

                    {/* Simple Metric Info */}
                    <View style={styles.infoRow}>
                      {item.days_remaining > 0 ? (
                        <Text style={styles.infoText}>
                          {item.days_remaining} {item.days_remaining === 1 ? 'day' : 'days'} remaining
                        </Text>
                      ) : null}

                      {item.units_balance > 0 ? (
                        <Text style={styles.infoText}>
                          {item.units_balance} {item.units_balance === 1 ? 'unit' : 'units'} left
                        </Text>
                      ) : null}

                      {item.freemium_rules?.trial_days ? (
                        <Text style={styles.infoText}>
                          {item.freemium_rules.trial_days}-day free trial
                        </Text>
                      ) : null}

                      {item.freemium_rules?.free_alerts_limit ? (
                        <Text style={styles.infoText}>
                          {item.freemium_rules.free_alerts_limit} free alert
                        </Text>
                      ) : null}
                    </View>

                    {/* Action Link */}
                    <TouchableOpacity
                      style={styles.actionRow}
                      activeOpacity={0.7}
                      onPress={() => {
                        setSelectedCategory(item.service_code);
                        setActiveTab('catalog');
                      }}
                    >
                      <Text style={styles.actionText}>
                        {item.status === 'active' ? 'Upgrade Plan' : 'Renew Pass'}
                      </Text>
                      <Ionicons name="arrow-forward" size={14} color={Palette.primary.darkGreen} />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* TAB 2: PLANS & PRICING */}
        {activeTab === 'catalog' && (
          <View style={styles.sectionContainer}>
            {/* Minimal Filter Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {[
                { code: 'all', label: 'All' },
                { code: 'job_plug', label: 'Job Plug' },
                { code: 'listing_boost', label: 'Listing Boost' },
                { code: 'match_alerts', label: 'Match Alerts' },
                { code: 'legal_docs', label: 'Legal Docs' },
              ].map((chip) => (
                <TouchableOpacity
                  key={chip.code}
                  style={[
                    styles.chip,
                    selectedCategory === chip.code && styles.chipActive,
                  ]}
                  onPress={() => setSelectedCategory(chip.code)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selectedCategory === chip.code && styles.chipTextActive,
                    ]}
                  >
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {isCatalogLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Loading plans...</Text>
              </View>
            ) : filteredPlans.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>No Plans Available</Text>
                <Text style={styles.emptySubtitle}>
                  No plans found for this category.
                </Text>
              </View>
            ) : (
              filteredPlans.map(({ plan, serviceName }) => {
                const isCheckingOut = checkingOutPlanId === plan.id;
                const price = plan.price ?? plan.price_ngn ?? 0;

                return (
                  <View key={plan.id} style={styles.planCard}>
                    <View style={styles.planHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.planService}>{serviceName.toUpperCase()}</Text>
                        <Text style={styles.planTitle}>{plan.name}</Text>
                      </View>
                      <View style={styles.durationTag}>
                        <Text style={styles.durationTagText}>
                          {plan.duration_days && plan.duration_days > 0
                            ? `${plan.duration_days}d`
                            : plan.billing_type === 'pay_per_use'
                            ? '1-use'
                            : plan.billing_type || 'Pass'}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.planPrice}>
                      ₦{price.toLocaleString()}
                    </Text>

                    {plan.description ? (
                      <Text style={styles.planDescription}>{plan.description}</Text>
                    ) : null}

                    {/* Clean Features Checklist */}
                    {plan.features && typeof plan.features === 'object' && (
                      <View style={styles.featuresList}>
                        {Array.isArray(plan.features)
                          ? plan.features.map((feat, idx) => (
                              <View key={idx} style={styles.featureRow}>
                                <Ionicons name="checkmark" size={14} color="#059669" />
                                <Text style={styles.featureLabel}>{feat}</Text>
                              </View>
                            ))
                          : Object.entries(plan.features).map(([key, val], idx) => {
                              if (!val) return null;
                              return (
                                <View key={idx} style={styles.featureRow}>
                                  <Ionicons name="checkmark" size={14} color="#059669" />
                                  <Text style={styles.featureLabel}>
                                    {key.replace(/_/g, ' ')}
                                  </Text>
                                </View>
                              );
                            })}
                      </View>
                    )}

                    <TouchableOpacity
                      style={styles.subscribeBtn}
                      activeOpacity={0.85}
                      onPress={() => handleCheckout(plan)}
                      disabled={isCheckingOut}
                    >
                      {isCheckingOut ? (
                        <ActivityIndicator color="#FFF" size="small" />
                      ) : (
                        <Text style={styles.subscribeBtnText}>
                          Get Pass • ₦{price.toLocaleString()}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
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
  scrollContent: {
    backgroundColor: '#FAFAFA',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    paddingBottom: 40,
  },

  /* Minimal Summary Card */
  summaryCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  roleTag: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
  summaryMetric: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 22,
  },

  /* Minimal Tab Switcher */
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    padding: 3,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tabText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  tabTextActive: {
    color: Palette.neutrals.ink,
    fontFamily: 'P600',
  },

  sectionContainer: {
    gap: SpacingScale.sm,
  },

  /* Entitlement Cards */
  entitlementCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 14,
  },
  cardCode: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },

  /* Filter Row */
  filterRow: {
    gap: 6,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  chipText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  chipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
  },

  /* Plan Cards */
  planCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  planService: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  planTitle: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 14,
    marginTop: 2,
  },
  durationTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationTagText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 10,
  },
  planPrice: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 20,
  },
  planDescription: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    lineHeight: 16,
  },
  featuresList: {
    gap: 6,
    paddingTop: 4,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureLabel: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    fontSize: 12,
    textTransform: 'capitalize',
  },
  subscribeBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  subscribeBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 13,
  },

  /* Loading & Empty */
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
});
