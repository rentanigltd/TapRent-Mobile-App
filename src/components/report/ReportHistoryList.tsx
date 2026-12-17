import { BorderRadius, Palette, SpacingScale } from '@/constants/theme';
import { UserReportItem } from '@/types/report';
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

interface ReportHistoryListProps {
  reports: UserReportItem[];
  isLoading: boolean;
  isFetching: boolean;
  onRefresh: () => void;
  onNewReportPress: () => void;
}

export function ReportHistoryList({
  reports,
  isLoading,
  isFetching,
  onRefresh,
  onNewReportPress,
}: ReportHistoryListProps) {
  const getStatusBadge = (status: UserReportItem['status']) => {
    switch (status) {
      case 'resolved':
        return {
          bg: Palette.semantic.successBg,
          text: Palette.semantic.successGreen,
          label: 'Resolved',
        };
      case 'under_review':
        return {
          bg: Palette.semantic.infoLight,
          text: Palette.semantic.brandBlue,
          label: 'Under Review',
        };
      case 'dismissed':
        return {
          bg: Palette.neutrals.mist,
          text: Palette.neutrals.ash,
          label: 'Closed',
        };
      case 'pending':
      default:
        return {
          bg: Palette.semantic.warningBg,
          text: Palette.semantic.warning,
          label: 'Pending Review',
        };
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.historyScrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isFetching}
          onRefresh={onRefresh}
          colors={[Palette.primary.forestGreen]}
          tintColor={Palette.primary.forestGreen}
        />
      }
    >
      {isLoading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
          <Text style={styles.loadingText}>Loading your reports...</Text>
        </View>
      ) : reports.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="shield-outline" size={42} color={Palette.primary.forestGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Reports Filed</Text>
          <Text style={styles.emptySubtitle}>
            You haven&apos;t reported any listings or accounts yet. When you report an incident, you can
            track its investigation status here.
          </Text>
          <TouchableOpacity
            style={styles.newReportBtn}
            activeOpacity={0.8}
            onPress={onNewReportPress}
          >
            <Ionicons name="flag-outline" size={18} color={Palette.neutrals.white} />
            <Text style={styles.newReportBtnText}>Submit a Report</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.reportsList}>
          <Text style={styles.reportsCountHeader}>
            {reports.length} {reports.length === 1 ? 'Report' : 'Reports'} Filed
          </Text>
          {reports.map((report) => {
            const badge = getStatusBadge(report.status);
            const parsedDate =
              report.created_at && !report.created_at.startsWith('0001-01-01')
                ? new Date(report.created_at)
                : null;
            const createdDate =
              parsedDate && !Number.isNaN(parsedDate.getTime()) && parsedDate.getFullYear() > 1970
                ? parsedDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent';

            return (
              <View key={report.id} style={styles.reportCard}>
                <View style={styles.reportCardTop}>
                  <View style={styles.reportTypeBadge}>
                    <Text style={styles.reportTypeBadgeText}>
                      {(report.target_type || 'Listing').toUpperCase()}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.statusBadgeText, { color: badge.text }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>

                <Text style={styles.reportReasonTitle}>
                  {report.title || report.reason || report.reason_category || 'Report'}
                </Text>

                {report.description || report.details ? (
                  <Text style={styles.reportDetailsSnippet} numberOfLines={2}>
                    &ldquo;{report.description || report.details}&rdquo;
                  </Text>
                ) : null}

                <View style={styles.reportCardFooter}>
                  <Text style={styles.reportRefText} numberOfLines={1}>
                    Ref: {report.target_id || report.id}
                  </Text>
                  <Text style={styles.reportDateText}>{createdDate}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  historyScrollContent: {
    flexGrow: 1,
    backgroundColor: Palette.neutrals.offWhite,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
  },
  centerLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['3xl'],
    gap: SpacingScale.md,
  },
  loadingText: {
    fontFamily: 'P500',
    fontSize: 14,
    color: Palette.neutrals.ash,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['3xl'],
    paddingHorizontal: SpacingScale.xl,
    gap: SpacingScale.md,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  emptySubtitle: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 19,
  },
  newReportBtn: {
    marginTop: SpacingScale.sm,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: BorderRadius.full,
    gap: 8,
  },
  newReportBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  reportsList: {
    gap: SpacingScale.md,
  },
  reportsCountHeader: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  reportCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 8,
  },
  reportCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reportTypeBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  reportTypeBadgeText: {
    fontFamily: 'P700',
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: {
    fontFamily: 'P600',
    fontSize: 11,
  },
  reportReasonTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  reportDetailsSnippet: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.slate,
    fontStyle: 'italic',
  },
  reportCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.mist,
    paddingTop: 8,
    marginTop: 4,
  },
  reportRefText: {
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.neutrals.silver,
    flex: 1,
  },
  reportDateText: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
});
