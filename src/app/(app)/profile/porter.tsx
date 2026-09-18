import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function PorterScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const accountType = useSelector(selectAccountType);
  const user = useSelector(selectUser);

  const [activeTab, setActiveTab] = useState<'overview' | 'tickets' | 'documents'>('overview');

  const handleActionPress = (title: string) => {
    toast.info(`Action: ${title}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Porter</Text>
        <TouchableOpacity
          onPress={() => toast.info('Porter Hub Help & Support')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="help-circle-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top Banner Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.heroBadge}>
              <Ionicons name="shield-checkmark" size={14} color={Palette.primary.darkGreen} />
              <Text style={styles.heroBadgeText}>{accountType} Porter Hub</Text>
            </View>
            <Text style={styles.heroSub}>{user?.name || 'User'} Management Portal</Text>
          </View>

          {/* Quick Metrics */}
          <View style={styles.metricsRow}>
            {accountType === 'Tenant' && (
              <>
                <View style={styles.metricItem}>
                  <Text style={styles.metricVal}>1</Text>
                  <Text style={styles.metricLabel}>Active Lease</Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricItem}>
                  <Text style={styles.metricVal}>0</Text>
                  <Text style={styles.metricLabel}>Pending Repair</Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricItem}>
                  <Text style={[styles.metricVal, { color: Palette.semantic.successGreen }]}>Paid</Text>
                  <Text style={styles.metricLabel}>Rent Status</Text>
                </View>
              </>
            )}

            {accountType === 'Landlord' && (
              <>
                <View style={styles.metricItem}>
                  <Text style={styles.metricVal}>4</Text>
                  <Text style={styles.metricLabel}>Properties</Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricItem}>
                  <Text style={styles.metricVal}>6</Text>
                  <Text style={styles.metricLabel}>Tenants</Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricItem}>
                  <Text style={[styles.metricVal, { color: Palette.semantic.successGreen }]}>94%</Text>
                  <Text style={styles.metricLabel}>Collected</Text>
                </View>
              </>
            )}

            {accountType === 'Agent' && (
              <>
                <View style={styles.metricItem}>
                  <Text style={styles.metricVal}>12</Text>
                  <Text style={styles.metricLabel}>Listings</Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricItem}>
                  <Text style={styles.metricVal}>8</Text>
                  <Text style={styles.metricLabel}>Inspections</Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricItem}>
                  <Text style={[styles.metricVal, { color: Palette.semantic.successGreen }]}>₦1.2M</Text>
                  <Text style={styles.metricLabel}>Est. Comm.</Text>
                </View>
              </>
            )}

            {accountType === 'Service Provider' && (
              <>
                <View style={styles.metricItem}>
                  <Text style={styles.metricVal}>5</Text>
                  <Text style={styles.metricLabel}>Active Jobs</Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricItem}>
                  <Text style={styles.metricVal}>18</Text>
                  <Text style={styles.metricLabel}>Completed</Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricItem}>
                  <Text style={[styles.metricVal, { color: Palette.semantic.successGreen }]}>4.9★</Text>
                  <Text style={styles.metricLabel}>Rating</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'overview' && styles.tabBtnActive]}
            onPress={() => setActiveTab('overview')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'overview' && styles.tabBtnTextActive]}>
              Overview
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'tickets' && styles.tabBtnActive]}
            onPress={() => setActiveTab('tickets')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'tickets' && styles.tabBtnTextActive]}>
              {accountType === 'Service Provider' ? 'Jobs' : 'Tickets'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'documents' && styles.tabBtnActive]}
            onPress={() => setActiveTab('documents')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'documents' && styles.tabBtnTextActive]}>
              Files & Vault
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <View style={styles.sectionCard}>
            <Text style={styles.cardHeaderTitle}>Quick Actions</Text>

            <View style={styles.actionGrid}>
              {accountType === 'Tenant' && (
                <>
                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/profile/service-request')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="construct-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Report Issue</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/profile/portal')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="document-text-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>View Agreement</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/wallet')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="receipt-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Rent Receipts</Text>
                  </TouchableOpacity>
                </>
              )}

              {accountType === 'Landlord' && (
                <>
                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/property/create-listing')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="add-circle-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Add Property</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/profile/tenant-invitations')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="person-add-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Invite Tenant</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/property/boost')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="rocket-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Boost Property</Text>
                  </TouchableOpacity>
                </>
              )}

              {accountType === 'Agent' && (
                <>
                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/property/create-listing')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="home-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Post Listing</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/profile/tenant-invitations')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="mail-unread-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Applications</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/profile/calendar')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="calendar-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Inspections</Text>
                  </TouchableOpacity>
                </>
              )}

              {accountType === 'Service Provider' && (
                <>
                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => handleActionPress('Update Availability')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="briefcase-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Availability</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/profile/calendar')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="time-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>My Schedule</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCard}
                    onPress={() => router.push('/(app)/profile/premium')}
                  >
                    <View style={styles.actionIconBox}>
                      <Ionicons name="star-outline" size={20} color={Palette.primary.darkGreen} />
                    </View>
                    <Text style={styles.actionText}>Job Plug Pro</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        )}

        {activeTab === 'tickets' && (
          <View style={styles.sectionCard}>
            <Text style={styles.cardHeaderTitle}>
              {accountType === 'Service Provider' ? 'Active Jobs' : 'Maintenance Tickets'}
            </Text>
            <View style={styles.emptyBox}>
              <Ionicons name="checkmark-done-circle-outline" size={48} color={Palette.primary.darkGreen} />
              <Text style={styles.emptyTitle}>All Caught Up!</Text>
              <Text style={styles.emptySub}>
                There are no open requests requiring immediate action right now.
              </Text>
            </View>
          </View>
        )}

        {activeTab === 'documents' && (
          <View style={styles.sectionCard}>
            <Text style={styles.cardHeaderTitle}>Document Storage & Templates</Text>
            <TouchableOpacity
              style={styles.docRow}
              onPress={() => router.push('/(app)/profile/portal')}
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="folder-open-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <View style={styles.docTextFlex}>
                <Text style={styles.docRowTitle}>Go to Document Vault</Text>
                <Text style={styles.docRowSub}>Generate tenancy agreements, notice templates, receipts</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Palette.neutrals.silver} />
            </TouchableOpacity>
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
  heroCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  heroHeader: {
    gap: 4,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  heroBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  heroSub: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 14,
    padding: SpacingScale.md,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricVal: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
  },
  metricLabel: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: Palette.neutrals.border,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  tabBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  tabBtnTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  cardHeaderTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 14,
    padding: SpacingScale.md,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  emptyBox: {
    paddingVertical: SpacingScale.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  emptySub: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    paddingHorizontal: SpacingScale.md,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    paddingVertical: 8,
  },
  docTextFlex: {
    flex: 1,
  },
  docRowTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  docRowSub: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
});
