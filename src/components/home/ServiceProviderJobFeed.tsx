import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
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

const MOCK_JOBS: ServiceJobItem[] = [
  {
    id: '1',
    title: 'Electrician',
    clientName: 'Kristin Cooper',
    clientAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    timeAgo: '10m ago',
    location: 'Olorunsogo, Ibadan, Oyo state',
    priceRange: '₦7,000 - ₦10,000',
  },
  {
    id: '2',
    title: 'House Cleaning',
    clientName: 'Kristin Cooper',
    clientAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    timeAgo: '10m ago',
    location: 'Olorunsogo, Ibadan, Oyo state',
    priceRange: '₦7,000 - ₦10,000',
  },
  {
    id: '3',
    title: 'Painting Service',
    clientName: 'Kristin Cooper',
    clientAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    timeAgo: '10m ago',
    location: 'Olorunsogo, Ibadan, Oyo state',
    priceRange: '₦7,000 - ₦10,000',
  },
  {
    id: '4',
    title: 'Interior Decorator',
    clientName: 'Kristin Cooper',
    clientAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    timeAgo: '10m ago',
    location: 'Olorunsogo, Ibadan, Oyo state',
    priceRange: '₦7,000 - ₦10,000',
  },
  {
    id: '5',
    title: 'Plumbing Repair',
    clientName: 'Kristin Cooper',
    clientAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    timeAgo: '10m ago',
    location: 'Olorunsogo, Ibadan, Oyo state',
    priceRange: '₦7,000 - ₦10,000',
  },
];

interface ServiceProviderJobFeedProps {
  onApplyJob?: (job: ServiceJobItem) => void;
}

export function ServiceProviderJobFeed({ onApplyJob }: ServiceProviderJobFeedProps) {
  const router = useRouter();

  const handleNavigateToDetails = (job: ServiceJobItem) => {
    if (onApplyJob) {
      onApplyJob(job);
    } else {
      router.push({
        pathname: '/(app)/service-provider/job-details',
        params: {
          id: job.id,
          title: job.title,
          clientName: job.clientName,
          location: job.location,
          priceRange: job.priceRange,
        },
      });
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {MOCK_JOBS.map((job) => (
        <TouchableOpacity
          key={job.id}
          style={styles.jobCard}
          activeOpacity={0.88}
          onPress={() => handleNavigateToDetails(job)}
        >
          {/* Card Top Header */}
          <View style={styles.cardHeader}>
            <View style={styles.timeBadge}>
              <Text style={styles.timeBadgeText}>{job.timeAgo}</Text>
            </View>

            <View style={styles.clientMeta}>
              <Text style={styles.clientName}>{job.clientName}</Text>
              <Image source={{ uri: job.clientAvatar }} style={styles.clientAvatar} />
            </View>
          </View>

          {/* Job Title */}
          <Text style={styles.jobTitle}>{job.title}</Text>

          {/* Location & Price */}
          <View style={styles.infoRow}>
            <View style={styles.locationFlex}>
              <Ionicons name="location-outline" size={14} color={Palette.neutrals.ash} />
              <Text style={styles.locationText} numberOfLines={1}>
                {job.location}
              </Text>
            </View>

            <View style={styles.priceTagRow}>
              <Ionicons name="pricetag-outline" size={14} color={Palette.primary.darkGreen} />
              <Text style={styles.priceText}>{job.priceRange}</Text>
            </View>
          </View>

          {/* Apply Button */}
          <TouchableOpacity
            style={styles.applyBtn}
            activeOpacity={0.85}
            onPress={() => handleNavigateToDetails(job)}
          >
            <Text style={styles.applyBtnText}>Apply</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}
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
  clientAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  jobTitle: {
    fontFamily: 'P700',
    fontSize: 20,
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
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  applyBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
});
