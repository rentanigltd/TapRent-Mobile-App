import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface MessageHeaderProps {
  title?: string;
  onSearchPress?: () => void;
  onSupportPress: () => void;
  onOptionsPress: () => void;
}

export const MessageHeader: React.FC<MessageHeaderProps> = React.memo(
  ({ title = 'Inbox', onSearchPress, onSupportPress, onOptionsPress }) => {
    return (
      <View style={styles.headerBar}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            {title}
          </Text>
        </View>

        <View style={styles.headerActionsRow}>
          {onSearchPress && (
            <TouchableOpacity
              style={styles.headerIconBtn}
              onPress={onSearchPress}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Search conversations"
            >
              <Ionicons name="search-outline" size={20} color={Palette.neutrals.ink} />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={onSupportPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Customer Support"
          >
            <Ionicons name="headset" size={20} color={Palette.primary.forestGreen} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={onOptionsPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="More options"
          >
            <Ionicons name="ellipsis-vertical" size={20} color={Palette.neutrals.ink} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

MessageHeader.displayName = 'MessageHeader';

const styles = StyleSheet.create({
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.xs,
  },
  headerTitleRow: {
    flex: 1,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  headerIconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

