import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import {
  useGetCatalogQuery,
  useGetEntitlementsQuery,
  useInitiateCheckoutMutation,
} from '@/services/billingApi';
import { BillingPlan, CatalogItem, UserEntitlement } from '@/types/billing';
import { UserAvatar } from '@/utils/avatar';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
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
import { useSelector } from 'react-redux';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const SERVICE_META: Record<
  string,
  { icon: IconName; color: string; bgColor: string }
> = {
  match_alerts: {
    icon: 'flash-outline',
    color: '#0284C7',
    bgColor: '#E0F2FE',
  },
  job_plug: {
    icon: 'construct-outline',
    color: '#D97706',
    bgColor: '#FEF3C7',
  },
  legal_docs: {
    icon: 'document-text-outline',
    color: '#7C3AED',
    bgColor: '#EDE9FE',
  },
  listing_boost: {
    icon: 'rocket-outline',
    color: '#059669',
    bgColor: '#D1FAE5',
  },
  inspection_fee: {
    icon: 'shield-checkmark-outline',
    color: '#0D9488',
    bgColor: '#CCFBF1',
  },
};

export default function SubscriptionsAndServicesScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [activeTab, setActiveTab] = useState<'entitlements' | 'catalog'>('entitlements');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [checkingOutPlanId, setCheckingOutPlanId] = useState<string | null>(null);

  // RTK Query endpoints
  const {
    data: entitlements = [],
    isLoading: isEntitlementsLoading,
    isFetching: isEntitlementsFetching,
    refetch: refetchEntitlements,
  } = useGetEntitlementsQuery();

  const {
    data: catalog = [],
    isLoading: isCatalogLoading,
    isFetching: isCatalogFetching,
    refetch: refetchCatalog,
  } = useGetCatalogQuery();

  const [initiateCheckout] = useInitiateCheckoutMutation();

  const isRefreshing = isEntitlementsFetching || isCatalogFetching;

  const handleRefresh = async () => {
    await Promise.all([refetchEntitlements(), refetchCatalog()]);
  };

  const handleCheckout = async (plan: BillingPlan) => {
    try {
      setCheckingOutPlanId(plan.id);
      const res = await initiateCheckout({ plan_id: plan.id }).unwrap();
      const checkoutUrl = res.checkout_url || res.authorization_url;

      if (checkoutUrl) {
        await WebBrowser.openBrowserAsync(checkoutUrl);
        refetchEntitlements();
        toast.success('Checking subscription status...');
      } else {
        toast.success(`Plan request submitted! Ref: ${res.reference || plan.id}`);
        refetchEntitlements();
      }
    } catch (err: any) {
      toast.error(
        err?.data?.message ||
          err?.data?.error ||
          err?.message ||
          'Failed to initiate checkout. Please try again.',
      );
    } finally {
      setCheckingOutPlanId(null);
    }
  };

  // Derive active entitlements metrics
  const activeCount = entitlements.filter(
    (e) => e.status === 'active' || e.has_access,
  ).length;

  // Flatten plans for the catalog tab
  const allPlans: Array<{ plan: BillingPlan; serviceName: string; serviceCode: string }> = [];
  catalog.forEach((item) => {
    if (item.plans && Array.isArray(item.plans)) {
      item.plans.forEach((p) => {
        allPlans.push({
          plan: p,
          serviceName: item.service.name,
          serviceCode: item.service.code,
        });
      });
    }
  });

  const filteredPlans =
    selectedCategory === 'all'
      ? allPlans
      : allPlans.filter((item) => item.serviceCode === selectedCategory);

  const getStatusBadge = (entitlement: UserEntitlement) => {
    if (entitlement.status === 'active' || entitlement.has_access) {
      return {
        label: 'Active',
        bgColor: '#ECFDF5',
        textColor: '#047857',
        borderColor: '#A7F3D0',
      };
    }
    if (entitlement.status === 'freemium') {
      return {
        label: 'Freemium',
        bgColor: '#EFF6FF',
        textColor: '#1E40AF',
        borderColor: '#BFDBFE',
      };
    }
    return {
      label: 'Expired',
      bgColor: '#FEF2F2',
      textColor: '#991B1B',
      borderColor: '#FECACA',
    };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscriptions & Services</Text>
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
        {/* Entitlements Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroBadgeRow}>
            <View style={styles.badgePill}>
              <Ionicons name="shield-checkmark" size={14} color="#A7F3D0" />
              <Text style={styles.badgePillText}>Entitlements</Text>
            </View>
            <Text style={styles.heroRoleText}>
              {accountType ? accountType.toUpperCase() : 'MEMBER'}
            </Text>
          </View>

          <Text style={styles.heroMetric}>
            {activeCount} {activeCount === 1 ? 'Active Service' : 'Active Services'}
          </Text>
          <Text style={styles.heroSubtitle}>
            Enjoy verified leads, fast match alerts, document templates, and listing boosts.
          </Text>

          <TouchableOpacity
            style={styles.heroActionBtn}
            activeOpacity={0.85}
            onPress={() => setActiveTab('catalog')}
          >
            <Ionicons name="sparkles" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.heroActionBtnText}>Explore Plans & Passes</Text>
          </TouchableOpacity>
        </View>

        {/* Tab Selector */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'entitlements' && styles.tabButtonActive]}
            onPress={() => setActiveTab('entitlements')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="grid-outline"
              size={16}
              color={
                activeTab === 'entitlements'
                  ? Palette.primary.darkGreen
                  : Palette.neutrals.ash
              }
            />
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
            <Ionicons
              name="pricetags-outline"
              size={16}
              color={
                activeTab === 'catalog'
                  ? Palette.primary.darkGreen
                  : Palette.neutrals.ash
              }
            />
            <Text
              style={[styles.tabText, activeTab === 'catalog' && styles.tabTextActive]}
            >
              Plans & Pricing
            </Text>
          </TouchableOpacity>
        </View>

        {/* TAB 1: MY ENTITLEMENTS */}
        {activeTab === 'entitlements' && (
          <View style={styles.tabContent}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Active Entitlements</Text>
              <TouchableOpacity onPress={handleRefresh} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="refresh-outline" size={18} color={Palette.primary.darkGreen} />
              </TouchableOpacity>
            </View>

            {isEntitlementsLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Loading entitlements...</Text>
              </View>
            ) : entitlements.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={44} color="#9CA3AF" />
                <Text style={styles.emptyTitle}>No Subscriptions Found</Text>
                <Text style={styles.emptySubtitle}>
                  You have not subscribed to any service pass yet. Check available plans below!
                </Text>
                <TouchableOpacity
                  style={styles.emptyActionBtn}
                  onPress={() => setActiveTab('catalog')}
                >
                  <Text style={styles.emptyActionBtnText}>Browse Available Plans</Text>
                </TouchableOpacity>
              </View>
            ) : (
              entitlements.map((item) => {
                const meta = SERVICE_META[item.service_code] || {
                  icon: 'star-outline' as IconName,
                  color: Palette.primary.darkGreen,
                  bgColor: '#F3F4F6',
                };
                const badge = getStatusBadge(item);

                return (
                  <View key={item.service_code} style={styles.entitlementCard}>
                    <View style={styles.cardHeader}>
                      <View style={[styles.serviceIconBox, { backgroundColor: meta.bgColor }]}>
                        <Ionicons name={meta.icon} size={20} color={meta.color} />
                      </View>
                      <View style={styles.cardTitleBox}>
                        <Text style={styles.cardTitle}>{item.service_name}</Text>
                        <Text style={styles.cardCode}>Service: {item.service_code}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          {
                            backgroundColor: badge.bgColor,
                            borderColor: badge.borderColor,
                          },
                        ]}
                      >
                        <Text style={[styles.statusBadgeText, { color: badge.textColor }]}>
                          {badge.label}
                        </Text>
                      </View>
                    </View>

                    {/* Service Metrics / Limits */}
                    <View style={styles.metricRow}>
                      {item.days_remaining > 0 ? (
                        <View style={styles.metricPill}>
                          <Ionicons name="time-outline" size={14} color="#047857" />
                          <Text style={styles.metricText}>
                            {item.days_remaining} {item.days_remaining === 1 ? 'day' : 'days'} left
                          </Text>
                        </View>
                      ) : null}

                      {item.units_balance > 0 ? (
                        <View style={styles.metricPill}>
                          <Ionicons name="layers-outline" size={14} color="#047857" />
                          <Text style={styles.metricText}>
                            {item.units_balance} {item.units_balance === 1 ? 'unit' : 'units'} balance
                          </Text>
                        </View>
                      ) : null}

                      {item.freemium_rules?.trial_days ? (
                        <View style={styles.metricPill}>
                          <Ionicons name="information-circle-outline" size={14} color="#1E40AF" />
                          <Text style={[styles.metricText, { color: '#1E40AF' }]}>
                            {item.freemium_rules.trial_days}-day trial tier
                          </Text>
                        </View>
                      ) : null}

                      {item.freemium_rules?.free_alerts_limit ? (
                        <View style={styles.metricPill}>
                          <Ionicons name="notifications-outline" size={14} color="#1E40AF" />
                          <Text style={[styles.metricText, { color: '#1E40AF' }]}>
                            {item.freemium_rules.free_alerts_limit} free alert
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    {/* Bottom Action */}
                    <View style={styles.cardFooter}>
                      <TouchableOpacity
                        style={styles.cardActionBtn}
                        activeOpacity={0.8}
                        onPress={() => {
                          setSelectedCategory(item.service_code);
                          setActiveTab('catalog');
                        }}
                      >
                        <Text style={styles.cardActionBtnText}>
                          {item.status === 'active' ? 'Manage & Upgrade' : 'Subscribe / Renew'}
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={14}
                          color={Palette.primary.darkGreen}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* TAB 2: SERVICE CATALOG & PLANS */}
        {activeTab === 'catalog' && (
          <View style={styles.tabContent}>
            {/* Category Filter Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChipScroll}
            >
              {[
                { code: 'all', label: 'All Plans' },
                { code: 'job_plug', label: 'Job Plug' },
                { code: 'listing_boost', label: 'Listing Boost' },
                { code: 'match_alerts', label: 'Match Alerts' },
                { code: 'legal_docs', label: 'Legal Docs' },
              ].map((chip) => (
                <TouchableOpacity
                  key={chip.code}
                  style={[
                    styles.filterChip,
                    selectedCategory === chip.code && styles.filterChipActive,
                  ]}
                  onPress={() => setSelectedCategory(chip.code)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedCategory === chip.code && styles.filterChipTextActive,
                    ]}
                  >
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Available Plans ({filteredPlans.length})
              </Text>
            </View>

            {isCatalogLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Fetching pricing catalog...</Text>
              </View>
            ) : filteredPlans.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="pricetag-outline" size={44} color="#9CA3AF" />
                <Text style={styles.emptyTitle}>No Plans Found</Text>
                <Text style={styles.emptySubtitle}>
                  No active packages in this category currently.
                </Text>
              </View>
            ) : (
              filteredPlans.map(({ plan, serviceName, serviceCode }) => {
                const meta = SERVICE_META[serviceCode] || {
                  icon: 'pricetag-outline' as IconName,
                  color: Palette.primary.darkGreen,
                  bgColor: '#F3F4F6',
                };
                const isCheckingOut = checkingOutPlanId === plan.id;
                const price = plan.price ?? plan.price_ngn ?? 0;

                return (
                  <View key={plan.id} style={styles.planCard}>
                    <View style={styles.planHeader}>
                      <View style={[styles.serviceIconBox, { backgroundColor: meta.bgColor }]}>
                        <Ionicons name={meta.icon} size={20} color={meta.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.planServiceName}>{serviceName}</Text>
                        <Text style={styles.planName}>{plan.name}</Text>
                      </View>
                    </View>

                    <View style={styles.planPricingRow}>
                      <Text style={styles.planPriceText}>
                        ₦{price.toLocaleString()}
                      </Text>
                      <View style={styles.billingTypeBadge}>
                        <Text style={styles.billingTypeBadgeText}>
                          {plan.duration_days && plan.duration_days > 0
                            ? `${plan.duration_days} Days Access`
                            : plan.billing_type === 'pay_per_use'
                            ? 'Single Use'
                            : plan.billing_type || 'Pass'}
                        </Text>
                      </View>
                    </View>

                    {plan.description ? (
                      <Text style={styles.planDescription}>{plan.description}</Text>
                    ) : null}

                    {/* Features List */}
                    {plan.features && typeof plan.features === 'object' && (
                      <View style={styles.featuresContainer}>
                        {Array.isArray(plan.features)
                          ? plan.features.map((feat, idx) => (
                              <View key={idx} style={styles.featureItem}>
                                <Ionicons
                                  name="checkmark-circle"
                                  size={16}
                                  color="#059669"
                                />
                                <Text style={styles.featureText}>{feat}</Text>
                              </View>
                            ))
                          : Object.entries(plan.features).map(([key, val], idx) => {
                              if (!val) return null;
                              const label = key.replace(/_/g, ' ');
                              return (
                                <View key={idx} style={styles.featureItem}>
                                  <Ionicons
                                    name="checkmark-circle"
                                    size={16}
                                    color="#059669"
                                  />
                                  <Text style={styles.featureText}>
                                    {label.charAt(0).toUpperCase() + label.slice(1)}
                                  </Text>
                                </View>
                              );
                            })}
                      </View>
                    )}

                    {/* Subscribe / Pay Button */}
                    <TouchableOpacity
                      style={styles.subscribeBtn}
                      activeOpacity={0.85}
                      onPress={() => handleCheckout(plan)}
                      disabled={isCheckingOut}
                    >
                      {isCheckingOut ? (
                        <ActivityIndicator color="#FFF" size="small" />
                      ) : (
                        <>
                          <Ionicons name="card-outline" size={18} color="#FFF" />
                          <Text style={styles.subscribeBtnText}>
                            Get Pass • ₦{price.toLocaleString()}
                          </Text>
                        </>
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
    fontSize: 17,
  },
  scrollContent: {
    backgroundColor: '#F8FAF8',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 20,
    padding: SpacingScale.lg,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgePillText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: '#A7F3D0',
    fontSize: 11,
  },
  heroRoleText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  heroMetric: {
    ...Typography.h1,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 26,
    marginTop: 4,
  },
  heroSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    lineHeight: 18,
  },
  heroActionBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  heroActionBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },

  /* Tabs */
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 3,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabButtonActive: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  tabTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },

  tabContent: {
    gap: SpacingScale.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },

  /* Entitlements Cards */
  entitlementCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  serviceIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleBox: {
    flex: 1,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 14,
  },
  cardCode: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
  },
  metricRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metricText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 11,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  cardActionBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },

  /* Filter Chips */
  filterChipScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  filterChipText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  filterChipTextActive: {
    color: Palette.neutrals.white,
  },

  /* Plan Cards */
  planCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  planServiceName: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  planName: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 15,
  },
  planPricingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  planPriceText: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 22,
  },
  billingTypeBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  billingTypeBadgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: '#2563EB',
    fontSize: 11,
  },
  planDescription: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    lineHeight: 16,
  },
  featuresContainer: {
    gap: 6,
    backgroundColor: '#F9FAFB',
    padding: 10,
    borderRadius: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  subscribeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 4,
  },
  subscribeBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 14,
  },

  /* Empty & Loading States */
  loadingContainer: {
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  emptyContainer: {
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SpacingScale.lg,
  },
  emptyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 15,
  },
  emptySubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  emptyActionBtn: {
    marginTop: 8,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  emptyActionBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
});
