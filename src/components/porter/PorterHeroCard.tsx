import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { AgentMetricsSummary, LandlordMetricsSummary, PorterLeaseSummary } from '@/types/porter';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface PorterHeroCardProps {
  accountType: string;
  userName?: string;
  leaseSummary?: PorterLeaseSummary;
  landlordMetrics?: LandlordMetricsSummary;
  agentMetrics?: AgentMetricsSummary;
  ticketsCount: number;
}

export function PorterHeroCard({
  accountType,
  userName,
  leaseSummary,
  landlordMetrics,
  agentMetrics,
  ticketsCount,
}: PorterHeroCardProps) {
  return (
    <View style={styles.heroCard}>
      <View style={styles.heroHeader}>
        <View style={styles.heroBadge}>
          <Ionicons name="shield-checkmark" size={14} color={Palette.primary.darkGreen} />
          <Text style={styles.heroBadgeText}>{accountType} Operations</Text>
        </View>
        <Text style={styles.heroSub}>{userName || 'User'} Management Hub</Text>
      </View>

      {/* Role-Specific Metric Summary Row */}
      <View style={styles.metricsRow}>
        {accountType === 'Tenant' && (
          <>
            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{leaseSummary?.hasActiveLease ? '1' : '0'}</Text>
              <Text style={styles.metricLabel}>Active Lease</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{ticketsCount}</Text>
              <Text style={styles.metricLabel}>Open Issues</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Text
                style={[
                  styles.metricVal,
                  {
                    fontSize: leaseSummary?.isPaymentVerified ? 18 : 13,
                    color: !leaseSummary?.hasActiveLease
                      ? Palette.neutrals.ash
                      : !leaseSummary?.isPaymentVerified
                        ? '#4B5563'
                        : leaseSummary.paymentStatusCode === 'paid'
                          ? Palette.semantic.successGreen
                          : leaseSummary.paymentStatusCode === 'overdue' ||
                              leaseSummary.paymentStatusCode === 'unpaid'
                            ? Palette.semantic.error
                            : '#D97706',
                  },
                ]}
                numberOfLines={1}
              >
                {leaseSummary?.hasActiveLease
                  ? leaseSummary.paymentStatusShort || 'Unavailable'
                  : '—'}
              </Text>
              <Text style={styles.metricLabel}>Payment Status</Text>
            </View>
          </>
        )}

        {accountType === 'Landlord' && (
          <>
            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{landlordMetrics?.totalProperties ?? 0}</Text>
              <Text style={styles.metricLabel}>Properties</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{landlordMetrics?.activeTenancies ?? 0}</Text>
              <Text style={styles.metricLabel}>Tenants</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Text style={[styles.metricVal, { color: Palette.primary.darkGreen }]}>
                {landlordMetrics?.occupancyRate ?? 0}%
              </Text>
              <Text style={styles.metricLabel}>Occupancy</Text>
            </View>
          </>
        )}

        {accountType === 'Agent' && (
          <>
            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{agentMetrics?.listingsCount ?? 0}</Text>
              <Text style={styles.metricLabel}>Listings</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{agentMetrics?.applicationsCount ?? 0}</Text>
              <Text style={styles.metricLabel}>Applications</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Text style={[styles.metricVal, { color: Palette.semantic.successGreen }]}>
                {agentMetrics?.estimatedCommission || '₦0'}
              </Text>
              <Text style={styles.metricLabel}>Est. Comm.</Text>
            </View>
          </>
        )}

        {accountType === 'Service Provider' && (
          <>
            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{ticketsCount}</Text>
              <Text style={styles.metricLabel}>Assigned</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>0</Text>
              <Text style={styles.metricLabel}>Completed</Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Text style={[styles.metricVal, { color: Palette.semantic.successGreen }]}>—</Text>
              <Text style={styles.metricLabel}>Rating</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
