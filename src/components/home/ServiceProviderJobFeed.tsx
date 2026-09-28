import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useGetJobsQuery } from '@/services/jobsApi';
import { JobListing } from '@/types/job';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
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

export interface ServiceJobItem {
  id: string;
  title: string;
  clientName: string;
  clientAvatar: string;
  timeAgo: string;
  location: string;
  priceRange: string;
}

function formatTimeAgo(isoString?: string): string {
  if (!isoString) return 'Recent';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / (1000 * 60));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatBudget(job: JobListing): string {
  if (job.budget_amount) return `₦${job.budget_amount.toLocaleString()}`;
  if (job.budget_min && job.budget_max) {
    return `₦${job.budget_min.toLocaleString()} - ₦${job.budget_max.toLocaleString()}`;
  }
  return 'Negotiable';
}

interface ServiceProviderJobFeedProps {
  onApplyJob?: (job: ServiceJobItem) => void;
}

export function ServiceProviderJobFeed({ onApplyJob }: ServiceProviderJobFeedProps) {
  const router = useRouter();
  const { data: jobs, isLoading, isFetching, refetch } = useGetJobsQuery({ status: 'published' });

  const handleNavigateToDetails = (job: JobListing) => {
    const item: ServiceJobItem = {
      id: job.id,
      title: job.title,
      clientName: job.owner?.full_name || 'Client',
      clientAvatar: job.owner?.avatar_url || '',
      location: [job.city, job.state].filter(Boolean).join(', ') || 'Nigeria',
      priceRange: formatBudget(job),
      timeAgo: formatTimeAgo(job.created_at),
    };

    if (onApplyJob) {
      onApplyJob(item);
    } else {
      router.push({
        pathname: '/(app)/service-provider/job-details',
        params: { id: job.id },
      });
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
        <Text style={styles.loadingText}>Fetching available artisan jobs...</Text>
      </View>
    );
  }

  const jobList = jobs || [];

  if (jobList.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="construct-outline" size={44} color={Palette.neutrals.silver} />
        <Text style={styles.emptyTitle}>No Open Jobs Right Now</Text>
        <Text style={styles.emptySubtitle}>
          New client maintenance requests will appear here as soon as they are published.
        </Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={() => refetch()}>
          <Ionicons name="reload-outline" size={16} color={Palette.neutrals.white} />
          <Text style={styles.refreshBtnText}>Refresh Feed</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isFetching}
          onRefresh={refetch}
          colors={[Palette.primary.forestGreen]}
          tintColor={Palette.primary.forestGreen}
        />
      }
    >
      {jobList.map((job) => {
        const clientName = job.owner?.full_name || 'Verified Client';
        const clientAvatar = job.owner?.avatar_url || '';
        const timeAgo = formatTimeAgo(job.created_at);
        const location = [job.city, job.state].filter(Boolean).join(', ') || 'Nigeria';
        const budgetStr = formatBudget(job);

        return (
          <TouchableOpacity
            key={job.id}
            style={styles.jobCard}
            activeOpacity={0.88}
            onPress={() => handleNavigateToDetails(job)}
          >
            {/* Card Top Header */}
            <View style={styles.cardHeader}>
              <View style={styles.timeBadge}>
                <Text style={styles.timeBadgeText}>{timeAgo}</Text>
              </View>

              <View style={styles.clientMeta}>
                <Text style={styles.clientName}>{clientName}</Text>
                <UserAvatar name={clientName} avatarUrl={clientAvatar} size={28} />
              </View>
            </View>

            {/* Job Title */}
            <Text style={styles.jobTitle}>{job.title}</Text>

            {/* Location & Price */}
            <View style={styles.infoRow}>
              <View style={styles.locationFlex}>
                <Ionicons name="location-outline" size={14} color={Palette.neutrals.ash} />
                <Text style={styles.locationText} numberOfLines={1}>
                  {location}
                </Text>
              </View>

              <View style={styles.priceTagRow}>
                <Ionicons name="pricetag-outline" size={14} color={Palette.primary.darkGreen} />
                <Text style={styles.priceText}>{budgetStr}</Text>
              </View>
            </View>

            {/* Apply Button */}
            <TouchableOpacity
              style={styles.applyBtn}
              activeOpacity={0.85}
              onPress={() => handleNavigateToDetails(job)}
            >
              <Text style={styles.applyBtnText}>View Details & Quote</Text>
              <Ionicons name="arrow-forward" size={16} color={Palette.neutrals.white} />
            </TouchableOpacity>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    paddingBottom: 80,
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['3xl'],
    paddingHorizontal: SpacingScale.xl,
    gap: SpacingScale.sm,
  },
  loadingText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    marginTop: SpacingScale.xs,
  },
  emptyTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: SpacingScale.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.sm,
    borderRadius: 8,
    marginTop: SpacingScale.md,
  },
  refreshBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  jobCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.border,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeBadge: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  timeBadgeText: {
    fontFamily: 'P600',
    fontSize: 9,
    color: Palette.neutrals.white,
  },
  clientMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clientName: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.ink,
  },
  jobTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
    marginTop: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: 8,
  },
  locationFlex: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  locationText: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  priceTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  applyBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 6,
  },
  applyBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
});
