import { Palette, Radii, SpacingScale, Surface, Typography } from '@/constants/theme';
import { AgentMetricsSummary, LandlordMetricsSummary, PorterLeaseSummary } from '@/types/porter';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StyleSheet, Text, View } from 'react-native';

interface PorterHeroCardProps {
  accountType: string;
  userName?: string;
  leaseSummary?: PorterLeaseSummary;
  activeLeasesCount?: number;
  landlordMetrics?: LandlordMetricsSummary;
  agentMetrics?: AgentMetricsSummary;
  ticketsCount: number;
}

export function PorterHeroCard({
  accountType,
  leaseSummary,
  activeLeasesCount,
  landlordMetrics,
  agentMetrics,
  ticketsCount,
}: PorterHeroCardProps) {
  const resolvedLeasesCount =
    typeof activeLeasesCount === 'number'
      ? activeLeasesCount
      : leaseSummary?.hasActiveLease
        ? 1
        : 0;
  return (
    <View style={styles.heroCard}>
      <View style={styles.heroHeader}>
        <View style={styles.heroBadge}>
          <Ionicons name="shield-checkmark" size={14} color={Palette.primary.darkGreen} />
          <Text style={styles.heroBadgeText}>{accountType} Operations</Text>
        </View>
      </View>

      {/* Role-Specific Metric Summary Row */}
      <View style={styles.metricsRow}>
        {accountType === 'Tenant' && (
          <>
            <View style={styles.metricItem}>
              <Text style={styles.metricVal}>{resolvedLeasesCount}</Text>
              <Text style={styles.metricLabel}>
                {resolvedLeasesCount === 1 ? 'Active Lease' : 'Active Leases'}
              </Text>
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
                        ? Palette.neutrals.slate
                        : leaseSummary.paymentStatusCode === 'paid'
                          ? Palette.semantic.successGreen
                          : leaseSummary.paymentStatusCode === 'overdue' ||
                            leaseSummary.paymentStatusCode === 'unpaid'
                            ? Palette.semantic.error
                            : Palette.semantic.warning,
                  },
                ]}
                numberOfLines={1}
              >
                {leaseSummary?.hasActiveLease
                  ? leaseSummary.isPaymentVerified
                    ? leaseSummary.paymentStatusShort || 'Coming soon…'
                    : 'Coming soon…'
                  : 'Coming soon…'}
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
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  heroHeader: {
    gap: SpacingScale.xs,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.xs,
    borderRadius: Radii.pill,
  },
  heroBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 2,
  },
  metricVal: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
  },
  metricLabel: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
    textAlign: 'center',
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: Surface.hairline,
  },
});
