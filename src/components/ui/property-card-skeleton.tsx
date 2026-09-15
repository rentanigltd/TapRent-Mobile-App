import { Palette, SpacingScale } from '@/constants/theme';
import { Skeleton } from '@rneui/themed';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - SpacingScale.md * 3) / 2;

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
          height={14}
          width="60%"
          style={styles.locationSkeleton}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
        <Skeleton
          animation="wave"
          height={18}
          width="50%"
          style={styles.priceSkeleton}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
      </View>
    </View>
  );
};

export const PropertyGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <View style={styles.gridContainer}>
      {Array.from({ length: count }).map((_, index) => (
        <PropertyCardSkeleton key={index} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SpacingScale.md,
    gap: SpacingScale.md,
    paddingTop: SpacingScale.md,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Palette.neutrals.mist,
    marginBottom: SpacingScale.sm,
  },
  imageSkeleton: {
    borderRadius: 0,
  },
  content: {
    padding: SpacingScale.sm,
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
    marginTop: 4,
  },
});
