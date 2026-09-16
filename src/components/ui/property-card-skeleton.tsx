import { Palette, SpacingScale } from '@/constants/theme';
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

export const PropertyCardSkeleton: React.FC = () => {
  return (
    <View style={styles.card}>
      <Skeleton
        animation="wave"
        height={140}
        style={styles.imageSkeleton}
        skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
      />
      <View style={styles.content}>
        <Skeleton
          animation="wave"
          height={16}
          width="80%"
          style={styles.titleSkeleton}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
        <Skeleton
          animation="wave"
          height={12}
          width="60%"
          style={styles.locationSkeleton}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
        <Skeleton
          animation="wave"
          height={14}
          width="45%"
          style={styles.priceSkeleton}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
      </View>
    </View>
  );
};

export const PropertyGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  const dummyData = Array.from({ length: count }).map((_, index) => index.toString());

  return (
    <FlatList
      data={dummyData}
      keyExtractor={(item) => item}
      numColumns={2}
      renderItem={() => <PropertyCardSkeleton />}
      contentContainerStyle={styles.gridContent}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  gridContent: {
    paddingHorizontal: SpacingScale.xs,
    paddingBottom: 100,
  },
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Palette.neutrals.mist,
  },
  imageSkeleton: {
    borderRadius: 0,
  },
  content: {
    padding: 8,
    gap: 6,
  },
  titleSkeleton: {
    borderRadius: 4,
  },
  locationSkeleton: {
    borderRadius: 4,
  },
  priceSkeleton: {
    borderRadius: 4,
    marginTop: 2,
  },
});
