import { Skeleton } from '@/components/ui/skeleton';
import { Radii, SpacingScale, Surface } from '@/constants/theme';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const PropertyDetailsSkeleton: React.FC = () => {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Skeleton
        animation="wave"
        height={280}
        style={styles.heroSkeleton}
        skeletonStyle={{ backgroundColor: Surface.muted }}
      />
      <View style={styles.content}>
        <View style={styles.tagRow}>
          <Skeleton
            animation="wave"
            height={22}
            width={76}
            style={styles.pillRadius}
            skeletonStyle={{ backgroundColor: Surface.muted }}
          />
          <Skeleton
            animation="wave"
            height={22}
            width={72}
            style={styles.pillRadius}
            skeletonStyle={{ backgroundColor: Surface.muted }}
          />
        </View>

        <Skeleton
          animation="wave"
          height={28}
          width="46%"
          style={styles.borderRadius}
          skeletonStyle={{ backgroundColor: Surface.muted }}
        />

        <Skeleton
          animation="wave"
          height={22}
          width="84%"
          style={styles.borderRadius}
          skeletonStyle={{ backgroundColor: Surface.muted }}
        />

        <Skeleton
          animation="wave"
          height={15}
          width="56%"
          style={styles.borderRadius}
          skeletonStyle={{ backgroundColor: Surface.muted }}
        />

        <View style={styles.featuresRow}>
          <Skeleton
            animation="wave"
            height={60}
            style={[styles.featureCard, styles.cardRadius]}
            skeletonStyle={{ backgroundColor: Surface.muted }}
          />
          <Skeleton
            animation="wave"
            height={60}
            style={[styles.featureCard, styles.cardRadius]}
            skeletonStyle={{ backgroundColor: Surface.muted }}
          />
          <Skeleton
            animation="wave"
            height={60}
            style={[styles.featureCard, styles.cardRadius]}
            skeletonStyle={{ backgroundColor: Surface.muted }}
          />
        </View>

        <Skeleton
          animation="wave"
          height={120}
          width="100%"
          style={styles.cardRadius}
          skeletonStyle={{ backgroundColor: Surface.muted }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  heroSkeleton: {
    borderRadius: 0,
  },
  content: {
    flex: 1,
    backgroundColor: Surface.card,
    padding: SpacingScale.lg,
    gap: SpacingScale.sm,
  },
  tagRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.xs,
  },
  featuresRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginVertical: SpacingScale.sm,
  },
  featureCard: {
    flex: 1,
  },
  borderRadius: {
    borderRadius: Radii.sm,
  },
  cardRadius: {
    borderRadius: Radii.md,
  },
  pillRadius: {
    borderRadius: Radii.pill,
  },
});
