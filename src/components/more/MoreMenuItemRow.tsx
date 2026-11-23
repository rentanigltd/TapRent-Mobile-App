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

export interface MenuItem {
  id: string;
  title: string;
  icon: any;
  isDanger?: boolean;
  onPress: () => void;
}

export interface MoreMenuItemRowProps {
  item: MenuItem;
  isLast?: boolean;
}

export const MoreMenuItemRow: React.FC<MoreMenuItemRowProps> = React.memo(({
  item,
  isLast = false,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.menuItemRow,
        isLast && styles.menuItemRowLast,
      ]}
      activeOpacity={0.75}
      onPress={item.onPress}
      accessibilityRole="button"
      accessibilityLabel={item.title}
    >
      <View
        style={[
          styles.menuIconCircle,
          item.isDanger && styles.menuIconCircleDanger,
        ]}
      >
        <Ionicons
          name={item.icon}
          size={18}
          color={
            item.isDanger
              ? '#EF4444'
              : Palette.primary.forestGreen
          }
        />
      </View>

      <Text
        style={[
          styles.menuItemText,
          item.isDanger && styles.menuItemTextDanger,
        ]}
      >
        {item.title}
      </Text>

      <Ionicons
        name="chevron-forward"
        size={17}
        color={Palette.neutrals.ash}
      />
    </TouchableOpacity>
  );
});

MoreMenuItemRow.displayName = 'MoreMenuItemRow';

const styles = StyleSheet.create({
  menuItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min + 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  menuItemRowLast: {
    borderBottomWidth: 0,
  },
  menuIconCircle: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconCircleDanger: {
    backgroundColor: '#FEF2F2',
  },
  menuItemText: {
    ...Typography.bodyM,
    fontFamily: 'P500',
    fontSize: 14.5,
    color: Palette.neutrals.ink,
    flex: 1,
  },
  menuItemTextDanger: {
    color: '#EF4444',
    fontFamily: 'P600',
  },
});

