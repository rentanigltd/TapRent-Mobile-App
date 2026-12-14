import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface ChatHeaderProps {
  userName: string;
  userAvatar?: string;
  isOnline?: boolean;
  isTyping?: boolean;
  isSelectionMode?: boolean;
  selectedCount?: number;
  onBack: () => void;
  onOptionsPress: () => void;
  onCallPress?: () => void;
  onDeleteSelectedPress?: () => void;
  onCopySelectedPress?: () => void;
  onReplySelectedPress?: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = React.memo(({
  userName,
  userAvatar,
  isOnline = false,
  isTyping = false,
  isSelectionMode = false,
  selectedCount = 0,
  onBack,
  onOptionsPress,
  onCallPress,
  onDeleteSelectedPress,
  onCopySelectedPress,
  onReplySelectedPress,
}) => {
  if (isSelectionMode) {
    return (
      <View style={[styles.header, styles.selectionHeader]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.iconBtn}
          accessibilityRole="button"
          accessibilityLabel="Cancel selection"
        >
          <Ionicons name="close" size={22} color={Palette.primary.forestGreen} />
        </TouchableOpacity>

        <Text style={styles.selectionTitle}>
          {selectedCount} selected
        </Text>

        <View style={styles.selectionActions}>
          {onReplySelectedPress && selectedCount === 1 && (
            <TouchableOpacity
              onPress={onReplySelectedPress}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Reply to selected message"
            >
              <Ionicons name="arrow-undo-outline" size={20} color={Palette.primary.forestGreen} />
            </TouchableOpacity>
          )}
          {onCopySelectedPress && (
            <TouchableOpacity
              onPress={onCopySelectedPress}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Copy selected"
            >
              <Ionicons name="copy-outline" size={20} color={Palette.primary.forestGreen} />
            </TouchableOpacity>
          )}
          {onDeleteSelectedPress && (
            <TouchableOpacity
              onPress={onDeleteSelectedPress}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Delete selected"
            >
              <Ionicons name="trash-outline" size={20} color={Palette.semantic.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.iconBtn}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
      </TouchableOpacity>

      <View style={styles.userInfo}>
        <UserAvatar name={userName} avatarUrl={userAvatar} size={38} />
        <View style={styles.userTextInfo}>
          <Text style={styles.userName} numberOfLines={1}>
            {userName}
          </Text>
          <Text
            style={[
              styles.userStatus,
              (isTyping || isOnline) && styles.userStatusActive,
            ]}
            numberOfLines={1}
          >
            {isTyping ? 'Typing...' : isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>

      <View style={styles.headerActions}>
        {onCallPress && (
          <TouchableOpacity
            onPress={onCallPress}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Call"
          >
            <Ionicons name="call-outline" size={20} color={Palette.neutrals.ink} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={onOptionsPress}
          style={styles.iconBtn}
          accessibilityRole="button"
          accessibilityLabel="More options"
        >
          <Ionicons name="ellipsis-vertical" size={20} color={Palette.neutrals.ink} />
        </TouchableOpacity>
      </View>
    </View>
  );
});

ChatHeader.displayName = 'ChatHeader';

const styles = StyleSheet.create({
  header: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 6,
    gap: SpacingScale.xs,
  },
  selectionHeader: {
    backgroundColor: Surface.tint,
    borderBottomColor: Palette.primary.lightGreen,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    marginLeft: 2,
  },
  userTextInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  userName: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 15,
  },
  userStatus: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  userStatusActive: {
    color: Palette.primary.forestGreen,
    fontFamily: 'P500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  selectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
    fontSize: 16,
    flex: 1,
    marginLeft: 4,
  },
  selectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});

