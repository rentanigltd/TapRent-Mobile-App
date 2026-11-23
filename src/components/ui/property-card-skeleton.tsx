import { Skeleton } from '@/components/ui/skeleton';
import { Radii, SpacingScale, Surface } from '@/constants/theme';
import React from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

const TWO_COLUMN_BREAKPOINT = 600;

export const PropertyCardSkeleton: React.FC = () => {
  return (
    <View style={styles.card}>
      <View style={styles.imageWrapper}>
        <Skeleton
          animation="wave"
          height={200}
          style={styles.imageSkeleton}
          skeletonStyle={{ backgroundColor: Surface.muted }}
        />
      </View>
      <View style={styles.content}>
        <Skeleton
          animation="wave"
          height={20}
          width="42%"
          style={styles.priceSkeleton}
          skeletonStyle={{ backgroundColor: Surface.muted }}
        />
        <Skeleton
          animation="wave"
          height={16}
          width="82%"
          style={styles.titleSkeleton}
          skeletonStyle={{ backgroundColor: Surface.muted }}
        />
        <Skeleton
          animation="wave"
          height={13}
          width="58%"
          style={styles.locationSkeleton}
          skeletonStyle={{ backgroundColor: Surface.muted }}
        />
      </View>
    </View>
  );
};

export const PropertyGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  const { width } = useWindowDimensions();
  const numColumns = width >= TWO_COLUMN_BREAKPOINT ? 2 : 1;
  const dummyData = Array.from({ length: count }).map((_, index) => index.toString());

  return (
    <FlatList
      key={`property-skeleton-${numColumns}`}
      data={dummyData}
      keyExtractor={(item) => item}
      numColumns={numColumns}
      columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
      renderItem={() => <PropertyCardSkeleton />}
      contentContainerStyle={styles.gridContent}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  gridContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    paddingBottom: 32,
  },
  columnWrapper: {
    gap: SpacingScale.md,
  },
  card: {
    flex: 1,
    marginBottom: SpacingScale.md,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  imageWrapper: {
    width: '100%',
    aspectRatio: 16 / 10,
    overflow: 'hidden',
    backgroundColor: Surface.subtle,
  },
  imageSkeleton: {
    borderRadius: 0,
    width: '100%',
    height: '100%',
  },
  content: {
    padding: 14,
    gap: SpacingScale.sm,
  },
  priceSkeleton: {
    borderRadius: Radii.sm,
  },
  titleSkeleton: {
    borderRadius: Radii.sm,
  },
  locationSkeleton: {
    borderRadius: Radii.sm,
  },
});
