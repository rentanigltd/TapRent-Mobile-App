import { Palette, SpacingScale } from '@/constants/theme';
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const PropertyDetailsSkeleton: React.FC = () => {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Skeleton
        animation="wave"
        height={260}
        style={styles.heroSkeleton}
        skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
      />
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Skeleton
            animation="wave"
            height={24}
            width="65%"
            style={styles.borderRadius}
            skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
          />
          <Skeleton
            animation="wave"
            height={24}
            width="25%"
            style={styles.borderRadius}
            skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
          />
        </View>

        <Skeleton
          animation="wave"
          height={16}
          width="40%"
          style={styles.borderRadius}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />

        <View style={styles.featuresRow}>
          <Skeleton
            animation="wave"
            height={50}
            style={[styles.featureCard, styles.borderRadius]}
            skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
          />
          <Skeleton
            animation="wave"
            height={50}
            style={[styles.featureCard, styles.borderRadius]}
            skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
          />
          <Skeleton
            animation="wave"
            height={50}
            style={[styles.featureCard, styles.borderRadius]}
            skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
          />
        </View>

        <Skeleton
          animation="wave"
          height={20}
          width="50%"
          style={styles.borderRadius}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />

        <Skeleton
          animation="wave"
          height={60}
          width="100%"
          style={styles.borderRadius}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  heroSkeleton: {
    borderRadius: 0,
  },
  content: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuresRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
  },
  featureCard: {
    flex: 1,
  },
  borderRadius: {
    borderRadius: 8,
  },
});
