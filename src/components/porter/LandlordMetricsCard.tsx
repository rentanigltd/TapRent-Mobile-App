import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { LandlordMetricsSummary } from '@/types/porter';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface LandlordMetricsCardProps {
  metrics: LandlordMetricsSummary;
}

export function LandlordMetricsCard({ metrics }: LandlordMetricsCardProps) {
  const router = useRouter();

  const formattedRevenue =
    typeof metrics.totalRevenue === 'number'
      ? `₦${metrics.totalRevenue.toLocaleString()}`
      : String(metrics.totalRevenue || '₦0');

  return (
    <View style={styles.container}>
      {/* Top Title Bar */}
      <View style={styles.headerRow}>
        <View style={styles.headerTextCol}>
          <Text style={styles.sectionTitle}>Portfolio Performance</Text>
          <Text style={styles.sectionSub}>Live metrics from verified listings</Text>
        </View>
        {metrics.pendingApplications > 0 && (
          <TouchableOpacity
            style={styles.pendingBadge}
            activeOpacity={0.8}
            onPress={() => router.push('/(app)/profile/tenant-invitations')}
            accessibilityRole="button"
            accessibilityLabel={`${metrics.pendingApplications} pending applications`}
          >
            <Ionicons name="mail-unread-outline" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.pendingBadgeText}>
              {metrics.pendingApplications} Pending
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* KPI 2x2 Grid */}
      <View style={styles.grid}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Properties</Text>
          <Text style={styles.kpiValue}>{metrics.totalProperties}</Text>
          <Text style={styles.kpiSub}>Listed on TAPRENT</Text>
        </View>

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Occupancy Rate</Text>
          <Text style={[styles.kpiValue, { color: Palette.primary.darkGreen }]}>
            {metrics.occupancyRate}%
          </Text>
          <Text style={styles.kpiSub}>{metrics.activeTenancies} active tenancies</Text>
        </View>

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Total Revenue</Text>
          <Text style={[styles.kpiValue, { color: Palette.semantic.successGreen }]} numberOfLines={1}>
            {formattedRevenue}
          </Text>
          <Text style={styles.kpiSub}>All-time collected</Text>
        </View>

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Applications</Text>
          <Text style={styles.kpiValue}>{metrics.pendingApplications}</Text>
          <Text style={styles.kpiSub}>Awaiting your review</Text>
        </View>
      </View>

      {/* Recent Activities Section */}
      {metrics.recentActivities && metrics.recentActivities.length > 0 && (
        <View style={styles.activitiesContainer}>
          <Text style={styles.activitiesHeader}>Recent Activity</Text>
          <View style={styles.activitiesList}>
            {metrics.recentActivities.slice(0, 3).map((act) => (
              <View key={act.id} style={styles.activityItem}>
                <View style={styles.activityDot} />
                <View style={styles.activityTextFlex}>
                  <Text style={styles.activityDesc}>{act.description}</Text>
                  <Text style={styles.activityDate}>
                    {new Date(act.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  headerTextCol: {
    flex: 1,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  sectionSub: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
  },
  pendingBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  kpiCard: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 2,
  },
  kpiLabel: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  kpiValue: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
    marginVertical: 2,
  },
  kpiSub: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
  },
  activitiesContainer: {
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    gap: 8,
  },
  activitiesHeader: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  activitiesList: {
    gap: 8,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  activityDot: {
    width: 6,
    height: 6,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primary.darkGreen,
    marginTop: 6,
  },
  activityTextFlex: {
    flex: 1,
    gap: 2,
  },
  activityDesc: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    lineHeight: 18,
  },
  activityDate: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
  },
});
