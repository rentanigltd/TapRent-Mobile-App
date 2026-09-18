import { Skeleton } from '@/components/ui/skeleton';
import { Palette, SpacingScale } from '@/constants/theme';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export const ConversationItemSkeleton: React.FC = () => {
  return (
    <View style={styles.rowContainer}>
      <Skeleton
        animation="wave"
        circle
        width={44}
        height={44}
        skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
        style={styles.avatar}
      />
      <View style={styles.infoContainer}>
        <View style={styles.topRow}>
          <Skeleton
            animation="wave"
            height={16}
            width="45%"
            skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
          />
          <Skeleton
            animation="wave"
            height={12}
            width="18%"
            skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
          />
        </View>
        <View style={styles.bottomRow}>
          <Skeleton
            animation="wave"
            height={14}
            width="75%"
            skeletonStyle={{ backgroundColor: Palette.neutrals.mist }}
          />
        </View>
        <View style={styles.divider} />
      </View>
    </View>
  );
};

export const ConversationListSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <View style={styles.listContainer}>
      {Array.from({ length: count }).map((_, idx) => (
        <ConversationItemSkeleton key={idx} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    backgroundColor: Palette.neutrals.white,
  },
  rowContainer: {
    flexDirection: 'row',
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    backgroundColor: Palette.neutrals.white,
  },
  avatar: {
    marginRight: SpacingScale.md,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: SpacingScale.md,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.neutrals.border,
    width: '100%',
  },
});
