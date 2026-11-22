import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface JobOverviewCardProps {
  title: string;
  timeAgo: string;
  priceRange: string;
  location: string;
  isRedacted: boolean;
}

export function JobOverviewCard({
  title,
  timeAgo,
  priceRange,
  location,
  isRedacted,
}: JobOverviewCardProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.titleRow}>
        <Text style={styles.jobTitle}>{title}</Text>
        <View style={styles.timeBadge}>
          <Text style={styles.timeBadgeText}>{timeAgo}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="pricetag-outline" size={16} color={Palette.primary.darkGreen} />
        <Text style={styles.priceLabel}>Client Budget:</Text>
        <Text style={styles.priceValue}>{priceRange}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons
          name={isRedacted ? 'lock-closed-outline' : 'location-outline'}
          size={16}
          color={isRedacted ? '#D97706' : Palette.neutrals.ash}
        />
        <Text style={[styles.locationText, isRedacted && styles.locationRedacted]}>
          {location}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  jobTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
    flex: 1,
    flexShrink: 1,
  },
  timeBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    flexShrink: 0,
  },
  timeBadgeText: {
    fontFamily: 'P700',
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  priceLabel: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  priceValue: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
    flexShrink: 1,
  },
  locationText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    flex: 1,
    flexShrink: 1,
  },
  locationRedacted: {
    color: '#D97706',
    fontStyle: 'italic',
  },
});
