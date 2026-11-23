import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface QuickActionItem {
  id: string;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
}

export interface MoreQuickActionsProps {
  actions: QuickActionItem[];
}

export const MoreQuickActions: React.FC<MoreQuickActionsProps> = React.memo(
  ({ actions }) => {
    if (!actions || actions.length === 0) return null;

    return (
      <View style={styles.sectionGroup}>
        <Text style={styles.sectionHeading}>QUICK ACCESS</Text>
        <View style={styles.grid}>
          {actions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.tile}
              activeOpacity={0.75}
              onPress={action.onPress}
              accessibilityRole="button"
              accessibilityLabel={action.label}
            >
              <View style={styles.iconCircle}>
                <Ionicons
                  name={action.icon}
                  size={19}
                  color={Palette.primary.forestGreen}
                />
              </View>
              <Text style={styles.label} numberOfLines={2}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  },
);

MoreQuickActions.displayName = 'MoreQuickActions';

const styles = StyleSheet.create({
  sectionGroup: {
    gap: 8,
  },
  sectionHeading: {
    fontFamily: 'P600',
    fontSize: 11.5,
    color: Palette.neutrals.ash,
    letterSpacing: 0.7,
    marginLeft: 4,
  },
  grid: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  tile: {
    flex: 1,
    minHeight: 80,
    minWidth: TouchTarget.min,
    backgroundColor: Surface.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11.5,
    lineHeight: 14,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
});

