import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface MessageHeaderProps {
  title?: string;
  onSupportPress: () => void;
  onOptionsPress: () => void;
}

export const MessageHeader: React.FC<MessageHeaderProps> = React.memo(
  ({ title = 'Inbox', onSupportPress, onOptionsPress }) => {
    return (
      <View style={styles.headerBar}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>

        <View style={styles.headerActionsRow}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={onSupportPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Customer Support"
          >
            <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={onOptionsPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="More options"
          >
            <Ionicons name="ellipsis-vertical" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

MessageHeader.displayName = 'MessageHeader';

const styles = StyleSheet.create({
  headerBar: {
    height: 54,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  headerTitleRow: {
    flex: 1,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.white,
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconBtn: {
    padding: SpacingScale.xs,
  },
});

