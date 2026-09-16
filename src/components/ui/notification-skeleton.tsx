import { Palette, SpacingScale } from '@/constants/theme';
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export const NotificationItemSkeleton: React.FC = () => {
  return (
    <View style={styles.card}>
      <Skeleton
        animation="wave"
        circle
        width={40}
        height={40}
        skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
      />
      <View style={styles.textContainer}>
        <Skeleton
          animation="wave"
          height={16}
          width="60%"
          style={styles.line}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
        <Skeleton
          animation="wave"
          height={14}
          width="90%"
          style={styles.line}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
        <Skeleton
          animation="wave"
          height={12}
          width="35%"
          style={styles.line}
          skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        />
      </View>
    </View>
  );
};

export const NotificationListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
  return (
    <View style={styles.listContainer}>
      {Array.from({ length: count }).map((_, idx) => (
        <NotificationItemSkeleton key={idx} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SpacingScale.md,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.mist,
    gap: SpacingScale.md,
  },
  textContainer: {
    flex: 1,
    gap: 6,
  },
  line: {
    borderRadius: 4,
  },
});
