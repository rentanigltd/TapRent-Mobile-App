import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { ConversationListItem } from '@/types/message';
import { UserAvatar } from '@/utils/avatar';
import { getConversationContextBadge } from '@/utils/conversationUtils';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface ConversationRowProps {
  conversation: ConversationListItem;
  onPress?: (conversation: ConversationListItem) => void;
}

export const ConversationRow: React.FC<ConversationRowProps> = ({
  conversation,
  onPress,
}) => {
  const contextBadge = getConversationContextBadge(conversation.contextType);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.rowContainer, conversation.unread && styles.rowContainerUnread]}
      onPress={() => onPress && onPress(conversation)}
    >
      {/* User Avatar */}
      <View style={styles.avatarWrapper}>
        <UserAvatar
          name={conversation.userName}
          avatarUrl={conversation.userAvatar}
          size={44}
        />
      </View>

      {/* Message Info */}
      <View style={styles.infoContainer}>
        <View style={styles.topRow}>
          <View style={styles.nameAndBadgeCol}>
            <View style={styles.nameLine}>
              <Text
                style={[styles.userName, conversation.unread && styles.userNameUnread]}
                numberOfLines={1}
              >
                {conversation.userName}
              </Text>
              {contextBadge && (
                <View style={[styles.contextBadge, { backgroundColor: contextBadge.bgColor }]}>
                  <Ionicons name={contextBadge.icon} size={10} color={contextBadge.color} />
                  <Text style={[styles.contextBadgeText, { color: contextBadge.color }]}>
                    {contextBadge.label}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <Text
            style={[styles.timestamp, conversation.unread && styles.timestampUnread]}
          >
            {conversation.timestamp}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <Text
            style={[styles.lastMessage, conversation.unread && styles.lastMessageUnread]}
            numberOfLines={1}
          >
            {conversation.lastMessage}
          </Text>

          {/* Numeric Unread Badge */}
          {conversation.unread && conversation.unreadCount > 0 ? (
            <View style={styles.unreadPillBadge}>
              <Text style={styles.unreadPillBadgeText}>
                {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
              </Text>
            </View>
          ) : conversation.unread ? (
            <View style={styles.unreadDot} />
          ) : null}
        </View>

        {/* Divider line */}
        <View style={styles.divider} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: 'row',
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    backgroundColor: Palette.neutrals.white,
  },
  rowContainerUnread: {
    backgroundColor: '#FAFCFA',
  },
  avatarWrapper: {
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
    marginBottom: 4,
  },
  nameAndBadgeCol: {
    flex: 1,
    marginRight: SpacingScale.sm,
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userName: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    fontSize: 15,
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  userNameUnread: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  contextBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  contextBadgeText: {
    fontSize: 10,
    fontFamily: 'P600',
  },
  timestamp: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  timestampUnread: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P600',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: SpacingScale.md,
  },
  lastMessage: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    flex: 1,
    marginRight: SpacingScale.sm,
  },
  lastMessageUnread: {
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  unreadPillBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadPillBadgeText: {
    color: Palette.neutrals.white,
    fontSize: 10,
    fontFamily: 'P700',
    textAlign: 'center',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    width: '100%',
  },
});
